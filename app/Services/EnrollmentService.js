import CourseModel from '../Models/CourseModel.js'
import CourseUserModel from '../Models/CourseUserModel.js'

export async function listCourseIds(userId) {
    const rows = await CourseUserModel.findAll({
        attributes: ['id_course'],
        where: { id_user: userId },
        order: [['id_course', 'ASC']],
    })
    return rows.map((row) => row.id_course)
}

export async function enroll(userId, ids) {
    const courses = await CourseModel.findAll({ attributes: ['id'], where: { id: ids } })
    if (courses.length !== ids.length) {
        return null
    }

    await CourseUserModel.bulkCreate(
        ids.map((id) => ({ id_user: userId, id_course: id })),
        { ignoreDuplicates: true },
    )
    return listCourseIds(userId)
}

export function unenroll(userId, courseId) {
    return CourseUserModel.destroy({ where: { id_user: userId, id_course: courseId } })
}
