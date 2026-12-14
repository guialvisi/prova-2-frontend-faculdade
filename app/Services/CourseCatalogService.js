import UserModel from '../Models/UserModel.js'
import CourseUserModel from '../Models/CourseUserModel.js'
import CourseModel from '../Models/CourseModel.js'

const attributes = ['id', 'name', 'professor']

export function listCatalog(limit) {
    return CourseModel.findAll({ attributes, order: [['id', 'ASC']], limit })
}

export function getCatalogCourse(id) {
    return CourseModel.findByPk(id, { attributes })
}

export function createCourse(fields) {
    return CourseModel.create(fields)
}

export async function updateCourse(id, fields) {
    const course = await CourseModel.findByPk(id)
    if (!course) return null
    return course.update(fields)
}

export async function deleteCourse(id) {
    return CourseModel.sequelize.transaction(async (transaction) => {
        const course = await CourseModel.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE })
        if (!course) return false
        await CourseUserModel.destroy({ where: { id_course: id }, transaction })
        await course.destroy({ transaction })
        return true
    })
}

export function listCoursesPage(offset, limit) {
    return CourseModel.findAndCountAll({
        attributes: ['id', 'name', 'professor'],
        include: [{ model: UserModel, as: 'users', attributes: ['id', 'name'] }],
        distinct: true,
        order: [['id', 'ASC']],
        limit,
        offset,
    })
}
