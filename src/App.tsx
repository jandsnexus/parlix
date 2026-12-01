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
import { SchoolIntro } from './components/SchoolIntro'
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

/** Nach so langer Zeit im Hintergrund (z. B. App gewechselt) werden die Sprachen wieder gesperrt */
const RELOCK_AFTER_MS = 60_000

// Parlix startet immer im Schulbereich. Die Sprachen sind versteckt und brauchen den Code.
{
  const h = window.location.hash
  // Beim Öffnen immer auf die Übersicht (auch wenn zuletzt ein anderer Tab offen war)
  if (h === '' || h === '#' || h === '#/' || h.startsWith('#/noten/')) history.replaceState(null, '', '#/noten')
}

export default function App() {
  const route = useRoute()
  // Freischaltung gilt nur im Arbeitsspeicher (nach Neuladen ist wieder der Code nötig)
  const [unlocked, setUnlockedState] = useState(isUnlocked())
  const [booted, setBooted] = useState(false)
  const needGate = route.area === 'lang' && !unlocked
  // Auftakt im Schulbereich: beim Öffnen und nach der Rückkehr in die App
  const [intro, setIntro] = useState<number | null>(() =>
    route.area === 'noten' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 1 : null,
  )
  useEffect(() => {
    let hiddenAt = 0
    const replay = () => {
      if (!window.location.hash.startsWith('#/noten')) return
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
      if (document.querySelector('.sheet-layer, .sch-viewer, .rd')) return
      // zurück in der App: zur Übersicht, dann der Auftakt
      if (window.location.hash !== '#/noten') window.location.hash = '#/noten'
      window.scrollTo(0, 0)
      setIntro((k) => (k ?? 0) + 1)
    }
    const onVis = () => {
      if (document.hidden) hiddenAt = Date.now()
      else if (hiddenAt && Date.now() - hiddenAt > 2500) replay()
    }
    const onShow = (e: PageTransitionEvent) => e.persisted && replay()
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('pageshow', onShow)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pageshow', onShow)
    }
  }, [])

  useEffect(() => {
    // erster Aufruf direkt auf eine Sprachseite: voller Ladebildschirm, danach kurzer
    const t = window.setTimeout(() => setBooted(true), 50)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    const lock = (toSchool: boolean) => {
      setUnlocked(false)
      setUnlockedState(false)
      if (toSchool && window.location.hash.startsWith('#/') && !window.location.hash.startsWith('#/noten')) window.location.hash = '#/noten'
    }
    const onLock = () => lock(true)
    window.addEventListener('parlix:lock', onLock)
    let hiddenAt = 0
    const onVis = () => {
      if (document.hidden) hiddenAt = Date.now()
      else if (hiddenAt && Date.now() - hiddenAt > RELOCK_AFTER_MS && isUnlocked()) lock(false)
    }
    document.addEventListener('visibilitychange', onVis)
    // iOS: Seite aus dem Zwischenspeicher wiederhergestellt → Sprachen sperren
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) lock(false)
    }
    window.addEventListener('pageshow', onShow)
    return () => {
      window.removeEventListener('parlix:lock', onLock)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pageshow', onShow)
    }
  }, [])

  return (
    <StoreProvider>
      <Shell />
      <Morph />
      {intro != null && route.area === 'noten' && <SchoolIntro key={intro} runKey={intro} onDone={() => setIntro(null)} />}
      {needGate && (
        <Gate
          locked
          quick={booted}
          onReveal={() => undefined}
          onDone={() => setUnlockedState(true)}
          onCancel={() => {
            window.location.hash = '#/noten'
          }}
        />
      )}
    </StoreProvider>
  )
}
