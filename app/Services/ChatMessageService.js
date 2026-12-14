import postgres from '../../database/connections/postgres.js'

export async function saveChatMessage({ id, roomId, userId, authorName, text, createdAt }) {
    await postgres.query(`
        INSERT INTO chat_messages (id, id_course, id_user, author_name, body, created_at)
        VALUES ($1, $2, (SELECT id FROM users WHERE id = $3), $4, $5, $6)
        ON CONFLICT (id) DO NOTHING
    `, [id, roomId, userId, authorName, text, createdAt])
}
