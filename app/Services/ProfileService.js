import AddressModel from '../Models/AddressModel.js'
import CourseUserModel from '../Models/CourseUserModel.js'
import UserModel from '../Models/UserModel.js'

export async function updateProfile(userId, { name, email }) {
    const user = await UserModel.findByPk(userId)
    if (!user) {
        return null
    }

    await user.update({ name, email })
    return { id: user.id, name: user.name, email: user.email, picture: user.picture }
}


export function deleteProfile(userId) {
    return UserModel.sequelize.transaction(async (transaction) => {
        const user = await UserModel.findByPk(userId, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        })
        if (!user) {
            return false
        }

        await CourseUserModel.destroy({ where: { id_user: userId }, transaction })
        await AddressModel.destroy({ where: { id_user: userId }, transaction })
        await user.destroy({ transaction })
        return true
    })
}
