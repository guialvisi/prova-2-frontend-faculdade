import { jobMetricKey } from './JobDispatchMetrics.js'
import { createClient } from 'redis'

const redis = createClient({
    url: process.env.REDIS_URL ?? 'redis://redis-container:6379',
    disableOfflineQueue: true,
    socket: { connectTimeout: 1500 },
})
redis.on('error', (error) => console.error('Redis:', error.message))

export function startListCache() {
    redis.connect().catch((error) => console.error('Conexão Redis:', error.message))
}

const versionKey = (resource) => `list-version:${resource}`

export async function invalidateList(resource) {
    if (!redis.isReady) return
    try {
        await redis.incr(versionKey(resource))
    } catch (error) {
        console.error('Invalidação Redis:', error.message)
    }
}

export async function readCachedList(resource, page, limit, load) {
    let key
    if (redis.isReady) {
        try {
            const version = await redis.get(versionKey(resource)) ?? '0'
            key = `list:${resource}:${version}:${page}:${limit}`
            const cached = await redis.get(key)
            if (cached !== null) return { cache: 'HIT', data: JSON.parse(cached) }
        } catch (error) {
            console.error('Leitura Redis:', error.message)
        }
    }

    const data = await load()
    if (key && redis.isReady) {
        try {
            await redis.set(key, JSON.stringify(data), { EX: 60 })
        } catch (error) {
            console.error('Gravação Redis:', error.message)
        }
    }
    return { cache: 'MISS', data }
}


export async function readJobDispatchCounts() {
    if (!redis.isReady) return null
    try {
        return await redis.hGetAll(jobMetricKey)
    } catch (error) {
        console.warn('Leitura das métricas de Jobs:', error.message)
        return null
    }
}
