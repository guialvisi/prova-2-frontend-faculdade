import { updateCourse } from '../../../Services/CourseCatalogService.js';

export default async function UpdateCourseController(request, response) {
    try {
        const { id } = request.params;
        const { name, professor } = request.body;

        if (!name || !professor) {
            return response.status(400).json({
                error: "Name and professor are required"
            });
        }

        const course = await updateCourse(id, { name, professor });

        if (!course) {
            return response.status(404).json({
                error: "Course not found"
            });
        }

        return response.json(course);
    } catch (error) {
        console.error(error);

        return response.status(500).json({
            error: "Internal server error"
        });
    }
}
