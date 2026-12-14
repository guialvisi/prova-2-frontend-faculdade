import { deleteProfile } from '../../Services/ProfileService.js'

export default async function DeleteMeController(request, response, next) {
    try {
        const deleted = await deleteProfile(request.userId)
        if (!deleted) {
            return response.status(404).json({ error: 'Usuário não encontrado' })
        }

        response.clearCookie('auth_token', { httpOnly: true, sameSite: 'strict', path: '/' })
        return response.sendStatus(204)
    } catch (error) {
        return next(error)
    }
}
