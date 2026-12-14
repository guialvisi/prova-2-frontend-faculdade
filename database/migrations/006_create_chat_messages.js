export async function up(db) {
    await db.query(`
        CREATE TABLE chat_messages (
            id UUID PRIMARY KEY,
            id_course INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
            id_user INTEGER REFERENCES users(id) ON DELETE SET NULL,
            author_name TEXT NOT NULL,
            body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1000),
            created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `)
    await db.query(`
        CREATE INDEX chat_messages_course_created_idx
        ON chat_messages (id_course, created_at DESC)
    `)
}

export async function down(db) {
    await db.query('DROP TABLE chat_messages')
}
