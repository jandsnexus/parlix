import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' damit die App auch unter GitHub Pages (/parlix/) läuft
export default defineConfig({
  base: './',
  plugins: [react()],
})
