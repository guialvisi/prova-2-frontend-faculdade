import { randomUUID } from 'node:crypto'
import { loadEvents } from './utils/loadEvents.js'
import { createChatBus } from './app/Services/ChatBusService.js'
import { createServer } from 'node:http'
import { Server } from 'socket.io'
import ParseCookiesMiddleware from './app/Http/Middlewares/ParseCookiesMiddleware.js'
import AuthMiddleware from './app/Http/Middlewares/AuthMiddleware.js'

const server = createServer()
const io = new Server(server)

io.engine.use((request, response, next) => {
    if (request._query.sid !== undefined) return next()

    return ParseCookiesMiddleware(request, response, () => {
        return AuthMiddleware(request, response, next)
    })
})

io.use((socket, next) => {
    socket.data.userId = socket.request.userId
    if (!Number.isInteger(socket.data.userId)) return next(new Error('Não autenticado'))
    return next()
})

const serverId = randomUUID()
const roomPresence = new Map()

function localMembers(roomId) {
    const members = new Map()
    for (const socket of io.sockets.sockets.values()) {
        if (socket.data.roomId === roomId && socket.data.member) {
            members.set(socket.data.member.id, socket.data.member)
        }
    }
    return [...members.values()]
}

async function publishPresence(roomId, requestReplies = false) {
    await bus.publish({
        type: 'presence', roomId, serverId, requestReplies, users: localMembers(roomId),
    })
}

const bus = await createChatBus((packet) => {
    const room = `course:${packet.roomId}`
    if (packet.type === 'event') {
        io.to(room).emit(packet.event, packet.payload)
        return
    }
    if (packet.type !== 'presence') return

    const servers = roomPresence.get(packet.roomId) ?? new Map()
    if (packet.users.length > 0) servers.set(packet.serverId, packet.users)
    if (packet.users.length === 0) servers.delete(packet.serverId)
    if (servers.size > 0) roomPresence.set(packet.roomId, servers)
    if (servers.size === 0) roomPresence.delete(packet.roomId)

    const users = new Map()
    for (const members of servers.values()) {
        for (const member of members) users.set(member.id, member)
    }
    io.to(room).emit('chat:online', { roomId: packet.roomId, users: [...users.values()] })

    if (packet.requestReplies && packet.serverId !== serverId && localMembers(packet.roomId).length) {
        publishPresence(packet.roomId).catch((error) => console.error(error.message))
    }
})

const events = await loadEvents(new URL('./app/Events/', import.meta.url))
const notify = {
    presence: (roomId) => publishPresence(roomId, true),
    broadcast: (roomId, event, payload) => bus.publish({ type: 'event', roomId, event, payload }),
    saveMessage: bus.saveMessage,
}

io.on('connection', (socket) => {
    for (const { name, handle } of events) {
        socket.on(name, async (payload, ack) => {
            const reply = typeof ack === 'function' ? ack : () => {}
            try {
                await handle(payload, { socket, notify })
                reply({ ok: true })
            } catch (error) {
                reply({ ok: false, error: error.message })
            }
        })
    }

    socket.on('disconnect', () => {
        const roomId = socket.data.roomId
        if (roomId) publishPresence(roomId).catch((error) => console.error(error.message))
    })
})

server.listen(3001, () => console.log('Socket.IO rodando na porta 3001'))
