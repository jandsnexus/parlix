import { useEffect, useState } from 'react'
import { LANGUAGES, MODULES, MODULE_COLOR, modulesFor } from './data'
import { Header } from './components/Header'
import { Icon } from './components/Icon'
import { href, nhref, useRoute } from './lib/router'
import { ModeMenu } from './components/ModeMenu'
import { Morph } from './components/Morph'
import Noten, { NOTEN_DOCK } from './pages/noten/Noten'
import { StoreProvider, useStore } from './lib/store'
import { Gate } from './components/Gate'
import { isUnlocked, setUnlocked } from './lib/lock'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Vocab from './pages/Vocab'
import Grammar from './pages/Grammar'
import Builder from './pages/Builder'
import Progress from './pages/Progress'
import Coach from './pages/Coach'
import Roots from './pages/Roots'

const THEME_COLORS = { de: '#06122B', fusha: '#061A10', fr: '#031B2E', darija: '#1A0507', noten: '#0F1522' }

function Shell() {
  const route = useRoute()
  const isNoten = route.area === 'noten'
  const theme = isNoten ? 'noten' : (route.lang ?? 'de')
  const { state, updateSettings } = useStore()

  useEffect(() => {
    if (route.lang && state.settings.lastLang !== route.lang) updateSettings({ lastLang: route.lang })
  }, [route.lang, state.settings.lastLang, updateSettings])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
    const l = isNoten ? 'Schule' : route.lang ? LANGUAGES[route.lang].name : null
    const m = isNoten ? NOTEN_DOCK.find((d) => d.view === route.view)?.label : route.module ? MODULES.find((x) => x.id === route.module)?.name : null
    document.title = ['Parlix', l, m].filter(Boolean).join(' · ')
  }, [theme, route.lang, route.module, isNoten, route.view])

  const lang = route.lang ? LANGUAGES[route.lang] : null
  const mod = route.module ? MODULES.find((m) => m.id === route.module) : null

  if (isNoten) {
    const active = route.view === 'fach' ? undefined : route.view
    return (
      <>
        <Header lang={null} area="noten" />
        <main className="main" data-area="noten">
          <Noten view={route.view} id={route.id} />
        </main>
        <nav className="module-dock noten-dock" aria-label="Noten">
          {NOTEN_DOCK.map((d) => (
            <a key={d.label} href={nhref(d.view)} className={active === d.view ? 'active' : ''}>
              <Icon name={d.icon} size={20} />
              <span>{d.label}</span>
            </a>
          ))}
        </nav>
        <ModeMenu area="noten" />
      </>
    )
  }

  return (
    <>
      <Header lang={route.lang} />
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

/** Nach so langer Zeit im Hintergrund (z. B. App gewechselt) wird wieder gesperrt */
const RELOCK_AFTER_MS = 60_000

export default function App() {
  // Bei jedem Neuladen / Öffnen ist Parlix gesperrt. Entsperrt wird nur im Arbeitsspeicher.
  const [gateKey, setGateKey] = useState(0)
  const [gate, setGate] = useState(true)
  const [showApp, setShowApp] = useState(false)

  useEffect(() => {
    const lock = () => {
      setUnlocked(false)
      setShowApp(false)
      setGate(true)
      setGateKey((k) => k + 1)
    }
    window.addEventListener('parlix:lock', lock)
    let hiddenAt = 0
    const onVis = () => {
      if (document.hidden) hiddenAt = Date.now()
      else if (hiddenAt && Date.now() - hiddenAt > RELOCK_AFTER_MS && isUnlocked()) lock()
    }
    document.addEventListener('visibilitychange', onVis)
    // iOS: Seite aus dem Zwischenspeicher wiederhergestellt → sperren
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) lock()
    }
    window.addEventListener('pageshow', onShow)
    return () => {
      window.removeEventListener('parlix:lock', lock)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pageshow', onShow)
    }
  }, [])

  return (
    <StoreProvider>
      {showApp && <Shell />}
      <Morph />
      {gate && <Gate key={gateKey} locked onReveal={() => setShowApp(true)} onDone={() => setGate(false)} />}
    </StoreProvider>
  )
}
