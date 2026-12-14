import { httpRequests, cacheHits, cacheMisses } from '../../Services/MetricsService.js'

export default function HttpMetricsMiddleware(request, response, next) {
    response.once('finish', () => {
        const template = request.route?.path
        const route = typeof template === 'string'
            ? (request.baseUrl + template).replace(/\/$/, '') || '/'
            : 'sem_rota'
        httpRequests.inc({ method: request.method, route, status: String(response.statusCode) })

        const cache = response.getHeader('X-Cache')
        if (cache === 'HIT') cacheHits.inc()
        if (cache === 'MISS') cacheMisses.inc()
    })
    return next()
}
