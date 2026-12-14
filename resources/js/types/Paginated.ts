export type Paginated<T> = {
    page: number
    limit: number
    total: number
    next: number | null
    data: T[]
}
