import { useEffect, useState } from 'react'
import { LANGUAGES, MODULES } from './data'
import { Header } from './components/Header'
import { Icon } from './components/Icon'
import { href, useRoute } from './lib/router'
import { StoreProvider, useStore } from './lib/store'
import { Gate } from './components/Gate'
import { isUnlocked } from './lib/lock'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Vocab from './pages/Vocab'
import Grammar from './pages/Grammar'
import Builder from './pages/Builder'
import Progress from './pages/Progress'
import Coach from './pages/Coach'

const THEME_COLORS = { de: '#06122B', fusha: '#061A10', fr: '#031B2E', darija: '#1A0507' }

function Shell() {
  const route = useRoute()
  const theme = route.lang ?? 'de'
  const { state, updateSettings } = useStore()

  useEffect(() => {
    if (route.lang && state.settings.lastLang !== route.lang) updateSettings({ lastLang: route.lang })
  }, [route.lang, state.settings.lastLang, updateSettings])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
    const l = route.lang ? LANGUAGES[route.lang].name : null
    const m = route.module ? MODULES.find((x) => x.id === route.module)?.name : null
    document.title = ['Parlix', l, m].filter(Boolean).join(' · ')
  }, [theme, route.lang, route.module])

  const lang = route.lang ? LANGUAGES[route.lang] : null
  const mod = route.module ? MODULES.find((m) => m.id === route.module) : null

  return (
    <>
      <Header lang={route.lang} />
      <main className="main">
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
      </main>
      {lang && (
        <nav className="module-dock" aria-label="Module">
          {MODULES.map((m) => (
            <a key={m.id} href={href({ lang: lang.id, module: m.id })} className={route.module === m.id ? 'active' : ''}>
              <Icon name={m.icon} size={20} />
              <span>{m.short}</span>
            </a>
          ))}
        </nav>
      )}
    </>
  )
}

const SPLASH_KEY = 'parlix:splash'

export default function App() {
  const [locked] = useState(() => !isUnlocked())
  const [gate, setGate] = useState(() => {
    if (locked) return true
    try {
      return sessionStorage.getItem(SPLASH_KEY) !== '1'
    } catch {
      return true
    }
  })
  const [showApp, setShowApp] = useState(!gate)

  return (
    <StoreProvider>
      {showApp && <Shell />}
      {gate && (
        <Gate
          locked={locked}
          onReveal={() => {
            setShowApp(true)
            try {
              sessionStorage.setItem(SPLASH_KEY, '1')
            } catch {
              /* egal */
            }
          }}
          onDone={() => setGate(false)}
        />
      )}
    </StoreProvider>
  )
}
