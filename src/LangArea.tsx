import { useEffect } from 'react'
import { LANGUAGES, MODULES, MODULE_COLOR, modulesFor } from './data/languages'
import { LangHeader } from './components/LangHeader'
import { Icon } from './components/Icon'
import { ModeMenu } from './components/ModeMenu'
import { href } from './lib/router'
import type { Route } from './lib/router'
import { StoreProvider, useStore } from './lib/store'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Vocab from './pages/Vocab'
import Grammar from './pages/Grammar'
import Builder from './pages/Builder'
import Progress from './pages/Progress'
import Coach from './pages/Coach'
import Roots from './pages/Roots'
import '@fontsource/noto-naskh-arabic/arabic-400.css'
import '@fontsource/noto-naskh-arabic/arabic-500.css'
import '@fontsource/noto-naskh-arabic/arabic-600.css'

/* Sprachbereich: eigene Datei, wird erst geladen, wenn er gebraucht wird
 * (der Schulbereich startet dadurch deutlich schneller). */

function LangShell({ route }: { route: Route }) {
  const { state, updateSettings } = useStore()
  useEffect(() => {
    if (route.lang && state.settings.lastLang !== route.lang) updateSettings({ lastLang: route.lang })
  }, [route.lang, state.settings.lastLang, updateSettings])
  const lang = route.lang ? LANGUAGES[route.lang] : null
  const mod = route.module ? MODULES.find((m) => m.id === route.module) : null
  return (
    <>
      <LangHeader lang={route.lang} />
      <main className="main" data-module={route.module ?? undefined}>
        {lang && mod && (
          <nav className="crumbs" aria-label="Brotkrümel">
            <a href={href({ lang: lang.id })}>
              <Icon name="back" size={16} />
              {lang.name}
            </a>
            <span aria-hidden="true">/</span>
            <span>{mod.name}</span>
          </nav>
        )}
        {!lang && <Home />}
        {lang && !mod && <Dashboard lang={lang} />}
        {lang && mod?.id === 'vocab' && <Vocab lang={lang} />}
        {lang && mod?.id === 'grammar' && <Grammar lang={lang} topicId={route.sub} />}
        {lang && mod?.id === 'builder' && <Builder lang={lang} />}
        {lang && mod?.id === 'progress' && <Progress lang={lang} />}
        {lang && mod?.id === 'coach' && <Coach lang={lang} />}
        {lang && mod?.id === 'roots' && <Roots lang={lang} />}
      </main>
      {lang && (
        <nav className="module-dock" aria-label="Module">
          {modulesFor(lang.id).map((m) => (
            <a
              key={m.id}
              href={href({ lang: lang.id, module: m.id })}
              className={route.module === m.id ? 'active' : ''}
              style={{ ['--mc' as string]: `var(--c${MODULE_COLOR[m.id]})` }}
            >
              <Icon name={m.icon} size={20} />
              <span>{m.short}</span>
            </a>
          ))}
        </nav>
      )}
      <ModeMenu area="lang" />
    </>
  )
}

export default function LangArea({ route }: { route: Route }) {
  return (
    <StoreProvider>
      <LangShell route={route} />
    </StoreProvider>
  )
}
