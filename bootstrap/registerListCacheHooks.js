import UserModel from '../app/Models/UserModel.js'
import CourseModel from '../app/Models/CourseModel.js'
import CourseUserModel from '../app/Models/CourseUserModel.js'
import { invalidateList } from '../app/Services/ListCacheService.js'

function afterChange(resources, options) {
    const invalidate = () => Promise.all(resources.map(invalidateList))
    if (options.transaction) {
        options.transaction.afterCommit(invalidate)
        return
    }
    return invalidate()
}

export default function registerListCacheHooks() {
    for (const event of ['afterCreate', 'afterUpdate', 'afterDestroy']) {
        UserModel.addHook(event, (_user, options) => afterChange(['users', 'courses'], options))
        CourseModel.addHook(event, (_course, options) => afterChange(['courses'], options))
    }
    CourseUserModel.addHook('afterBulkCreate', (_rows, options) => afterChange(['courses'], options))
    CourseUserModel.addHook('afterBulkDestroy', (options) => afterChange(['courses'], options))
}
