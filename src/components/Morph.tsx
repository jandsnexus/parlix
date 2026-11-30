import { useEffect, useRef, useState } from 'react'
import { Sphere } from './Sphere'

/* Übergang zwischen Sprachen und Schule:
 * Die angetippte Kugel gleitet in die Mitte, wechselt ihre Farbe und ihre Zeichen
 * (Buchstaben ↔ Noten) und landet dann in der Kugel der neuen Seite. */

export interface MorphRequest {
  /** Mittelpunkt und sichtbarer Radius der angetippten Kugel */
  x: number
  y: number
  r: number
  to: 'lang' | 'noten'
  href: string
}

export function startMorph(req: MorphRequest) {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduce) {
    window.location.hash = req.href
    return
  }
  window.dispatchEvent(new CustomEvent<MorphRequest>('parlix:morph', { detail: req }))
}

const LOOK = {
  lang: { accent: '#7dd3fc', node: '#e0f7ff', bg: '#06122b', glow: 'rgba(56, 189, 248, 0.16)' },
  noten: { accent: '#d8c4a0', node: '#f4eee3', bg: '#0f1522', glow: 'rgba(216, 196, 160, 0.12)' },
}

const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)'
const T_IN = 640
const T_MORPH = 760
const T_OUT = 760

type Phase = 'in' | 'morph' | 'out'

export function Morph() {
  const [req, setReq] = useState<MorphRequest | null>(null)
  const [phase, setPhase] = useState<Phase>('in')
  const [from, setFrom] = useState(LOOK.lang)
  const orb = useRef<HTMLDivElement>(null)
  const bgFrom = useRef<HTMLDivElement>(null)
  const bgTo = useRef<HTMLDivElement>(null)
  const sphereA = useRef<HTMLDivElement>(null)
  const sphereB = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  useEffect(() => {
    const on = (e: Event) => {
      const r = (e as CustomEvent<MorphRequest>).detail
      const cs = getComputedStyle(document.documentElement)
      const read = (v: string, f: string) => cs.getPropertyValue(v).trim() || f
      const base = r.to === 'noten' ? LOOK.lang : LOOK.noten
      setFrom({ accent: read('--accent', base.accent), node: read('--node', base.node), bg: read('--bg', base.bg), glow: base.glow })
      setPhase('in')
      setReq(r)
    }
    window.addEventListener('parlix:morph', on)
    return () => window.removeEventListener('parlix:morph', on)
  }, [])

  useEffect(() => {
    if (!req) return
    const el = orb.current
    const bf = bgFrom.current
    const bt = bgTo.current
    const sa = sphereA.current
    const sb = sphereB.current
    if (!el || !bf || !bt || !sa || !sb) return
    const root = document.documentElement
    root.classList.add('morphing')
    const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms))

    const box = el.getBoundingClientRect()
    const visual = box.width * 0.34
    const place = (x: number, y: number, r: number) => `translate3d(${x - (box.left + box.width / 2)}px, ${y - (box.top + box.height / 2)}px, 0) scale(${Math.max(0.02, r / visual)})`

    // Startposition: genau über der angetippten Kugel
    el.style.transition = 'none'
    el.style.transform = place(req.x, req.y, req.r)
    void el.offsetWidth

    // 1) in die Mitte gleiten, Hintergrund legt sich ruhig darüber
    requestAnimationFrame(() => {
      el.style.transition = `transform ${T_IN}ms ${EASE}`
      el.style.transform = 'none'
      bf.style.transition = `opacity ${T_IN * 0.8}ms ease`
      bf.style.opacity = '1'
    })

    // 2) Farbwechsel: Buchstaben-Kugel wird zur Noten-Kugel (oder umgekehrt)
    later(T_IN, () => {
      setPhase('morph')
      sb.style.transition = `opacity ${T_MORPH}ms ease-in-out`
      sb.style.opacity = '1'
      sa.style.transition = `opacity ${T_MORPH}ms ease-in-out`
      sa.style.opacity = '0'
      bt.style.transition = `opacity ${T_MORPH}ms ease-in-out`
      bt.style.opacity = '1'
    })
    // neue Seite unter dem Vorhang öffnen
    later(T_IN + T_MORPH * 0.5, () => {
      window.location.hash = req.href
    })

    // 3) in die Kugel der neuen Seite gleiten
    later(T_IN + T_MORPH + 60, () => {
      setPhase('out')
      const target = document.querySelector(req.to === 'noten' ? '.nf-hero-orb' : '.home-orb') ?? document.querySelector('.brand .brand-orb')
      const tb = target?.getBoundingClientRect()
      const small = target?.classList.contains('brand-orb')
      const ok = tb && tb.width > 0 && tb.bottom > 0 && tb.top < window.innerHeight
      el.style.transition = `transform ${T_OUT}ms ${EASE}, opacity ${T_OUT}ms ease`
      if (ok) el.style.transform = place(tb.left + tb.width / 2, tb.top + tb.height / 2, tb.width * (small ? 0.44 : 0.34))
      else {
        el.style.transform = 'scale(0.6)'
        el.style.opacity = '0'
      }
      bf.style.opacity = '0'
      bt.style.transition = `opacity ${T_OUT * 0.85}ms ease ${T_OUT * 0.15}ms`
      bt.style.opacity = '0'
    })

    // 4) Übergabe an die echte Kugel
    later(T_IN + T_MORPH + 60 + T_OUT, () => {
      root.classList.remove('morphing')
      el.style.transition = 'opacity 280ms ease'
      el.style.opacity = '0'
    })
    later(T_IN + T_MORPH + 60 + T_OUT + 320, () => {
      setReq(null)
    })

    const list = timers.current
    return () => {
      list.forEach(clearTimeout)
      timers.current = []
      root.classList.remove('morphing')
    }
  }, [req])

  if (!req) return null
  const to = LOOK[req.to]
  const fromDetail = req.to === 'noten' ? 'letters' : 'grades'
  const toDetail = req.to === 'noten' ? 'grades' : 'letters'

  return (
    <div className="morph" aria-hidden="true">
      <div ref={bgFrom} className="morph-bg" style={{ background: `radial-gradient(70vmax 60vmax at 50% 46%, ${from.glow}, transparent 70%), ${from.bg}` }} />
      <div ref={bgTo} className="morph-bg" style={{ background: `radial-gradient(70vmax 60vmax at 50% 46%, ${to.glow}, transparent 70%), ${to.bg}` }} />
      <div ref={orb} className="morph-orb">
        <div ref={sphereA} className="morph-sphere">
          <Sphere detail={fromDetail} colors={{ accent: from.accent, node: from.node }} rings={phase !== 'out'} energy={phase === 'morph' ? 1.35 : 1} spin={phase === 'out' ? 0.8 : 1.2} label="" />
        </div>
        <div ref={sphereB} className="morph-sphere b">
          <Sphere detail={toDetail} colors={{ accent: to.accent, node: to.node }} rings={phase !== 'out'} energy={phase === 'morph' ? 1.35 : 1} spin={phase === 'out' ? 0.8 : 1.2} label="" />
        </div>
      </div>
    </div>
  )
}
