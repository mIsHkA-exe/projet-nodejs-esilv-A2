import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import process from 'node:process'

// Le navigateur appelle /api sur le port 5173 et Vite relaie vers le back :
// pas besoin de CORS. Dans Docker, le back s'appelle "backend" ;
// hors Docker, lancer avec API_TARGET=http://localhost:3000.
const API_TARGET = process.env.API_TARGET || 'http://backend:3000'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: API_TARGET, changeOrigin: true },
    },
  },
})
