import { Suspense, lazy, useEffect, useState } from 'react'
import { LANGUAGES, MODULES } from './data/languages'
import { Header } from './components/Header'
import { Icon } from './components/Icon'
import { nhref, useRoute } from './lib/router'
import { ModeMenu } from './components/ModeMenu'
import { Morph } from './components/Morph'
import Noten, { NOTEN_DOCK } from './pages/noten/Noten'
import { SchoolIntro } from './components/SchoolIntro'
import { Toaster } from './components/Toaster'
import { gcFiles } from './lib/noten'
import { isUnlocked, setUnlocked } from './lib/lock'

// Sprachbereich und Zugangscode erst bei Bedarf laden
const loadLang = () => import('./LangArea')
const LangArea = lazy(loadLang)
const Gate = lazy(() => import('./components/Gate').then((m) => ({ default: m.Gate })))

const THEME_COLORS = { de: '#06122B', fusha: '#061A10', fr: '#031B2E', darija: '#1A0507', noten: '#0F1522' }

function Shell({ unlocked }: { unlocked: boolean }) {
  const route = useRoute()
  const isNoten = route.area === 'noten'
  // Gesperrt: nichts vom Sprachbereich verraten – weder Inhalt noch Farbe noch Titel
  const hidden = !isNoten && !unlocked
  const theme = isNoten || hidden ? 'noten' : (route.lang ?? 'de')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
    if (hidden) {
      document.title = 'Parlix'
      return
    }
    const l = isNoten ? 'Schule' : route.lang ? LANGUAGES[route.lang].name : null
    const m = isNoten ? NOTEN_DOCK.find((d) => d.view === route.view)?.label : route.module ? MODULES.find((x) => x.id === route.module)?.name : null
    document.title = ['Parlix', l, m].filter(Boolean).join(' · ')
  }, [theme, route.lang, route.module, isNoten, route.view, hidden])

  if (isNoten) {
    const active = route.view === 'fach' ? undefined : route.view
    return (
      <>
        <Header />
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

  // Hinter der Code-Sperre bleibt die Fläche leer – auch beim Zurück zur Schule blitzt nichts auf
  if (hidden) return <div className="area-loading" aria-hidden="true" />
  return <LangArea route={route} />
}

/** Nach so langer Zeit im Hintergrund (z. B. App gewechselt) werden die Sprachen wieder gesperrt */
const RELOCK_AFTER_MS = 60_000
const INTRO_KEY = 'parlix:intro-shown'

// Parlix startet immer im Schulbereich. Die Sprachen sind versteckt und brauchen den Code.
{
  const h = window.location.hash
  // Beim Öffnen immer auf die Übersicht (auch wenn zuletzt ein anderer Tab offen war)
  // (ausgenommen geteilte Stundenplan-Links, die sollen ankommen)
  if (h === '' || h === '#' || h === '#/' || (h.startsWith('#/noten/') && !h.includes('/stundenplan/i.'))) history.replaceState(null, '', '#/noten')
}

export default function App() {
  const route = useRoute()
  // Freischaltung gilt nur im Arbeitsspeicher (nach Neuladen ist wieder der Code nötig)
  const [unlocked, setUnlockedState] = useState(isUnlocked())
  const [booted, setBooted] = useState(false)
  const needGate = route.area === 'lang' && !unlocked
  // Auftakt im Schulbereich: beim Öffnen und nach der Rückkehr in die App
  // Der Auftakt läuft nur einmal beim Starten der App – nicht nach dem Zurückkehren
  // aus dem Hintergrund. Auch wenn iOS die Seite neu lädt, kommt er in derselben
  // Sitzung (2 Std.) nicht noch einmal.
  const [intro, setIntro] = useState<number | null>(() => {
    if (route.area !== 'noten' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return null
    try {
      const last = Number(sessionStorage.getItem(INTRO_KEY) || 0)
      if (Date.now() - last < 2 * 60 * 60_000) return null
      sessionStorage.setItem(INTRO_KEY, String(Date.now()))
    } catch {
      /* kein Speicher – dann eben zeigen */
    }
    return 1
  })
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

  // Beim Start in Ruhe verwaiste Fotos/Dateien aufräumen
  useEffect(() => {
    const id = window.setTimeout(() => void gcFiles(), 8000)
    return () => window.clearTimeout(id)
  }, [])

  // Während der Code eingegeben wird, den Sprachbereich schon vorladen
  useEffect(() => {
    if (route.area === 'lang') void loadLang()
  }, [route.area])

  return (
    <>
      <Suspense fallback={<div className="area-loading" />}>
        <Shell unlocked={unlocked} />
      </Suspense>
      <Morph />
      <Toaster />
      {intro != null && route.area === 'noten' && <SchoolIntro key={intro} runKey={intro} onDone={() => setIntro(null)} />}
      {needGate && (
        <Suspense fallback={<div className="area-loading" />}>
        <Gate
          locked
          quick={booted}
          onReveal={() => undefined}
          onDone={() => setUnlockedState(true)}
          onCancel={() => {
            window.location.hash = '#/noten'
          }}
        />
        </Suspense>
      )}
    </>
  )
}
