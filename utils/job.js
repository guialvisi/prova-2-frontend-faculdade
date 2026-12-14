import { recordJobDispatch } from '../app/Services/JobDispatchMetrics.js'
import rabbit from '../database/connections/rabbit.js'

export function createJob({ name, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Job precisa receber um name válido.')
    }

    if (!handle || typeof handle !== 'function') {
        throw new Error('Job precisa receber um handle(payload) válido.')
    }

    async function dispatch(queue, payload = {}, options = {}) {
        if (!queue) {
            throw new Error('dispatch requer o parâmetro queue.')
        }

        if (!name || typeof name !== 'string') {
            throw new Error('dispatch requer o nome do job como string.')
        }

        await rabbit.connect()

        try {
            const published = await rabbit.publish(queue, { job: name, payload }, options)
            await recordJobDispatch(name)
            return published
        } finally {
            await rabbit.close()
        }
    }

    return {
        name,
        handle,
        dispatch
    }
}
