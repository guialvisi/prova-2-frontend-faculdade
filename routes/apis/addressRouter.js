import { Router } from 'express'
import {
    listAddresses, findAddress, createAddress, updateAddress, deleteAddress,
} from '../../app/Services/AddressService.js'

const router = Router()
const fields = ['name', 'district', 'city']

router.param('id', (request, response, next, value) => {
    const id = Number(value)
    if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
        return response.status(400).json({ error: 'ID de endereço inválido' })
    }

    request.addressId = id
    return next()
})

function validateAddress(request, response, next) {
    const body = request.body ?? {}
    if (Object.keys(body).some((key) => !fields.includes(key))) {
        return response.status(400).json({ error: 'Envie apenas name, district e city' })
    }

    if (fields.some((key) => typeof body[key] !== 'string' || !body[key].trim())) {
        return response.status(400).json({ error: 'Preencha name, district e city' })
    }

    request.addressFields = Object.fromEntries(fields.map((key) => [key, body[key].trim()]))
    return next()
}

router.get('/', async (request, response) => {
    return response.json(await listAddresses(request.userId))
})

router.get('/:id', async (request, response) => {
    const address = await findAddress(request.userId, request.addressId)
    if (!address) {
        return response.status(404).json({ error: 'Endereço não encontrado' })
    }

    return response.json(address)
})

router.post('/', validateAddress, async (request, response) => {
    const address = await createAddress(request.userId, request.addressFields)
    return response.status(201).json(address)
})

router.put('/:id', validateAddress, async (request, response) => {
    const address = await updateAddress(request.userId, request.addressId, request.addressFields)
    if (!address) {
        return response.status(404).json({ error: 'Endereço não encontrado' })
    }

    return response.json(address)
})

router.delete('/:id', async (request, response) => {
    const count = await deleteAddress(request.userId, request.addressId)
    if (!count) {
        return response.status(404).json({ error: 'Endereço não encontrado' })
    }

    return response.sendStatus(204)
})

export default router
