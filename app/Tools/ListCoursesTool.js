import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import { listCatalog } from '../Services/CourseCatalogService.js'

export default createTool({
    name: 'listar_cursos',
    description: 'Use para mostrar cursos disponíveis. Para ver um curso por ID, use consultar_curso.',
    inputSchema: { limite: z.number().int().min(1).max(20).default(5).describe('Quantidade máxima de cursos') },
    handle: ({ limite }) => listCatalog(limite),
})
