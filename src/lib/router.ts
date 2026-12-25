import { useEffect, useState } from 'react'

export interface Route {
  /** Ansicht (siehe NOTEN_VIEWS), leer = Übersicht */
  view?: string
  id?: string
}

export const NOTEN_VIEWS = ['fach', 'stundenplan', 'bibliothek', 'termine', 'praktikum', 'rechner', 'statistik', 'einstellungen'] as const

/** kaputte %-Zeichen in Links dürfen die App nicht abstürzen lassen */
function decode(p: string): string {
  try {
    return decodeURIComponent(p)
  } catch {
    return p
  }
}

function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decode)
  const view = parts[0] === 'noten' && (NOTEN_VIEWS as readonly string[]).includes(parts[1]) ? parts[1] : undefined
  return { view, id: view ? parts[2] : undefined }
}

/** Link zu einer Ansicht */
export function nhref(view?: string, id?: string): string {
  if (!view) return '#/noten'
  return `#/noten/${view}${id ? `/${encodeURIComponent(id)}` : ''}`
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash))
  useEffect(() => {
    const on = () => {
      setRoute(parse(window.location.hash))
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}
