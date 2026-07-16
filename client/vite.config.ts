import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // Forwards any request the dev server (localhost:5173) gets for
    // /api/* on to the Express backend (localhost:3000) instead. This is
    // the one thing that lets the React app call fetch('/api/products')
    // as a plain relative URL in development, with no CORS setup needed
    // — the browser only ever talks to port 5173. In production there's
    // no proxy at all, since Express serves both the API and the built
    // frontend from the same origin (see app.ts).
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
