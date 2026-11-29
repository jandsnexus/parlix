import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

interface State {
  error: Error | null
}

/** Fängt Laufzeitfehler ab, damit nie ein leerer Bildschirm übrig bleibt. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Parlix-Fehler:', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="boot-error">
        <h1>Hoppla – da ist etwas schiefgelaufen.</h1>
        <p>Parlix ist auf einen Fehler gestoßen. Meist hilft es, die Seite neu zu laden.</p>
        <pre>{this.state.error.message}</pre>
        <div className="boot-error-actions">
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            Neu laden
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => {
              if (window.confirm('Gespeicherte Lerndaten auf diesem Gerät löschen und neu starten? Das kann nicht rückgängig gemacht werden.')) {
                localStorage.removeItem('parlix:v1')
                window.location.hash = '#/'
                window.location.reload()
              }
            }}
          >
            Lerndaten zurücksetzen
          </button>
        </div>
      </div>
    )
  }
}
