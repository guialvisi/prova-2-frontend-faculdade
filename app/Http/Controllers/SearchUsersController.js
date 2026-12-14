import { searchUsers } from '../../Services/ElasticUserService.js'

export default async function SearchUsersController(request, response) {
    const query = typeof request.query.q === 'string' ? request.query.q.trim() : ''
    const page = Number(request.query.page ?? 1)
    const limit = Number(request.query.limit ?? 10)

    if (!query || query.length > 200) {
        return response.status(400).json({ error: 'Informe uma busca com 1 a 200 caracteres' })
    }
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit)
        || limit < 1 || limit > 50 || page * limit > 10000) {
        return response.status(400).json({ error: 'Paginação inválida' })
    }

    try {
        return response.json(await searchUsers(query, page, limit))
    } catch (error) {
        console.error('Falha na busca de usuários:', error.message)
        return response.status(503).json({ error: 'Busca indisponível no momento' })
    }
}
