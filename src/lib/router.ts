import { useEffect, useState } from 'react'
import type { LangId, ModuleId } from '../data/types'
import { LANG_ORDER, modulesFor } from '../data/languages'

export interface Route {
  /** 'lang' = Sprachen, 'noten' = Notensystem */
  area: 'lang' | 'noten'
  lang: LangId | null
  module: ModuleId | null
  sub?: string
  /** Noten: Ansicht (fach, termine, rechner, statistik, einstellungen) und ID */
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
  if (parts[0] === 'noten') {
    const view = (NOTEN_VIEWS as readonly string[]).includes(parts[1]) ? parts[1] : undefined
    return { area: 'noten', lang: null, module: null, view, id: view ? parts[2] : undefined }
  }
  const lang = LANG_ORDER.includes(parts[0] as LangId) ? (parts[0] as LangId) : null
  const module = lang && modulesFor(lang).some((m) => m.id === parts[1]) ? (parts[1] as ModuleId) : null
  return { area: 'lang', lang, module, sub: module ? parts[2] : undefined }
}

export function href(r: Partial<Route>): string {
  if (!r.lang) return '#/'
  if (!r.module) return `#/${r.lang}`
  return `#/${r.lang}/${r.module}${r.sub ? `/${r.sub}` : ''}`
}

/** Link innerhalb des Notensystems */
export function nhref(view?: string, id?: string): string {
  if (!view) return '#/noten'
  return `#/noten/${view}${id ? `/${encodeURIComponent(id)}` : ''}`
}

export function go(r: Partial<Route>): void {
  window.location.hash = href(r)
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
