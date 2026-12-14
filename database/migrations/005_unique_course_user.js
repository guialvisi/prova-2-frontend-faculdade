export async function up(db) {
    await db.query(`
        ALTER TABLE course_user ADD CONSTRAINT course_user_unique
        UNIQUE (id_user, id_course)
    `)
}

export async function down(db) {
    await db.query('ALTER TABLE course_user DROP CONSTRAINT course_user_unique')
}
