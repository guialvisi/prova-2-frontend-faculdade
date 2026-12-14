import Header from '../components/Header'
import { useEffect, useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { createAddress, deleteAddress, listAddresses, updateAddress } from '../api/session'
import type { Address, AddressInput } from '../types/Address'

const emptyForm: AddressInput = { name: '', district: '', city: '' }

function AddressesPage() {
    const [addresses, setAddresses] = useState<Address[]>([])
    const [form, setForm] = useState<AddressInput>(emptyForm)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState('')
    const [status, setStatus] = useState('')

    useEffect(() => {
        const controller = new AbortController()
        listAddresses(controller.signal).then((data) => {
            if (!controller.signal.aborted) setAddresses(data)
        }).catch(() => {
            if (!controller.signal.aborted) setError('Não foi possível carregar os endereços.')
        }).finally(() => {
            if (!controller.signal.aborted) setIsLoading(false)
        })
        return () => controller.abort()
    }, [])

    const handleCancel = () => {
        setEditingId(null)
        setForm(emptyForm)
    }

    const handleEdit = ({ id, name, district, city }: Address) => {
        setEditingId(id)
        setForm({ name, district, city })
        setError('')
        setStatus('')
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError('')
        setStatus('')
        const body = { name: form.name.trim(), district: form.district.trim(), city: form.city.trim() }
        if (!body.name || !body.district || !body.city) {
            setError('Preencha todos os campos.')
            return
        }

        setIsSaving(true)
        try {
            const saved = editingId === null
                ? await createAddress(body)
                : await updateAddress(editingId, body)
            setAddresses((current) => editingId === null
                ? [...current, saved]
                : current.map((address) => address.id === saved.id ? saved : address))
            handleCancel()
            setStatus('Endereço salvo.')
        } catch {
            setError('Não foi possível salvar o endereço.')
        } finally {
            setIsSaving(false)
        }
    }

    const handleDelete = async (address: Address) => {
        if (!window.confirm(`Excluir o endereço ${address.name}?`)) return

        setIsSaving(true)
        setError('')
        setStatus('')
        try {
            await deleteAddress(address.id)
            setAddresses((current) => current.filter(({ id }) => id !== address.id))
            if (editingId === address.id) handleCancel()
            setStatus('Endereço excluído.')
        } catch {
            setError('Não foi possível excluir o endereço.')
        } finally {
            setIsSaving(false)
        }
    }

    return <main>
        <Header />
        <h1>Meus endereços</h1>
        {isLoading && <p role="status">Carregando endereços…</p>}
        {status && <p role="status">{status}</p>}
        {error && <p role="alert">{error}</p>}
        {!isLoading && <>
            <ul>{addresses.map((address) => {
                const handleEditClick = () => handleEdit(address)
                const handleDeleteClick = () => void handleDelete(address)
                return <li key={address.id}>
                    {address.name} · {address.district} · {address.city}{' '}
                    <button type="button" onClick={handleEditClick} disabled={isSaving}>Editar</button>{' '}
                    <button type="button" onClick={handleDeleteClick} disabled={isSaving}>Excluir</button>
                </li>
            })}</ul>
            <h2>{editingId === null ? 'Novo endereço' : 'Editar endereço'}</h2>
            <form onSubmit={handleSubmit}>
                <fieldset disabled={isSaving}>
                    <p><label>Endereço <input required value={form.name}
                        onChange={(event) => setForm({ ...form, name: event.target.value })} /></label></p>
                    <p><label>Bairro <input required value={form.district}
                        onChange={(event) => setForm({ ...form, district: event.target.value })} /></label></p>
                    <p><label>Cidade <input required value={form.city}
                        onChange={(event) => setForm({ ...form, city: event.target.value })} /></label></p>
                    <button type="submit">Salvar</button>{' '}
                    {editingId !== null && <button type="button" onClick={handleCancel}>Cancelar edição</button>}
                </fieldset>
            </form>
        </>}
    </main>
}

createRoot(document.getElementById('root')!).render(<AddressesPage />)
