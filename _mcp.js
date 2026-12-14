import { createMcpExpressApp } from '@modelcontextprotocol/sdk/server/express.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { loadTools } from './utils/loadTools.js'

const tools = await loadTools(new URL('./app/Tools/', import.meta.url))
const app = createMcpExpressApp({
    host: '0.0.0.0',
    allowedHosts: ['127.0.0.1', 'localhost', 'nodemcp'],
})

app.post('/mcp', async (request, response) => {
    const server = new McpServer({ name: 'faculdade', version: '1.0.0' })
    const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
    })
    response.once('close', () => {
        server.close().catch((error) => console.error('MCP close:', error.message))
    })

    try {
        for (const { name, description, inputSchema, handle } of tools) {
            server.registerTool(name, {
                description, inputSchema, annotations: { readOnlyHint: true },
            }, async (args) => ({
                content: [{ type: 'text', text: JSON.stringify(await handle(args)) }],
            }))
        }
        await server.connect(transport)
        await transport.handleRequest(request, response, request.body)
    } catch (error) {
        console.error('MCP:', error.message)
        if (!response.headersSent) {
            response.status(500).json({
                jsonrpc: '2.0', id: null, error: { code: -32603, message: 'Erro interno' },
            })
        }
    }
})

app.all('/mcp', (_request, response) => {
    response.status(405).json({
        jsonrpc: '2.0', id: null, error: { code: -32000, message: 'Use POST para este servidor MCP' },
    })
})

app.listen(3003, '0.0.0.0', () => console.log('MCP na porta 3003 com ' + tools.length + ' Tools'))
