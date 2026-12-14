import { createJob } from '../../utils/job.js'
import { syncUserDocument } from '../Services/ElasticUserService.js'

export default createJob({
    name: 'SyncElasticJob',
    handle: async ({ userId }) => {
        await syncUserDocument(userId)
    },
})
