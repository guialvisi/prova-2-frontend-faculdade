import { Counter, Registry } from 'prom-client'
import { readJobDispatchCounts } from './ListCacheService.js'

export const registry = new Registry()
const options = { registers: [registry] }

export const httpRequests = new Counter({
    ...options,
    name: 'http_requests_total',
    help: 'Requisições HTTP concluídas',
    labelNames: ['method', 'route', 'status'],
})

export const cacheHits = new Counter({
    ...options, name: 'cache_hits_total', help: 'Consultas encontradas no cache',
})
export const cacheMisses = new Counter({
    ...options, name: 'cache_misses_total', help: 'Consultas ausentes no cache',
})
cacheHits.inc(0)
cacheMisses.inc(0)

new Counter({
    ...options,
    name: 'jobs_dispatched_total',
    help: 'Jobs publicados no RabbitMQ',
    labelNames: ['job_name'],
    async collect() {
        const counts = await readJobDispatchCounts()
        if (counts === null) return
        this.reset()
        for (const [job_name, count] of Object.entries(counts)) {
            this.inc({ job_name }, Number(count))
        }
    },
})
