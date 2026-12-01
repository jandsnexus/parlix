import { useEffect, useRef, useState } from 'react'
import { Sphere } from './Sphere'
import { firstName, useNoten } from '../lib/noten'
import type { IntroGL } from '../lib/introGL'

/* Auftakt im Schulbereich (beim Öffnen und nach der Rückkehr in die App):
 * Begrüßung mit Namen, tausende Lichtpunkte formen die Kugel (Three.js),
 * eine Lichtwelle läuft darüber, die Ringe öffnen sich, die Kugel gleitet an
 * ihren Platz – und die Übersicht fährt Stück für Stück hoch. */

// Three.js wird schon beim Start geladen (eigene Datei, nur für den Auftakt)
const glModule = import('../lib/introGL').catch(() => null)

const T_SHOW = 2150 // Kugel aus Lichtpunkten → echte Kugel
const T_OPEN = 2300 // Ringe öffnen sich
const T_FLY = 2750 // zur Übersicht gleiten
const FLY_MS = 900
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)'
const EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)'

type Stage = 'form' | 'open' | 'fly' | 'done'

export function greetingFor(d = new Date()) {
  const h = d.getHours()
  if (h < 5) return 'Gute Nacht'
  if (h < 11) return 'Guten Morgen'
  if (h < 17) return 'Guten Tag'
  if (h < 22) return 'Guten Abend'
  return 'Gute Nacht'
}

export function SchoolIntro({ runKey, onDone }: { runKey: number; onDone: () => void }) {
  const st = useNoten()
  const name = firstName(st.school)
  const fly = useRef<HTMLDivElement>(null)
  const grow = useRef<HTMLDivElement>(null)
  const glCanvas = useRef<HTMLCanvasElement>(null)
  const [stage, setStage] = useState<Stage>('form')
  const [glOn, setGlOn] = useState<boolean | null>(null)
  const cb = useRef(onDone)
  useEffect(() => {
    cb.current = onDone
  }, [onDone])
  const [hello] = useState(() => greetingFor())
  const [date] = useState(() => new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }))

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('intro-hold', 'intro-active')
    root.classList.remove('intro-reveal')
    const timers: number[] = []
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
    let gl: IntroGL | null = null
    let cancelled = false

    // Three.js-Kugel starten (falls verfügbar), sonst schwebt die normale Kugel
    const timeout = new Promise<null>((r) => window.setTimeout(() => r(null), 450))
    Promise.race([glModule, timeout]).then((mod) => {
      if (cancelled) return
      const canvas = glCanvas.current
      const box = fly.current?.getBoundingClientRect()
      if (mod && canvas && box) {
        gl = mod.startIntroGL(canvas, { small: window.innerWidth < 600 })
        if (gl) gl.setRadiusPx(box.width * 0.34)
      }
      setGlOn(Boolean(gl))
    })

    at(T_SHOW, () => {
      // Lichtpunkte gehen in die echte Kugel über
      gl?.fadeOut(520)
      setGlOn(false)
    })
    at(T_OPEN, () => {
      setStage('open')
      const g = grow.current
      if (g) {
        g.style.transition = `transform 650ms ${EXPO}`
        g.style.transform = 'scale(1.14)'
      }
    })
    at(T_FLY, () => {
      setStage('fly')
      const f = fly.current
      if (!f) return
      const hero = document.querySelector('.nf-hero-orb') as HTMLElement | null
      const hr = hero?.getBoundingClientRect()
      const useHero = hr && hr.width > 0 && hr.bottom > 0 && hr.top < window.innerHeight
      const target = useHero ? hero! : (document.querySelector('.brand .brand-orb') as HTMLElement | null)
      const box = f.getBoundingClientRect()
      const tb = target?.getBoundingClientRect()
      // Übersicht fährt Stück für Stück hoch, während die Kugel gleitet
      window.setTimeout(() => {
        root.classList.remove('intro-hold')
        root.classList.add('intro-reveal')
      }, FLY_MS * 0.3)
      if (!tb || !tb.width) {
        f.style.transition = `opacity ${FLY_MS}ms ease`
        f.style.opacity = '0'
        return
      }
      const vis = useHero ? 0.34 : 0.44
      const sc = (tb.width * vis) / (box.width * 0.34 * 1.14)
      const dx = tb.left + tb.width / 2 - (box.left + box.width / 2)
      const dy = tb.top + tb.height / 2 - (box.top + box.height / 2)
      f.style.transition = `transform ${FLY_MS}ms ${EASE}`
      f.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sc})`
    })
    at(T_FLY + FLY_MS, () => {
      root.classList.remove('intro-active')
      setStage('done')
      window.setTimeout(() => cb.current(), 260)
    })
    at(T_FLY + FLY_MS + 1500, () => root.classList.remove('intro-reveal'))

    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
      gl?.dispose()
      root.classList.remove('intro-hold', 'intro-active')
      window.setTimeout(() => root.classList.remove('intro-reveal'), 1500)
    }
  }, [runKey])

  return (
    <div className={`s-intro si-${stage} ${glOn ? 'gl-on' : ''} ${glOn === false ? 'gl-off' : ''}`} aria-hidden="true">
      <div className="s-intro-bg" />
      <div className="s-intro-grid" />
      <div className="s-intro-scan" />
      <header className="si-greet">
        <span className="si-hello">{hello}</span>
        {name && (
          <span className="si-name">
            {[...name].map((ch, i) => (
              <i key={i} style={{ animationDelay: `${420 + i * 55}ms` }}>
                {ch}
              </i>
            ))}
          </span>
        )}
        <span className="si-date">{date}</span>
      </header>
      <svg className="si-hud" viewBox="-100 -100 200 200">
        <circle r="78" className="h1" />
        <circle r="86" className="h2" />
        <circle r="94" className="h3" />
      </svg>
      <canvas ref={glCanvas} className="s-intro-gl" />
      {(stage === 'open' || stage === 'fly') && (
        <>
          <span className="s-intro-ring r1" />
          <span className="s-intro-ring r2" />
          <span className="s-intro-glow" />
        </>
      )}
      <div ref={fly} className="s-intro-fly">
        <div ref={grow} className="s-intro-grow">
          <div className="s-intro-float">
            <Sphere detail="grades" energy={stage === 'open' ? 1.6 : 1.1} label="" />
          </div>
        </div>
      </div>
    </div>
  )
}
