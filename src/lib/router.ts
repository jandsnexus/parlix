import { useEffect, useState } from 'react'
import type { LangId, ModuleId } from '../data'
import { LANG_ORDER, modulesFor } from '../data'

export interface Route {
  lang: LangId | null
  module: ModuleId | null
  sub?: string
}

function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const lang = LANG_ORDER.includes(parts[0] as LangId) ? (parts[0] as LangId) : null
  const module = lang && modulesFor(lang).some((m) => m.id === parts[1]) ? (parts[1] as ModuleId) : null
  return { lang, module, sub: module ? parts[2] : undefined }
}

export function href(r: Partial<Route>): string {
  if (!r.lang) return '#/'
  if (!r.module) return `#/${r.lang}`
  return `#/${r.lang}/${r.module}${r.sub ? `/${r.sub}` : ''}`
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
