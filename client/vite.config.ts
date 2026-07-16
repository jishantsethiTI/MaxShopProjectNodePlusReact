import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// No dev proxy — the frontend calls the API directly at an absolute
// URL (see src/api/config.ts) and the API allows it via CORS (see
// server/app.ts). This is the "split deployment" setup: frontend and
// backend are genuinely separate origins, not just in production but
// in dev too.
export default defineConfig({
  plugins: [react()],
})
