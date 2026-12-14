import { getProfile } from '../../Services/ProfileService.js'

export default async function GetMeController(request, response, next) {
    try {
        const user = await getProfile(request.userId)
        if (!user) {
            return response.status(404).json({ error: 'Usuário não encontrado' })
        }

        return response.json(user)
    } catch (error) {
        return next(error)
    }
}
