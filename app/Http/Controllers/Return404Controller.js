export default function Return404Controller(_request, response) {
    return response.status(404).json({ error: 'Rota não encontrada' })
}
