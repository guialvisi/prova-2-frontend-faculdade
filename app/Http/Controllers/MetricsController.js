import { registry } from '../../Services/MetricsService.js'

export default async function MetricsController(_request, response, next) {
    try {
        return response.set('Content-Type', registry.contentType).send(await registry.metrics())
    } catch (error) {
        return next(error)
    }
}
