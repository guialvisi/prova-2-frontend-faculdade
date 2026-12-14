import Header from '../components/Header'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { downloadPhoto, uploadPhoto } from '../api/session'

function useObjectUrl(data: Blob | null): string | null {
    const [url, setUrl] = useState<string | null>(null)

    useEffect(() => {
        setUrl(null)
        if (!data) return

        const nextUrl = URL.createObjectURL(data)
        setUrl(nextUrl)
        return () => URL.revokeObjectURL(nextUrl)
    }, [data])

    return url
}

function PhotoPage() {
    const input = useRef<HTMLInputElement>(null)
    const [file, setFile] = useState<File | null>(null)
    const [photo, setPhoto] = useState<Blob | null>(null)
    const [revision, setRevision] = useState(0)
    const [isLoading, setIsLoading] = useState(true)
    const [isUploading, setIsUploading] = useState(false)
    const [error, setError] = useState('')
    const [status, setStatus] = useState('')
    const preview = useObjectUrl(file)
    const savedPhoto = useObjectUrl(photo)

    useEffect(() => {
        const controller = new AbortController()
        setIsLoading(true)
        downloadPhoto(controller.signal).then((data) => {
            if (!controller.signal.aborted) setPhoto(data)
        }).catch(() => {
            if (!controller.signal.aborted) setError('Não foi possível carregar a foto.')
        }).finally(() => {
            if (!controller.signal.aborted) setIsLoading(false)
        })
        return () => controller.abort()
    }, [revision])

    const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
        const selected = event.target.files?.[0] ?? null
        setError('')
        setStatus('')
        if (selected && !/\.(jpe?g|png|gif|webp)$/i.test(selected.name)) {
            setError('Escolha um arquivo JPG, PNG, GIF ou WebP.')
            event.target.value = ''
            setFile(null)
            return
        }
        setFile(selected)
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!file) return

        setError('')
        setStatus('')
        setIsUploading(true)
        try {
            await uploadPhoto(file)
            setFile(null)
            if (input.current) input.current.value = ''
            setStatus('Foto enviada.')
            setRevision((value) => value + 1)
        } catch {
            setError('Não foi possível enviar a foto. Tente novamente.')
        } finally {
            setIsUploading(false)
        }
    }

    return <main>
        <Header />
        <h1>Foto do perfil</h1>
        {isLoading && <p role="status">Carregando foto…</p>}
        {error && <p role="alert">{error}</p>}
        {status && <p role="status">{status}</p>}
        {savedPhoto && <p><img src={savedPhoto} alt="Foto salva no perfil" width={160} /></p>}
        {!isLoading && !savedPhoto && !error && <p>Nenhuma foto cadastrada.</p>}
        <form onSubmit={handleSubmit}>
            <label>Arquivo da foto{' '}
                <input ref={input} type="file" accept=".jpg,.jpeg,.png,.gif,.webp"
                    onChange={handleFile} disabled={isUploading} />
            </label>
            {preview && <p><img src={preview} alt="Prévia da nova foto" width={160} /></p>}
            <button type="submit" disabled={!file || isUploading}>
                {isUploading ? 'Enviando…' : 'Enviar foto'}
            </button>
        </form>
    </main>
}

createRoot(document.getElementById('root')!).render(<PhotoPage />)
