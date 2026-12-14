import { Router } from 'express'
import path from 'node:path'
import {
    imageDirectory, saveProfileImage, getProfileImage,
} from '../../app/Services/ProfileImageService.js'

const router = Router()
const extensions = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp'])

router.post('/', async (request, response) => {
    const image = request.files?.image
    if (!image || Array.isArray(image)) {
        return response.status(400).json({ error: 'Envie um único arquivo no campo image' })
    }

    const extension = path.extname(image.name).toLowerCase()
    if (!extensions.has(extension)) {
        return response.status(400).json({ error: 'Extensão inválida' })
    }

    const picture = await saveProfileImage(request.userId, image, extension)
    if (!picture) {
        return response.status(404).json({ error: 'Usuário não encontrado' })
    }

    return response.json({ picture })
})

router.get('/', async (request, response, next) => {
    const picture = await getProfileImage(request.userId)
    if (!picture) {
        return response.status(404).json({ error: 'Foto não encontrada' })
    }

    return response.sendFile(picture, {
        root: imageDirectory,
        headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
    }, (error) => {
        if (error?.status === 404) {
            return response.status(404).json({ error: 'Foto não encontrada' })
        }
        if (error) {
            return next(error)
        }
    })
})

export default router
