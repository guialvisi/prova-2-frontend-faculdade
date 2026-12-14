import { deleteCourse } from '../../../Services/CourseCatalogService.js'

export default async function DeleteCourseController(request, response, next) {
    try {
        if (!await deleteCourse(request.params.id)) {
            return response.status(404).json({ error: 'Curso não encontrado' })
        }
        return response.sendStatus(204)
    } catch (error) {
        return next(error)
    }
}
