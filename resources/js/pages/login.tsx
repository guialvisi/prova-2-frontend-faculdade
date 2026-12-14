import { useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { login, register } from '../api/session'

function LoginPage() {
    const [isRegistering, setIsRegistering] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [status, setStatus] = useState('')

    const handleToggle = () => {
        setIsRegistering(!isRegistering)
        setError('')
        setStatus('')
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError('')
        setStatus('')
        if (!email.trim() || !password || (isRegistering && !name.trim())) {
            setError('Preencha os campos obrigatórios.')
            return
        }

        setIsLoading(true)
        try {
            if (isRegistering) {
                await register({ name: name.trim(), email: email.trim(), password })
                setIsRegistering(false)
                setStatus('Conta criada. Entre com seu e-mail e senha.')
                return
            }
            await login({ email: email.trim(), password })
            window.location.assign('/users.html')
        } catch {
            setError(isRegistering ? 'Não foi possível criar a conta.' : 'Não foi possível entrar. Confira seus dados.')
        } finally {
            setIsLoading(false)
        }
    }

    return <main>
        <h1>{isRegistering ? 'Criar conta' : 'Entrar'}</h1>
        <form onSubmit={handleSubmit}>
            {isRegistering && <label>Nome <input value={name} onChange={(event) => setName(event.target.value)} required /></label>}
            <label>E-mail <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
            <label>Senha <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
            <button disabled={isLoading}>{isRegistering ? 'Cadastrar' : 'Entrar'}</button>
        </form>
        {isLoading && <p role="status">Carregando…</p>}
        {error && <p role="alert">{error}</p>}
        {status && <p role="status">{status}</p>}
        <button type="button" onClick={handleToggle} disabled={isLoading}>
            {isRegistering ? 'Voltar ao login' : 'Criar conta'}
        </button>
    </main>
}

createRoot(document.getElementById('root')!).render(<LoginPage />)
