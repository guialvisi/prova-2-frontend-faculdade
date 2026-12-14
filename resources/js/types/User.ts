export type User = {
    id: number
    name: string
    email: string
    picture: string | null
}

export type UserCreate = Pick<User, 'name' | 'email'> & { password: string }
export type Credentials = Pick<UserCreate, 'email' | 'password'>
