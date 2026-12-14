export type Course = {
    id: number
    name: string
    professor: string
}

export type CourseInput = Pick<Course, 'name' | 'professor'>
