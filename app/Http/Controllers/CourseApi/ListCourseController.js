import UserModel from '../../../Models/UserModel.js'
import CourseModel from '../../../Models/CourseModel.js'
import { readCachedList } from '../../../Services/ListCacheService.js'

export default async function ListCourseController(request, response, next) {
    const page = Number(request.query.page ?? 1)
    const requestedLimit = Number(request.query.limit ?? 10)
    if (!Number.isSafeInteger(page) || page < 1
        || !Number.isSafeInteger(requestedLimit) || requestedLimit < 1) {
        return response.status(400).json({ error: 'Paginação inválida' })
    }
    const limit = Math.min(requestedLimit, 20)
    const offset = (page - 1) * limit
    if (!Number.isSafeInteger(offset)) {
        return response.status(400).json({ error: 'Página inválida' })
    }

    try {
        const result = await readCachedList('courses', page, limit, async () => {
            const { rows, count } = await CourseModel.findAndCountAll({
                attributes: ['id', 'name', 'professor'],
        include: [{ model: UserModel, as: 'users', attributes: ['id', 'name'] }],
        distinct: true,
                order: [['id', 'ASC']],
                limit,
                offset,
            })
            return {
                page,
                limit,
                total: count,
                next: offset + rows.length < count ? page + 1 : null,
                data: rows,
            }
        })
        return response.set('X-Cache', result.cache).json(result.data)
    } catch (error) {
        return next(error)
    }
}
