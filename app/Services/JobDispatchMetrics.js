import { createClient } from 'redis'

export const jobMetricKey = 'metrics:jobs_dispatched'

export async function recordJobDispatch(name) {
    const redis = createClient({
        url: process.env.REDIS_URL ?? 'redis://redis-container:6379',
        disableOfflineQueue: true,
        socket: { connectTimeout: 500, reconnectStrategy: false },
    })
    redis.on('error', () => {})
    try {
        await redis.connect()
        await redis.hIncrBy(jobMetricKey, name, 1)
    } catch (error) {
        console.warn('Métrica de Job indisponível:', error.message)
    } finally {
        if (redis.isOpen) redis.destroy()
    }
}
