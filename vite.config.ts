import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Project Pages URL: https://sqsquid.github.io/zekau-trip/
export default defineConfig({
  base: '/zekau-trip/',
  plugins: [react(), tailwindcss()],
  server: {
    host: '127.0.0.1',
    port: 5174,
    allowedHosts: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 4174,
    allowedHosts: true,
  },
})
