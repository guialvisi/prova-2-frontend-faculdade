export type Room = { roomId: number }
export type Member = { id: number; name: string }
export type Message = Room & {
    id: string
    userId: number
    authorName: string
    text: string
    createdAt: string
}
export type ChatAck = { ok: true } | { ok: false; error: string }

export interface ClientToServerEvents {
    'chat:join': (room: Room, ack: (result: ChatAck) => void) => void
    'chat:message': (message: Room & { text: string }, ack: (result: ChatAck) => void) => void
    'chat:typing': (room: Room) => void
}

export interface ServerToClientEvents {
    'chat:message': (message: Message) => void
    'chat:typing': (event: Room & { user: Member }) => void
    'chat:online': (event: Room & { users: Member[] }) => void
}
