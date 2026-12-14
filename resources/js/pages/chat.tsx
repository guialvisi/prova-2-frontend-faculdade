import Header from '../components/Header'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { io, type Socket } from 'socket.io-client'
import { getProfile, listCourses, listEnrollmentIds } from '../api/session'
import { useAxios } from '../hooks/useAxios'
import type { Course } from '../types/Course'
import type { ChatAck, ClientToServerEvents, Member, Message, ServerToClientEvents } from '../types/Chat'

type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>
type ChatAccess = { userId: number; courses: Course[] }

const loadAccess = async (signal: AbortSignal): Promise<ChatAccess> => {
    const [user, courses, enrolled] = await Promise.all([
        getProfile(signal), listCourses(signal), listEnrollmentIds(signal),
    ])
    return { userId: user.id, courses: courses.filter(({ id }) => enrolled.includes(id)) }
}

function RoomChat({ roomId, userId }: { roomId: number; userId: number }) {
    const socketRef = useRef<ChatSocket | null>(null)
    const endRef = useRef<HTMLDivElement>(null)
    const lastTypingAt = useRef(0)
    const [isConnected, setIsConnected] = useState(false)
    const [isSending, setIsSending] = useState(false)
    const [messages, setMessages] = useState<Message[]>([])
    const [online, setOnline] = useState<Member[]>([])
    const [typingName, setTypingName] = useState('')
    const [draft, setDraft] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        let isActive = true
        let typingTimer: number | undefined
        const socket: ChatSocket = io({ withCredentials: true, transports: ['websocket'] })
        socketRef.current = socket

        socket.on('connect', () => {
            socket.timeout(5000).emit('chat:join', { roomId }, (failure, result) => {
                if (!isActive) return
                if (failure) {
                    setError('A sala demorou para responder.')
                    return
                }
                if (!result.ok) {
                    setError(result.error)
                    return
                }
                setError('')
                setIsConnected(true)
            })
        })
        socket.on('connect_error', () => {
            setError('Não foi possível conectar ao chat. Confira sua sessão.')
            setIsConnected(false)
        })
        socket.on('disconnect', () => {
            setIsConnected(false)
            setIsSending(false)
            setOnline([])
        })
        socket.on('chat:message', (message) => {
            if (message.roomId !== roomId) return
            setMessages((current) => current.some(({ id }) => id === message.id)
                ? current : [...current, message])
        })
        socket.on('chat:online', (event) => {
            if (event.roomId === roomId) setOnline(event.users)
        })
        socket.on('chat:typing', (event) => {
            if (event.roomId !== roomId || event.user.id === userId) return
            setTypingName(event.user.name)
            window.clearTimeout(typingTimer)
            typingTimer = window.setTimeout(() => setTypingName(''), 2000)
        })

        return () => {
            isActive = false
            window.clearTimeout(typingTimer)
            socket.removeAllListeners()
            socket.disconnect()
            socketRef.current = null
        }
    }, [roomId, userId])

    useEffect(() => {
        endRef.current?.scrollIntoView({ block: 'nearest' })
    }, [messages])

    const handleDraftChange = (event: ChangeEvent<HTMLInputElement>) => {
        setDraft(event.target.value)
        const now = Date.now()
        if (!event.target.value.trim() || now - lastTypingAt.current < 1100) return
        lastTypingAt.current = now
        socketRef.current?.emit('chat:typing', { roomId })
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const socket = socketRef.current
        const text = draft.trim()
        if (!socket || !isConnected || !text || isSending) return

        setError('')
        setIsSending(true)
        socket.timeout(5000).emit('chat:message', { roomId, text }, (failure, result: ChatAck) => {
            setIsSending(false)
            if (failure) {
                setError('O servidor demorou para confirmar o envio.')
                return
            }
            if (!result.ok) {
                setError(result.error)
                return
            }
            setDraft('')
        })
    }

    return <section>
        <p role="status">{isConnected ? 'Você entrou na sala.' : 'Conectando à sala…'}</p>
        {error && <p role="alert">{error}</p>}
        <h2>Online</h2>
        <ul>{online.map(({ id, name }) => <li key={id}>{name}</li>)}</ul>
        <h2>Mensagens</h2>
        <div role="log" aria-label="Mensagens da sala" style={{ maxHeight: '20rem', overflowY: 'auto' }}>
            {messages.map((message) => <p key={message.id}><strong>{message.authorName}</strong>{': '}{message.text}</p>)}
            <div ref={endRef} />
        </div>
        {typingName && <p role="status">{typingName} está digitando…</p>}
        <form onSubmit={handleSubmit}>
            <label>Mensagem{' '}
                <input value={draft} onChange={handleDraftChange} maxLength={1000}
                    disabled={!isConnected || isSending} required />
            </label>{' '}
            <button type="submit" disabled={!isConnected || isSending || !draft.trim()}>
                {isSending ? 'Enviando…' : 'Enviar'}
            </button>
        </form>
    </section>
}

function ChatPage() {
    const access = useAxios<ChatAccess>(loadAccess, true)
    const [roomId, setRoomId] = useState<number | null>(null)
    const handleRoomChange = (event: ChangeEvent<HTMLSelectElement>) => {
        setRoomId(event.target.value ? Number(event.target.value) : null)
    }

    return <main>
        <Header />
        <h1>Chat dos cursos</h1>
        {access.status === 'loading' && <p role="status">Carregando salas…</p>}
        {access.status === 'error' && <p role="alert">Não foi possível carregar suas salas.</p>}
        {access.status === 'success' && <>
            {access.data.courses.length === 0 && <p>Matricule-se em um curso para entrar no chat.</p>}
            {access.data.courses.length > 0 && <label>Sala{' '}
                <select value={roomId ?? ''} onChange={handleRoomChange}>
                    <option value="">Escolha um curso</option>
                    {access.data.courses.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
            </label>}
            {roomId !== null && <RoomChat key={roomId} roomId={roomId} userId={access.data.userId} />}
        </>}
    </main>
}

createRoot(document.getElementById('root')!).render(<ChatPage />)
