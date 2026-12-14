import Header from '../components/Header'
import { useCallback, useState, type ChangeEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { getProfile, searchUsers, type UserSearchResult } from '../api/session'
import { useAxios } from '../hooks/useAxios'
import type { User } from '../types/User'
import type { Paginated } from '../types/Paginated'

function SearchPage() {
    const [input, setInput] = useState('')
    const query = input.trim()
    const session = useAxios<User>(getProfile, true)
    const loadResults = useCallback((signal: AbortSignal) => searchUsers(query, signal), [query])
    const results = useAxios<Paginated<UserSearchResult>>(
        loadResults, session.status === 'success' && query.length > 0, 300,
    )

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => setInput(event.target.value)

    return <main>
        <Header />
        <h1>Buscar usuários</h1>
        {session.status === 'loading' && <p role="status">Verificando sessão…</p>}
        {session.status === 'error' && <p role="alert">Não foi possível carregar a sessão.</p>}
        {session.status === 'success' && <>
            <label>Nome ou e-mail{' '}
                <input type="search" value={input} onChange={handleChange} maxLength={200} />
            </label>
            {query && results.status === 'loading' && <p role="status">Buscando…</p>}
            {query && results.status === 'error' && <p role="alert">A busca falhou. Tente novamente.</p>}
            {query && results.status === 'success' && <>
                <p role="status">{results.data.total} resultado(s)</p>
                <ul>{results.data.data.map((user) => <li key={user.id}>
                    {user.name} · {user.email}
                </li>)}</ul>
            </>}
        </>}
    </main>
}

createRoot(document.getElementById('root')!).render(<SearchPage />)
