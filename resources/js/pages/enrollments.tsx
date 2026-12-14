import Header from '../components/Header'
import { useEffect, useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import {
    addEnrollments, listCourses, listEnrollmentIds, removeEnrollment,
} from '../api/session'
import type { Course } from '../types/Course'

const toggleCourse = (selected: number[], id: number): number[] => {
    if (selected.includes(id)) return selected.filter((value) => value !== id)
    return [...selected, id]
}

function EnrollmentsPage() {
    const [courses, setCourses] = useState<Course[]>([])
    const [selected, setSelected] = useState<number[]>([])
    const [isReady, setIsReady] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState('')
    const [status, setStatus] = useState('')

    useEffect(() => {
        const controller = new AbortController()
        Promise.all([listCourses(controller.signal), listEnrollmentIds(controller.signal)])
            .then(([available, enrolled]) => {
                if (controller.signal.aborted) return
                setCourses(available)
                setSelected(enrolled)
                setIsReady(true)
            }).catch(() => {
                if (!controller.signal.aborted) setError('Não foi possível carregar as matrículas.')
            }).finally(() => {
                if (!controller.signal.aborted) setIsLoading(false)
            })
        return () => controller.abort()
    }, [])

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError('')
        setStatus('')
        setIsSaving(true)
        try {
            const current = await listEnrollmentIds()
            const toAdd = selected.filter((id) => !current.includes(id))
            const toRemove = current.filter((id) => !selected.includes(id))

            if (toAdd.length > 0) await addEnrollments(toAdd)
            const removals = await Promise.allSettled(toRemove.map(removeEnrollment))
            if (removals.some((result) => result.status === 'rejected')) {
                setError('Algumas matrículas não foram removidas. Tente salvar novamente.')
                return
            }

            setSelected(await listEnrollmentIds())
            setStatus('Matrículas salvas.')
        } catch {
            setError('Não foi possível concluir a atualização. Tente salvar novamente.')
        } finally {
            setIsSaving(false)
        }
    }

    return <main>
        <Header />
        <h1>Minhas matrículas</h1>
        {isLoading && <p role="status">Carregando matrículas…</p>}
        {error && <p role="alert">{error}</p>}
        {status && <p role="status">{status}</p>}
        {isReady && courses.length === 0 && <p>Nenhum curso disponível.</p>}
        {isReady && courses.length > 0 && <form onSubmit={handleSubmit}>
            <fieldset disabled={isSaving}>
                <legend>Selecione seus cursos</legend>
                {courses.map(({ id, name, professor }) => {
                    const handleToggle = () => setSelected((current) => toggleCourse(current, id))
                    return <p key={id}><label>
                        <input type="checkbox" checked={selected.includes(id)} onChange={handleToggle} />
                        {' '}{name} · {professor}
                    </label></p>
                })}
                <button type="submit">{isSaving ? 'Salvando…' : 'Salvar matrículas'}</button>
            </fieldset>
        </form>}
    </main>
}

createRoot(document.getElementById('root')!).render(<EnrollmentsPage />)
