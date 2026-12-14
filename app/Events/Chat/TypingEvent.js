import { createEvent } from '../../../utils/event.js'
import { getRoomMember } from '../../Services/ChatRoomService.js'

export default createEvent({
    name: 'chat:typing',
    async handle(payload, { socket, notify }) {
        const roomId = payload?.roomId
        if (!roomId || socket.data.roomId !== roomId) throw new Error('Entre na sala primeiro')

        const now = Date.now()
        if (now - (socket.data.lastTypingAt ?? 0) < 1000) return
        socket.data.lastTypingAt = now
        const user = await getRoomMember(socket.data.userId, roomId)
        await notify.broadcast(roomId, 'chat:typing', { roomId, user })
    },
})
