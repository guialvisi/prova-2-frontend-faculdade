import { useState } from 'react'
import { logout } from '../api/session'

const links = [
    ['/users.html', 'Diretório'],
    ['/profile.html', 'Meu perfil'],
    ['/photo.html', 'Minha foto'],
    ['/addresses.html', 'Endereços'],
    ['/courses.html', 'Cursos'],
    ['/enrollments.html', 'Matrículas'],
    ['/search.html', 'Busca'],
    ['/chat.html', 'Chat'],
] as const

export default function Header() {
    const [isLeaving, setIsLeaving] = useState(false)
    const [error, setError] = useState('')

    const handleLogout = async () => {
        setIsLeaving(true)
        setError('')
        try {
            await logout()
            window.location.replace('/login.html')
        } catch {
            setError('Não foi possível sair. Tente novamente.')
            setIsLeaving(false)
        }
    }

    return <header>
        <nav aria-label="Navegação principal" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {links.map(([href, label]) => <a key={href} href={href}
                aria-current={window.location.pathname === href ? 'page' : undefined}>{label}</a>)}
            <button type="button" onClick={handleLogout} disabled={isLeaving}>
                {isLeaving ? 'Saindo…' : 'Sair'}
            </button>
        </nav>
        {error && <p role="alert">{error}</p>}
    </header>
}
