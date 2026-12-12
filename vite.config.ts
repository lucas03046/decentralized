import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const previewPort = Number(process.env.PORT) || 4318

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { host: '127.0.0.1', port: 4317, strictPort: true },
  preview: { host: '0.0.0.0', port: previewPort, strictPort: true },
})
