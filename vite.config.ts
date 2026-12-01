import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' damit die App auch unter GitHub Pages (/parlix/) läuft
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    // Ohne festes Ziel hat der CSS-Minifier das ungepräfixte `backdrop-filter`
    // entfernt – Chrome/Android/Firefox hatten dann keine Unschärfe (durchsichtige Leisten).
    cssTarget: ['chrome111', 'safari16', 'firefox115', 'edge111'],
  },
})
