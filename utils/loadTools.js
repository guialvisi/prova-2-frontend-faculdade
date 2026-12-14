import { readdir } from 'node:fs/promises'

export async function loadTools(folder) {
    const files = (await readdir(folder, { recursive: true }))
        .filter((file) => file.endsWith('.js')).sort()
    return Promise.all(files.map(async (file) => (await import(new URL(file, folder))).default))
}
