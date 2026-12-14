import { randomUUID } from 'node:crypto'
import { createEvent } from '../../../utils/event.js'
import { getRoomMember } from '../../Services/ChatRoomService.js'

export default createEvent({
    name: 'chat:message',
    async handle(payload, { socket, notify }) {
        const roomId = payload?.roomId
        const text = typeof payload?.text === 'string' ? payload.text.trim() : ''
        if (!roomId || socket.data.roomId !== roomId) throw new Error('Entre na sala primeiro')
        if (!text || text.length > 1000) throw new Error('Envie de 1 a 1000 caracteres')

        const member = await getRoomMember(socket.data.userId, roomId)
        const message = {
            id: randomUUID(), roomId, userId: member.id, authorName: member.name,
            text, createdAt: new Date().toISOString(),
        }
        await notify.saveMessage(message)
        await notify.broadcast(roomId, 'chat:message', message)
    },
})
