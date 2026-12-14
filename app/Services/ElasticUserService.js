import UserModel from '../Models/UserModel.js'

const elasticUrl = 'http://elasticsearch-container:9200'
const index = 'users'

export async function syncUserDocument(userId) {
    const user = await UserModel.findByPk(userId, {
        attributes: ['id', 'name', 'email'],
    })
    const url = `${elasticUrl}/${index}/_doc/${userId}`

    if (!user) {
        const response = await fetch(url, { method: 'DELETE' })
        if (!response.ok && response.status !== 404) {
            throw new Error(`Elasticsearch DELETE: HTTP ${response.status}`)
        }
        return
    }

    const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: user.name, email: user.email }),
    })
    if (!response.ok) {
        throw new Error(`Elasticsearch PUT: HTTP ${response.status} ${await response.text()}`)
    }
}


export async function searchUsers(query, page, limit) {
    const offset = (page - 1) * limit
    const response = await fetch(`${elasticUrl}/${index}/_search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            from: offset,
            size: limit,
            track_total_hits: true,
            _source: ['name', 'email'],
            query: {
                multi_match: {
                    query,
                    fields: ['name^2', 'email'],
                    fuzziness: 'AUTO',
                },
            },
        }),
    })

    if (response.status === 404) {
        return { page, limit, total: 0, next: null, data: [] }
    }
    if (!response.ok) {
        throw new Error(`Elasticsearch search: HTTP ${response.status}`)
    }

    const { hits } = await response.json()
    const total = hits.total.value
    const data = hits.hits.map(({ _id, _source }) => ({
        id: Number(_id),
        name: _source.name,
        email: _source.email,
    }))

    return {
        page,
        limit,
        total,
        next: offset + data.length < Math.min(total, 10000) ? page + 1 : null,
        data,
    }
}
