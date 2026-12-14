import Header from '../components/Header'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { getProfile, updateProfile } from '../api/session'

function ProfilePage() {
    const nameInput = useRef<HTMLInputElement>(null)
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [isReady, setIsReady] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState('')
    const [status, setStatus] = useState('')

    useEffect(() => {
        const controller = new AbortController()
        getProfile(controller.signal).then((user) => {
            if (controller.signal.aborted) return
            setName(user.name)
            setEmail(user.email)
            setIsReady(true)
        }).catch(() => {
            if (!controller.signal.aborted) setError('Não foi possível carregar o perfil.')
        }).finally(() => {
            if (!controller.signal.aborted) setIsLoading(false)
        })
        return () => controller.abort()
    }, [])

    useEffect(() => {
        if (isReady) nameInput.current?.focus()
    }, [isReady])

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError('')
        setStatus('')
        if (!name.trim() || !email.trim()) {
            setError('Preencha o nome e o e-mail.')
            return
        }

        setIsSaving(true)
        try {
            const updated = await updateProfile({ name: name.trim(), email: email.trim() })
            setName(updated.name)
            setEmail(updated.email)
            setStatus('Perfil atualizado.')
        } catch {
            setError('Não foi possível salvar. Confira os dados e tente novamente.')
        } finally {
            setIsSaving(false)
        }
    }

    return <main>
        <Header />
        <h1>Meu perfil</h1>
        {isLoading && <p role="status">Carregando perfil…</p>}
        {error && <p role="alert">{error}</p>}
        {status && <p role="status">{status}</p>}
        {isReady && <form onSubmit={handleSubmit}>
            <p><label>Nome <input ref={nameInput} value={name}
                onChange={(event) => setName(event.target.value)} required /></label></p>
            <p><label>E-mail <input type="email" value={email}
                onChange={(event) => setEmail(event.target.value)} required /></label></p>
            <button disabled={isSaving}>{isSaving ? 'Salvando…' : 'Salvar'}</button>
        </form>}
    </main>
}

createRoot(document.getElementById('root')!).render(<ProfilePage />)
