import { readdir } from 'node:fs/promises'

export async function loadEvents(folder) {
    const entries = await readdir(folder, { recursive: true })
    const files = entries.filter((file) => file.endsWith('.js')).sort()
    return Promise.all(files.map(async (file) => (await import(new URL(file, folder))).default))
}
