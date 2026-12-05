import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import process from 'node:process'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // While developing, React runs on http://localhost:5173 and Spring Boot on 8080.
    // Any request to /api/... is passed on to Spring Boot, so in React we can just
    // write fetch('/api/quests') without the full address and without CORS setup.
    // API_TARGET lets a test copy talk to a backend on another port.
    proxy: {
      '/api': process.env.API_TARGET || 'http://localhost:8080',
    },
  },
})
