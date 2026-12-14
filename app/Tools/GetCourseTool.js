import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import { getCatalogCourse } from '../Services/CourseCatalogService.js'

export default createTool({
    name: 'consultar_curso',
    description: 'Use para obter nome e professor de um curso com ID conhecido. Para listar opções, use listar_cursos.',
    inputSchema: { id: z.number().int().min(1).max(2147483647).describe('ID do curso') },
    handle: async ({ id }) => (await getCatalogCourse(id)) ?? { encontrado: false },
})
