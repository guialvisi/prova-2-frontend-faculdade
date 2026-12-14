import Header from '../components/Header'
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { listUsers, type UserDirectory } from '../api/session'

function UsersPage() {
    const [page, setPage] = useState(1)
    const [directory, setDirectory] = useState<UserDirectory | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const controller = new AbortController()
        setIsLoading(true)
        setError('')
        listUsers(page, controller.signal).then((data) => {
            if (!controller.signal.aborted) setDirectory(data)
        }).catch(() => {
            if (!controller.signal.aborted) setError('Não foi possível carregar o diretório.')
        }).finally(() => {
            if (!controller.signal.aborted) setIsLoading(false)
        })
        return () => controller.abort()
    }, [page])

    const handlePrevious = () => {
        if (page > 1) setPage(page - 1)
    }
    const handleNext = () => {
        const next = directory?.result.next
        if (next != null) setPage(next)
    }
    return <main>
        <Header />
        <h1>Diretório de usuários</h1>
        {isLoading && <p role="status">Carregando…</p>}
        {error && <p role="alert">{error}</p>}
        {!isLoading && !error && directory && <>
            <p>Página {directory.result.page} · {directory.result.total} usuários</p>
            {directory.cache && <p>Cache: {directory.cache}</p>}
            <table>
                <thead><tr><th>Nome</th><th>E-mail</th></tr></thead>
                <tbody>{directory.result.data.map((user) => <tr key={user.id}>
                    <td>{user.name}</td><td>{user.email}</td>
                </tr>)}</tbody>
            </table>
            {directory.result.data.length === 0 && <p>Nenhum usuário nesta página.</p>}
        </>}
        <button disabled={isLoading || page === 1} onClick={handlePrevious}>Anterior</button>
        <button disabled={isLoading || Boolean(error) || directory?.result.next == null}
            onClick={handleNext}>Próxima</button>
    </main>
}

createRoot(document.getElementById('root')!).render(<UsersPage />)
