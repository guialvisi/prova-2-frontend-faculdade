export function createTool({ name, description, inputSchema, handle }) {
    if (!/^[a-z][a-z0-9_]*$/.test(name ?? '') || typeof handle !== 'function'
        || typeof description !== 'string' || !description.trim()) {
        throw new TypeError('Tool exige nome, descrição e handle válidos')
    }
    return { name, description, inputSchema, handle }
}
