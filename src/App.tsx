import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { Icon } from './components/Icon'
import { nhref, useRoute } from './lib/router'
import Noten, { NOTEN_DOCK } from './pages/noten/Noten'
import { SchoolIntro } from './components/SchoolIntro'
import { Toaster } from './components/Toaster'
import { gcFiles } from './lib/noten'

const INTRO_KEY = 'parlix:intro-shown'

// Beim Öffnen immer auf die Übersicht (auch wenn zuletzt ein anderer Tab offen war),
// ausgenommen geteilte Stundenplan-Links, die sollen ankommen
document.documentElement.dataset.theme = 'noten'
if (!window.location.hash.includes('/stundenplan/i.')) history.replaceState(null, '', '#/noten')

export default function App() {
  const route = useRoute()
  // Der Auftakt läuft nur einmal beim Starten der App – nicht nach dem Zurückkehren
  // aus dem Hintergrund. Auch wenn iOS die Seite neu lädt, kommt er in derselben
  // Sitzung (2 Std.) nicht noch einmal.
  const [intro, setIntro] = useState<number | null>(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return null
    try {
      const last = Number(sessionStorage.getItem(INTRO_KEY) || 0)
      if (Date.now() - last < 2 * 60 * 60_000) return null
      sessionStorage.setItem(INTRO_KEY, String(Date.now()))
    } catch {
      /* kein Speicher – dann eben zeigen */
    }
    return 1
  })
  // Beim Start in Ruhe verwaiste Fotos/Dateien aufräumen
  useEffect(() => {
    const id = window.setTimeout(() => void gcFiles(), 8000)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    const m = NOTEN_DOCK.find((d) => d.view === route.view)?.label
    document.title = ['Parlix', m].filter(Boolean).join(' · ')
  }, [route.view])

  // Fachseiten gehören zur Übersicht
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
      <Toaster />
      {intro != null && <SchoolIntro key={intro} runKey={intro} onDone={() => setIntro(null)} />}
    </>
  )
}
