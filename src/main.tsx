import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/inter/latin-300.css'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/michroma/latin-400.css'
import './index.css'
import './noten.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'

declare global {
  interface Window {
    __PARLIX_STARTED__?: boolean
  }
}

window.__PARLIX_STARTED__ = true

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)

// Offline-Speicher und schneller Start (nur in der veröffentlichten Version)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined)
  })
}
