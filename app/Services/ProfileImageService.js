import { randomUUID } from 'node:crypto'
import { mkdir, rm } from 'node:fs/promises'
import path from 'node:path'
import UserModel from '../Models/UserModel.js'

export const imageDirectory = path.resolve('storage', 'users')

export async function saveProfileImage(userId, image, extension) {
    const user = await UserModel.findByPk(userId, { attributes: ['id', 'picture'] })
    if (!user) {
        return null
    }

    await mkdir(imageDirectory, { recursive: true })
    const filename = randomUUID() + extension
    const destination = path.join(imageDirectory, filename)

    try {
        await image.mv(destination)
        await user.update({ picture: filename })
    } catch (error) {
        await rm(destination, { force: true }).catch(() => {})
        throw error
    }

    return filename
}

export async function getProfileImage(userId) {
    const user = await UserModel.findByPk(userId, { attributes: ['picture'] })
    return user?.picture ?? null
}
