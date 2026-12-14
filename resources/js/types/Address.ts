export type Address = {
    id: number
    id_user: number
    name: string
    district: string
    city: string
    created_at: string
    updated_at: string
}

export type AddressInput = Pick<Address, 'name' | 'district' | 'city'>
