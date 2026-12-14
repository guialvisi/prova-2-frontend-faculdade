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
const pageKeys = (resource, version) => `list-keys:${resource}:${version}`

const invalidateScript = `
    local version = redis.call('GET', KEYS[1]) or '0'
    redis.call('INCR', KEYS[1])
    local group = ARGV[1] .. version
    for _, key in ipairs(redis.call('SMEMBERS', group)) do
        redis.call('UNLINK', key)
    end
    redis.call('UNLINK', group)
    return 1
`

const saveScript = `
    local version = redis.call('GET', KEYS[1]) or '0'
    if version ~= ARGV[1] then return 0 end
    redis.call('SET', KEYS[2], ARGV[2], 'EX', 60)
    redis.call('SADD', KEYS[3], KEYS[2])
    redis.call('EXPIRE', KEYS[3], 60)
    return 1
`

export async function invalidateList(resource) {
    if (!redis.isReady) return
    try {
        await redis.eval(invalidateScript, {
            keys: [versionKey(resource)], arguments: [`list-keys:${resource}:`],
        })
    } catch (error) {
        console.error('Invalidação Redis:', error.message)
    }
}

export async function readCachedList(resource, page, limit, load) {
    let key
    let version
    if (redis.isReady) {
        try {
            version = await redis.get(versionKey(resource)) ?? '0'
            key = `list:${resource}:${version}:${page}:${limit}`
            const cached = await redis.get(key)
            if (cached !== null) return { cache: 'HIT', data: JSON.parse(cached) }
        } catch (error) {
            console.error('Leitura Redis:', error.message)
        }
    }

    const data = await load()
    if (key && version !== undefined && redis.isReady) {
        try {
            await redis.eval(saveScript, {
                keys: [versionKey(resource), key, pageKeys(resource, version)],
                arguments: [version, JSON.stringify(data)],
            })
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
