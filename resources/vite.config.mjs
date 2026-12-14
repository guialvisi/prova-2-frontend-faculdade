import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const resource = (name) => fileURLToPath(new URL(name, import.meta.url))

export default defineConfig({
    root: resource('.'),
    plugins: [react()],
    server: {
        strictPort: true,
        proxy: {
            '/api': { target: 'http://nginx-container' },
            '/socket.io': { target: 'http://nginx-container', ws: true },
        },
    },
    build: {
        outDir: '/app/public',
        emptyOutDir: true,
        rollupOptions: {
            input: { login: resource('login.html'), profile: resource('profile.html'), users: resource('users.html'), photo: resource('photo.html'), addresses: resource('addresses.html'), courses: resource('courses.html'), enrollments: resource('enrollments.html'), search: resource('search.html'), chat: resource('chat.html') },
        },
    },
})
