import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { createKeepsakeHandler } from './server/keepsake.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), {
    name: 'birthday-keepsake-api',
    configureServer(server) {
      const handler = createKeepsakeHandler({ env: { ...process.env, ...loadEnv(mode, process.cwd(), '') } })
      server.middlewares.use('/api/keepsake', handler)
    },
  }],
}))
