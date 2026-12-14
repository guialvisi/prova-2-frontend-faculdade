import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import { searchUsers } from '../Services/ElasticUserService.js'

export default createTool({
    name: 'buscar_usuarios',
    description: 'Use para localizar pessoas por nome completo ou parcial, inclusive com erro de digitação.',
    inputSchema: { nome: z.string().trim().min(1).max(100).describe('Nome da pessoa a localizar') },
    handle: async ({ nome }) => {
        const result = await searchUsers(nome, 1, 5)
        return result.data.map(({ id, name }) => ({ id, name }))
    },
})
