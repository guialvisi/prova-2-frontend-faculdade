export function createEvent({ name, handle }) {
    if (typeof name !== 'string' || !name.trim() || typeof handle !== 'function') {
        throw new TypeError('Event exige name e handle válidos')
    }
    return { name, handle }
}
