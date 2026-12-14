import CourseModel from '../Models/CourseModel.js'

const attributes = ['id', 'name', 'professor']

export function listCatalog(limit) {
    return CourseModel.findAll({ attributes, order: [['id', 'ASC']], limit })
}

export function getCatalogCourse(id) {
    return CourseModel.findByPk(id, { attributes })
}
