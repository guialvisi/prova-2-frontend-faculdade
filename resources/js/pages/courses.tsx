import Header from '../components/Header'
import { useEffect, useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { courseApi, listCourses } from '../api/session'
import type { Course, CourseInput } from '../types/Course'

const emptyForm: CourseInput = { name: '', professor: '' }

function CoursesPage() {
    const [courses, setCourses] = useState<Course[]>([])
    const [form, setForm] = useState<CourseInput>(emptyForm)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState('')
    const [status, setStatus] = useState('')

    useEffect(() => {
        const controller = new AbortController()
        listCourses(controller.signal).then((data) => {
            if (!controller.signal.aborted) setCourses(data)
        }).catch(() => {
            if (!controller.signal.aborted) setError('Não foi possível carregar os cursos.')
        }).finally(() => {
            if (!controller.signal.aborted) setIsLoading(false)
        })
        return () => controller.abort()
    }, [])

    const handleCancel = () => {
        setEditingId(null)
        setForm(emptyForm)
    }

    const handleEdit = ({ id, name, professor }: Course) => {
        setEditingId(id)
        setForm({ name, professor })
        setError('')
        setStatus('')
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError('')
        setStatus('')
        const body = { name: form.name.trim(), professor: form.professor.trim() }
        if (!body.name || !body.professor) {
            setError('Preencha todos os campos.')
            return
        }

        setIsSaving(true)
        try {
            const saved = editingId === null
                ? await courseApi.create(body)
                : await courseApi.update(editingId, body)
            setCourses((current) => editingId === null
                ? [...current, saved]
                : current.map((course) => course.id === saved.id ? saved : course))
            handleCancel()
            setStatus('Curso salvo.')
        } catch {
            setError('Não foi possível salvar o curso.')
        } finally {
            setIsSaving(false)
        }
    }

    const handleDelete = async (course: Course) => {
        if (!window.confirm(`Excluir o curso ${course.name}?`)) return

        setIsSaving(true)
        setError('')
        setStatus('')
        try {
            await courseApi.remove(course.id)
            setCourses((current) => current.filter(({ id }) => id !== course.id))
            if (editingId === course.id) handleCancel()
            setStatus('Curso excluído.')
        } catch {
            setError('Não foi possível excluir o curso.')
        } finally {
            setIsSaving(false)
        }
    }

    return <main>
        <Header />
        <h1>Cursos</h1>
        {isLoading && <p role="status">Carregando cursos…</p>}
        {status && <p role="status">{status}</p>}
        {error && <p role="alert">{error}</p>}
        {!isLoading && <>
            <ul>{courses.map((course) => {
                const handleEditClick = () => handleEdit(course)
                const handleDeleteClick = () => void handleDelete(course)
                return <li key={course.id}>
                    {course.name} · {course.professor}{' '}
                    <button type="button" onClick={handleEditClick} disabled={isSaving}>Editar</button>{' '}
                    <button type="button" onClick={handleDeleteClick} disabled={isSaving}>Excluir</button>
                </li>
            })}</ul>
            <h2>{editingId === null ? 'Novo curso' : 'Editar curso'}</h2>
            <form onSubmit={handleSubmit}>
                <fieldset disabled={isSaving}>
                    <p><label>Curso <input required value={form.name}
                        onChange={(event) => setForm({ ...form, name: event.target.value })} /></label></p>
                    <p><label>Professor <input required value={form.professor}
                        onChange={(event) => setForm({ ...form, professor: event.target.value })} /></label></p>
                    <button type="submit">Salvar</button>{' '}
                    {editingId !== null && <button type="button" onClick={handleCancel}>Cancelar edição</button>}
                </fieldset>
            </form>
        </>}
    </main>
}

createRoot(document.getElementById('root')!).render(<CoursesPage />)
