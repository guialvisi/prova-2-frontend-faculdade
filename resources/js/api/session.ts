import type { Course, CourseInput } from '../types/Course'
import type { Address, AddressInput } from '../types/Address'
import type { Paginated } from '../types/Paginated'
import axios from 'axios'
import type { Credentials, User, UserCreate } from '../types/User'

const clientApi = axios.create({ baseURL: '/api', withCredentials: true })

clientApi.interceptors.response.use(undefined, (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401
        && !['/login', '/login.html'].includes(window.location.pathname)) {
        window.location.assign('/login.html')
    }
    return Promise.reject(error)
})

export const login = async (credentials: Credentials): Promise<void> => {
    await clientApi.post<unknown>('/login', new URLSearchParams(credentials))
}

export const register = async (body: UserCreate): Promise<User> => {
    const { data } = await clientApi.post<User>('/users', body)
    return data
}

export const getProfile = async (signal: AbortSignal): Promise<User> => {
    const { data } = await clientApi.get<User>('/me', { signal })
    return data
}

export const logout = async (): Promise<void> => {
    await clientApi.post<void>('/logout')
}


export type UserDirectory = {
    result: Paginated<User>
    cache: 'HIT' | 'MISS' | null
}

export const listUsers = async (page: number, signal: AbortSignal): Promise<UserDirectory> => {
    const { data, headers } = await clientApi.get<Paginated<User>>('/users', {
        params: { page, limit: 5 },
        signal,
    })
    const value = headers['x-cache']
    return { result: data, cache: value === 'HIT' || value === 'MISS' ? value : null }
}


export type ProfileUpdate = Pick<User, 'name' | 'email'>

export const updateProfile = async (body: ProfileUpdate): Promise<User> => {
    const { data } = await clientApi.put<User>('/me', body)
    return data
}


export const uploadPhoto = async (file: File): Promise<void> => {
    const body = new FormData()
    body.append('image', file)
    await clientApi.post<{ picture: string }>('/me/image', body)
}

export const downloadPhoto = async (signal: AbortSignal): Promise<Blob | null> => {
    try {
        const { data } = await clientApi.get<Blob>('/me/image', { responseType: 'blob', signal })
        return data
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) return null
        throw error
    }
}


export const listAddresses = async (signal: AbortSignal): Promise<Address[]> => {
    const { data } = await clientApi.get<Address[]>('/me/addresses', { signal })
    return data
}

export const createAddress = async (body: AddressInput): Promise<Address> => {
    const { data } = await clientApi.post<Address>('/me/addresses', body)
    return data
}

export const updateAddress = async (id: number, body: AddressInput): Promise<Address> => {
    const { data } = await clientApi.put<Address>(`/me/addresses/${id}`, body)
    return data
}

export const deleteAddress = async (id: number): Promise<void> => {
    await clientApi.delete<void>(`/me/addresses/${id}`)
}


export const createCrudApi = <T extends { id: number }, TInput>(path: string) => ({
    list: async (page: number, signal: AbortSignal): Promise<Paginated<T>> => {
        const { data } = await clientApi.get<Paginated<T>>(path, {
            params: { page, limit: 10 },
            signal,
        })
        return data
    },
    create: async (body: TInput): Promise<T> => {
        const { data } = await clientApi.post<T>(path, body)
        return data
    },
    update: async (id: number, body: TInput): Promise<T> => {
        const { data } = await clientApi.put<T>(`${path}/${id}`, body)
        return data
    },
    remove: async (id: number): Promise<void> => {
        await clientApi.delete<void>(`${path}/${id}`)
    },
})

export const courseApi = createCrudApi<Course, CourseInput>('/courses')

export const listCourses = async (signal: AbortSignal): Promise<Course[]> => {
    const courses: Course[] = []
    const firstPage = await courseApi.list(1, signal)
    courses.push(...firstPage.data)

    let next = firstPage.next
    while (next !== null) {
        const result = await courseApi.list(next, signal)
        courses.push(...result.data)
        next = result.next
    }

    return courses
}


type EnrollmentResponse = { courseIds: number[] }

export const listEnrollmentIds = async (signal?: AbortSignal): Promise<number[]> => {
    const { data } = await clientApi.get<EnrollmentResponse>('/me/courses', { signal })
    return data.courseIds
}

export const addEnrollments = async (ids: number[]): Promise<void> => {
    await clientApi.post<EnrollmentResponse>('/me/courses', ids)
}

export const removeEnrollment = async (id: number): Promise<void> => {
    await clientApi.delete<void>(`/me/courses/${id}`)
}


export type UserSearchResult = Pick<User, 'id' | 'name' | 'email'>

export const searchUsers = async (
    query: string, signal: AbortSignal,
): Promise<Paginated<UserSearchResult>> => {
    const { data } = await clientApi.get<Paginated<UserSearchResult>>('/search/users', {
        params: { q: query },
        signal,
    })
    return data
}
