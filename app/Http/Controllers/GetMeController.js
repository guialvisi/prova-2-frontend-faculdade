import UserModel from '../../Models/UserModel.js'

export default async function GetMeController(request, response, next) {
    try {
        const user = await UserModel.findByPk(request.userId, {
            attributes: ['id', 'name', 'email', 'picture'],
        })
        if (!user) {
            return response.status(404).json({ error: 'Usuário não encontrado' })
        }

        return response.json(user)
    } catch (error) {
        return next(error)
    }
}
