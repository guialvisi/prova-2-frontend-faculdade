import AddressModel from '../Models/AddressModel.js'

export function listAddresses(userId) {
    return AddressModel.findAll({ where: { id_user: userId }, order: [['id', 'ASC']] })
}

export function findAddress(userId, id) {
    return AddressModel.findOne({ where: { id, id_user: userId } })
}

export function createAddress(userId, fields) {
    return AddressModel.create({ ...fields, id_user: userId })
}

export async function updateAddress(userId, id, fields) {
    const [count, rows] = await AddressModel.update(fields, {
        where: { id, id_user: userId },
        returning: true,
    })
    return count ? rows[0] : null
}

export function deleteAddress(userId, id) {
    return AddressModel.destroy({ where: { id, id_user: userId } })
}
