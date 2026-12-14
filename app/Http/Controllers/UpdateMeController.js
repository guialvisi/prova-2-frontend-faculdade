import { UniqueConstraintError } from 'sequelize'
import { updateProfile } from '../../Services/ProfileService.js'

export default async function UpdateMeController(request, response, next) {
    const body = request.body ?? {}
    if (Object.keys(body).some((field) => !['name', 'email'].includes(field))) {
        return response.status(400).json({ error: 'Envie apenas name e email' })
    }

    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return response.status(400).json({ error: 'Informe um nome e um e-mail válido' })
    }

    try {
        const profile = await updateProfile(request.userId, { name, email })
        if (!profile) {
            return response.status(404).json({ error: 'Usuário não encontrado' })
        }

        return response.json(profile)
    } catch (error) {
        if (error instanceof UniqueConstraintError) {
            return response.status(409).json({ error: 'E-mail já está em uso' })
        }

        return next(error)
    }
}
