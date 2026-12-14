import { createJob } from '../../utils/job.js'
import { saveChatMessage } from '../Services/ChatMessageService.js'

export default createJob({
    name: 'SaveMessageJob',
    handle: async (payload) => saveChatMessage(payload),
})
