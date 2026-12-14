import CourseUserModel from '../Models/CourseUserModel.js'
import UserModel from '../Models/UserModel.js'

export async function getRoomMember(userId, roomId) {
    if (!Number.isInteger(roomId) || roomId < 1 || roomId > 2147483647) {
        throw new Error('Sala inválida')
    }

    const membership = await CourseUserModel.findOne({ where: { id_user: userId, id_course: roomId } })
    if (!membership) throw new Error('Você não está matriculado neste curso')

    const user = await UserModel.findByPk(userId, { attributes: ['id', 'name'] })
    if (!user) throw new Error('Usuário não encontrado')
    return { id: user.id, name: user.name }
}
