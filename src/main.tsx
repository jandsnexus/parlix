import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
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
