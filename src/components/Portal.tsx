import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Sphere } from './Sphere'
import { WORLD_GLYPHS, WORLD_WORDS, fontFor, isRtl } from '../lib/scripts'

/* Eingang in die Sprachen – eine einzige, durchgehende Bewegung:
 *  1. Die Kugel der Code-Eingabe zieht sich zu einem Lichtpunkt zusammen,
 *     der Bildschirm färbt sich lila.
 *  2. Aus dem Punkt löst sich eine Lichtwelle, Zeichen aus vielen Schriften
 *     strömen heraus und eine winzige Kugel aus Weltschriften dehnt sich aus.
 *  3. Die Kugel wird wieder blau, das Lila verblasst.
 *  4. Die Kugel gleitet ins Logo.
 * Kugel und Zeichen werden schon während der Code-Eingabe vorbereitet. */

const BLUE = { accent: '#7dd3fc', node: '#e0f7ff' }
/** Lila entsteht per Farbfilter aus derselben Kugel – kein zweites Canvas nötig */
const PURPLE_FILTER = 'hue-rotate(56deg) saturate(1.35) brightness(1.05)'

const T_RELEASE = 760
const T_GROW_DUR = 1500
const T_SHIFT = 1950
const T_SHIFT_DUR = 900
const T_FLY = 2750
const T_FLY_DUR = 950
const START_SCALE = 0.04

const EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)'
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)'

type Stage = 'idle' | 'gather' | 'bloom' | 'shift' | 'fly'

export function Portal({ active, onFlight, onLanded }: { active: boolean; onFlight: () => void; onLanded: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const fly = useRef<HTMLDivElement>(null)
  const grow = useRef<HTMLDivElement>(null)
  const bg = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<Stage>('idle')
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null)
  const cb = useRef({ onFlight, onLanded })
  useEffect(() => {
    cb.current = { onFlight, onLanded }
  }, [onFlight, onLanded])

  useEffect(() => {
    if (!active) return
    const host = root.current
    const f = fly.current
    const g = grow.current
    const back = bg.current
    if (!host || !f || !g || !back) return
    const timers: number[] = []
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))

    // Mittelpunkt der Kugel aus der Code-Eingabe – dort entsteht der Lichtpunkt
    const hb = host.getBoundingClientRect()
    const orb = document.querySelector('.gate-orb')?.getBoundingClientRect()
    const ox = orb && orb.width ? orb.left + orb.width / 2 - hb.left : hb.width / 2
    const oy = orb && orb.width ? orb.top + orb.height / 2 - hb.top : hb.height / 2
    const dx0 = ox - hb.width / 2
    const dy0 = oy - hb.height / 2
    setOrigin({ x: ox, y: oy })
    setStage('gather')

    // Ausgangslage: winzig, lila, am Lichtpunkt
    f.style.transition = 'none'
    f.style.transform = `translate3d(${dx0}px, ${dy0}px, 0)`
    g.style.transition = 'none'
    g.style.transform = `scale(${START_SCALE})`
    g.style.opacity = '0'
    g.style.filter = PURPLE_FILTER
    void g.offsetWidth

    // 1) Lila zieht auf
    requestAnimationFrame(() => {
      back.style.transition = 'opacity 900ms cubic-bezier(0.33, 0, 0.2, 1)'
      back.style.opacity = '1'
    })

    // 2) Lichtwelle, Zeichenstrom, die Kugel dehnt sich aus und rückt in die Mitte
    at(T_RELEASE, () => {
      setStage('bloom')
      g.style.transition = `transform ${T_GROW_DUR}ms ${EXPO}, opacity 260ms ease`
      g.style.transform = 'scale(1)'
      g.style.opacity = '1'
      f.style.transition = `transform ${T_GROW_DUR + 200}ms ${EXPO}`
      f.style.transform = 'translate3d(0, 0, 0)'
    })

    // 3) wieder blau
    at(T_SHIFT, () => {
      setStage('shift')
      g.style.transition = `filter ${T_SHIFT_DUR}ms ease-in-out`
      g.style.filter = 'hue-rotate(0deg) saturate(1) brightness(1)'
      back.style.transition = `opacity ${T_SHIFT_DUR + 150}ms ease-in-out`
      back.style.opacity = '0'
    })

    // 4) ins Logo gleiten
    at(T_FLY, () => {
      setStage('fly')
      cb.current.onFlight()
      const target = document.querySelector('.brand .brand-orb')
      const box = f.getBoundingClientRect()
      const tb = target?.getBoundingClientRect()
      if (tb && tb.width) {
        // sichtbare Kugel: 0.34 × Box als Radius, Logo: 0.44 × Breite
        const sc = (tb.width * 0.44) / (box.width * 0.34)
        const dx = tb.left + tb.width / 2 - (box.left + box.width / 2)
        const dy = tb.top + tb.height / 2 - (box.top + box.height / 2)
        f.style.transition = `transform ${T_FLY_DUR}ms ${EASE}`
        f.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sc})`
      } else {
        f.style.transition = `transform ${T_FLY_DUR}ms ${EASE}, opacity ${T_FLY_DUR}ms ease`
        f.style.transform = 'scale(0.4)'
        f.style.opacity = '0'
      }
    })
    at(T_FLY + T_FLY_DUR, () => {
      f.style.transition = 'opacity 240ms ease'
      f.style.opacity = '0'
      cb.current.onLanded()
    })

    return () => timers.forEach(clearTimeout)
  }, [active])

  const o = origin ? { left: origin.x, top: origin.y } : undefined
  const bloom = stage === 'bloom' || stage === 'shift' || stage === 'fly'

  return (
    <div ref={root} className={`portal ps-${stage} ${active ? 'on' : ''}`} aria-hidden="true">
      <div ref={bg} className="portal-bg" style={o ? ({ ['--ox' as string]: `${o.left}px`, ['--oy' as string]: `${o.top}px` } as CSSProperties) : undefined} />
      {bloom && o && (
        <>
          <span className="portal-core" style={o} />
          <span className="portal-ring r1" style={o} />
          <span className="portal-ring r2" style={o} />
        </>
      )}
      <GlyphBurst active={bloom} origin={origin} />
      <div ref={fly} className="portal-fly">
        <div ref={grow} className="portal-grow">
          <Sphere detail="world" colors={BLUE} rings={stage !== 'fly'} energy={1.4} spin={stage === 'fly' ? 0.8 : 1.4} label="" />
        </div>
      </div>
    </div>
  )
}

/* ---------- Zeichenstrom ---------- */

interface Particle {
  g: string
  a: number
  r0: number
  v: number
  s: number
  delay: number
  life: number
  drift: number
}

const SPRITE_PX = 44

function GlyphBurst({ active, origin }: { active: boolean; origin: { x: number; y: number } | null }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const prep = useRef<{ parts: Particle[]; sprites: Map<string, HTMLCanvasElement> } | null>(null)

  // Zeichen vorbereiten, solange noch getippt wird
  useEffect(() => {
    let cancelled = false
    const small = window.innerWidth < 600
    const N = small ? 70 : 120
    const reach = Math.hypot(window.innerWidth, window.innerHeight) * 0.6
    const parts: Particle[] = Array.from({ length: N }, (_, i) => {
      const word = Math.random() < 0.16
      // gleichmäßig um den Kreis verteilt, leicht zufällig
      const a = ((i + Math.random() * 0.8) / N) * Math.PI * 2
      return {
        g: word ? WORLD_WORDS[Math.floor(Math.random() * WORLD_WORDS.length)] : WORLD_GLYPHS[Math.floor(Math.random() * WORLD_GLYPHS.length)],
        a,
        r0: 6 + Math.random() * 18,
        v: reach * (0.5 + Math.random() * 0.6),
        s: (small ? 12 : 14) + Math.random() * (word ? 8 : 18),
        delay: Math.random() * 0.35,
        life: 1.5 + Math.random() * 0.7,
        drift: (Math.random() - 0.5) * 0.35,
      }
    })
    const sprites = new Map<string, HTMLCanvasElement>()
    const make = (g: string) => {
      if (sprites.has(g)) return
      const m = document.createElement('canvas').getContext('2d')!
      m.font = fontFor(g, SPRITE_PX, 400)
      const tw = Math.ceil(m.measureText(g).width)
      const c = document.createElement('canvas')
      c.width = tw + 32
      c.height = SPRITE_PX * 2
      const x = c.getContext('2d')!
      x.font = fontFor(g, SPRITE_PX, 400)
      x.textAlign = 'center'
      x.textBaseline = 'middle'
      x.direction = isRtl(g) ? 'rtl' : 'ltr'
      x.shadowColor = 'rgba(196, 160, 255, 0.85)'
      x.shadowBlur = 10
      x.fillStyle = '#f3ecff'
      x.fillText(g, c.width / 2, c.height / 2 + 2)
      sprites.set(g, c)
    }
    // in kleinen Häppchen, damit die Eingabe flüssig bleibt
    let i = 0
    let t = 0
    const step = () => {
      if (cancelled) return
      const end = Math.min(parts.length, i + 20)
      for (; i < end; i++) make(parts[i].g)
      if (i < parts.length) t = window.setTimeout(step, 16)
      else prep.current = { parts, sprites }
    }
    const start = () => (t = window.setTimeout(step, 400))
    if (document.fonts?.ready) document.fonts.ready.then(() => !cancelled && start())
    else start()
    return () => {
      cancelled = true
      window.clearTimeout(t)
    }
  }, [])

  useEffect(() => {
    if (!active || !origin) return
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    const ready = prep.current
    if (!canvas || !ctx || !ready) return
    const { parts, sprites } = ready
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = canvas.offsetWidth
    const H = canvas.offsetHeight
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    const { x: cx, y: cy } = origin
    const t0 = performance.now()
    let raf = 0
    const frame = (now: number) => {
      const t = (now - t0) / 1000
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      let alive = 0
      for (const p of parts) {
        const k = (t - p.delay) / p.life
        if (k < 0) {
          alive++
          continue
        }
        if (k > 1) continue
        alive++
        const c = sprites.get(p.g)
        if (!c) continue
        // sanftes Ausrollen, ruhiges Ein- und Ausblenden
        const e = 1 - Math.pow(1 - k, 3)
        const r = p.r0 + p.v * e
        const ang = p.a + p.drift * e
        const alpha = Math.min(1, k / 0.15) * Math.pow(1 - k, 1.4)
        const sc = (p.s / SPRITE_PX) * (0.5 + e * 0.8)
        const w = c.width * sc
        const h = c.height * sc
        ctx.globalAlpha = alpha * 0.9
        ctx.setTransform(dpr, 0, 0, dpr, dpr * (cx + Math.cos(ang) * r), dpr * (cy + Math.sin(ang) * r))
        ctx.drawImage(c, -w / 2, -h / 2, w, h)
      }
      if (alive) raf = requestAnimationFrame(frame)
      else {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [active, origin])

  return <canvas ref={ref} className="portal-burst" />
}
