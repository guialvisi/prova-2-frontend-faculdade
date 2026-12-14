import { createEvent } from '../../../utils/event.js'
import { getRoomMember } from '../../Services/ChatRoomService.js'

export default createEvent({
    name: 'chat:join',
    async handle(payload, { socket, notify }) {
        const roomId = payload?.roomId
        const user = await getRoomMember(socket.data.userId, roomId)
        const previousRoom = socket.data.roomId
        if (previousRoom && previousRoom !== roomId) {
            await socket.leave(`course:${previousRoom}`)
        }
        socket.data.roomId = roomId
        socket.data.member = user
        await socket.join(`course:${roomId}`)
        await notify.presence(roomId)
        if (previousRoom && previousRoom !== roomId) await notify.presence(previousRoom)
    },
})
