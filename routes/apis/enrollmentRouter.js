import { Router } from 'express'
import { enroll, listCourseIds, unenroll } from '../../app/Services/EnrollmentService.js'

const router = Router()
const isValidId = (id) => Number.isInteger(id) && id > 0 && id <= 2147483647

router.get('/', async (request, response) => {
    return response.json({ courseIds: await listCourseIds(request.userId) })
})

router.post('/', async (request, response) => {
    const ids = request.body
    if (!Array.isArray(ids) || ids.length === 0 || !ids.every(isValidId)) {
        return response.status(400).json({ error: 'Envie um array de IDs de cursos válidos' })
    }

    const courseIds = await enroll(request.userId, [...new Set(ids)])
    if (!courseIds) {
        return response.status(404).json({ error: 'Um ou mais cursos não foram encontrados' })
    }
    return response.json({ courseIds })
})

router.delete('/:id', async (request, response) => {
    const id = Number(request.params.id)
    if (!isValidId(id)) {
        return response.status(400).json({ error: 'ID de curso inválido' })
    }

    await unenroll(request.userId, id)
    return response.sendStatus(204)
})

export default router
