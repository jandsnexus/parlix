import { useEffect, useRef, useState } from 'react'
import { Sphere } from './Sphere'
import { WORLD_GLYPHS, WORLD_WORDS, fontFor, isRtl } from '../lib/scripts'

/* Eingang in die Sprachen:
 * Der Bildschirm wird lila, Zeichen aus vielen Schriften strömen heraus,
 * eine winzige Kugel aus Weltschriften dehnt sich groß aus, wird wieder blau
 * und gleitet ins Logo.
 * Alles wird schon während der Code-Eingabe vorbereitet, damit der
 * Eingang selbst flüssig läuft. */

const PURPLE = { accent: '#c084fc', node: '#f5ecff' }
const BLUE = { accent: '#7dd3fc', node: '#e0f7ff' }

/** wie groß die Kugel am Ende wird */
const GROW = 1.3
const T_BG = 650
const T_GROW = 1700
const T_SHIFT = 2100
const T_SHIFT_DUR = 700
const T_FLY = 2900
const T_FLY_DUR = 950

const EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)'
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)'

type Stage = 'idle' | 'grow' | 'shift' | 'fly'

export function Portal({ active, onFlight, onLanded }: { active: boolean; onFlight: () => void; onLanded: () => void }) {
  const fly = useRef<HTMLDivElement>(null)
  const grow = useRef<HTMLDivElement>(null)
  const purple = useRef<HTMLDivElement>(null)
  const blue = useRef<HTMLDivElement>(null)
  const bg = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<Stage>('idle')
  const [blueOn, setBlueOn] = useState(false)
  const [purpleOn, setPurpleOn] = useState(true)
  // Kugeln erst kurz nach dem Erscheinen der Code-Eingabe anlegen
  const [built, setBuilt] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setBuilt(true), 900)
    return () => window.clearTimeout(t)
  }, [])
  const cb = useRef({ onFlight, onLanded })
  useEffect(() => {
    cb.current = { onFlight, onLanded }
  }, [onFlight, onLanded])

  useEffect(() => {
    if (!active) return
    const f = fly.current
    const g = grow.current
    const p = purple.current
    const b = blue.current
    const back = bg.current
    if (!f || !g || !p || !b || !back) return
    const timers: number[] = []
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
    at(0, () => setStage('grow'))

    // 1) lila Licht, winzige Kugel dehnt sich aus
    g.style.transition = 'none'
    g.style.transform = 'scale(0.1)'
    g.style.opacity = '0'
    void g.offsetWidth
    requestAnimationFrame(() => {
      back.style.transition = `opacity ${T_BG}ms ease`
      back.style.opacity = '1'
      g.style.transition = `transform ${T_GROW}ms ${EXPO}, opacity 450ms ease`
      g.style.transform = `scale(${GROW})`
      g.style.opacity = '1'
    })

    // 2) zurück zu Blau
    at(T_SHIFT - 380, () => setBlueOn(true))
    at(T_SHIFT, () => {
      setStage('shift')
      p.style.transition = `opacity ${T_SHIFT_DUR}ms ease-in-out`
      b.style.transition = `opacity ${T_SHIFT_DUR}ms ease-in-out`
      p.style.opacity = '0'
      b.style.opacity = '1'
      back.style.transition = `opacity ${T_SHIFT_DUR + 200}ms ease-in-out`
      back.style.opacity = '0'
    })
    at(T_SHIFT + T_SHIFT_DUR + 40, () => setPurpleOn(false))

    // 3) ins Logo gleiten
    at(T_FLY, () => {
      setStage('fly')
      cb.current.onFlight()
      const target = document.querySelector('.brand .brand-orb')
      const box = f.getBoundingClientRect()
      const tb = target?.getBoundingClientRect()
      if (tb && tb.width) {
        const sc = (tb.width * 0.44) / (box.width * 0.34 * GROW)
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
      f.style.transition = 'opacity 260ms ease'
      f.style.opacity = '0'
      cb.current.onLanded()
    })

    return () => timers.forEach(clearTimeout)
  }, [active])

  return (
    <div className={`portal portal-${stage} ${active ? 'on' : ''}`} aria-hidden="true">
      <div ref={bg} className="portal-bg" />
      {active && (
        <>
          <span className="portal-ring r1" />
          <span className="portal-ring r2" />
          <span className="portal-ring r3" />
        </>
      )}
      <GlyphBurst active={active} />
      <div ref={fly} className="portal-fly">
        <div ref={grow} className="portal-grow">
          <div ref={purple} className={`portal-sphere ${purpleOn ? '' : 'off'}`}>
            {(built || active) && <Sphere detail="world" colors={PURPLE} rings energy={stage === 'grow' ? 2 : 1.2} spin={1.6} label="" />}
          </div>
          <div ref={blue} className={`portal-sphere blue ${blueOn ? '' : 'off'}`}>
            {(built || active) && <Sphere detail="world" colors={BLUE} rings={stage !== 'fly'} energy={1.2} spin={stage === 'fly' ? 0.8 : 1.6} label="" />}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------- Zeichenstrom ---------- */

interface Particle {
  g: string
  a: number
  w: number
  r0: number
  v: number
  s: number
  delay: number
  life: number
  rot: number
  hue: number
}

const TINTS = [
  { fill: '#f5ecff', glow: 'rgba(192, 132, 252, 0.95)' },
  { fill: '#ffffff', glow: 'rgba(216, 180, 254, 0.9)' },
  { fill: '#e0d4ff', glow: 'rgba(129, 140, 248, 0.9)' },
]

function GlyphBurst({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const prep = useRef<{ parts: Particle[]; sprites: Map<string, HTMLCanvasElement> } | null>(null)

  // Zeichen vorbereiten, solange noch getippt wird
  useEffect(() => {
    let cancelled = false
    const small = window.innerWidth < 600
    const N = small ? 130 : 240
    const W = window.innerWidth
    const H = window.innerHeight
    const reach = Math.hypot(W, H) * 0.62
    const parts: Particle[] = Array.from({ length: N }, () => {
      const word = Math.random() < 0.14
      return {
        g: word ? WORLD_WORDS[Math.floor(Math.random() * WORLD_WORDS.length)] : WORLD_GLYPHS[Math.floor(Math.random() * WORLD_GLYPHS.length)],
        a: Math.random() * Math.PI * 2,
        w: (Math.random() - 0.5) * 0.9,
        r0: 10 + Math.random() * 40,
        v: reach * (0.45 + Math.random() * 0.75),
        s: (small ? 11 : 13) + Math.random() * (word ? 10 : 22),
        delay: Math.random() * 1.1,
        life: 1.3 + Math.random() * 1.1,
        rot: (Math.random() - 0.5) * 0.6,
        hue: Math.floor(Math.random() * 3),
      }
    })
    const sprites = new Map<string, HTMLCanvasElement>()
    const make = (g: string, hue: number) => {
      const key = hue + g
      if (sprites.has(key)) return
      const px = 44
      const m = document.createElement('canvas').getContext('2d')!
      m.font = fontFor(g, px, 500)
      const tw = Math.ceil(m.measureText(g).width)
      const c = document.createElement('canvas')
      c.width = tw + 36
      c.height = px * 2
      const x = c.getContext('2d')!
      x.font = fontFor(g, px, 500)
      x.textAlign = 'center'
      x.textBaseline = 'middle'
      x.direction = isRtl(g) ? 'rtl' : 'ltr'
      x.shadowColor = TINTS[hue].glow
      x.shadowBlur = 12
      x.fillStyle = TINTS[hue].fill
      x.fillText(g, c.width / 2, c.height / 2 + 2)
      x.shadowBlur = 0
      x.fillText(g, c.width / 2, c.height / 2 + 2)
      sprites.set(key, c)
    }
    // in kleinen Häppchen, damit die Eingabe flüssig bleibt
    let i = 0
    let t = 0
    const step = () => {
      if (cancelled) return
      const end = Math.min(parts.length, i + 24)
      for (; i < end; i++) make(parts[i].g, parts[i].hue)
      if (i < parts.length) t = window.setTimeout(step, 16)
      else prep.current = { parts, sprites }
    }
    t = window.setTimeout(step, 700)
    return () => {
      cancelled = true
      window.clearTimeout(t)
    }
  }, [])

  useEffect(() => {
    if (!active) return
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    const ready = prep.current
    if (!canvas || !ctx || !ready) return
    const { parts, sprites } = ready
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = window.innerWidth
    const H = window.innerHeight
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    const cx = W / 2
    const cy = H / 2
    const t0 = performance.now()
    let raf = 0
    const frame = (now: number) => {
      const t = (now - t0) / 1000
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.globalCompositeOperation = 'lighter'
      let alive = 0
      for (const p of parts) {
        const k = (t - p.delay) / p.life
        if (k < 0) {
          alive++
          continue
        }
        if (k > 1) continue
        alive++
        const c = sprites.get(p.hue + p.g)
        if (!c) continue
        const e = 1 - Math.pow(1 - k, 2.4)
        const r = p.r0 + p.v * e
        const ang = p.a + p.w * e
        const alpha = Math.min(1, k / 0.12) * (k > 0.55 ? 1 - (k - 0.55) / 0.45 : 1)
        const sc = (p.s / 44) * (0.55 + e * 0.9)
        const w = c.width * sc
        const h = c.height * sc
        const cos = Math.cos(p.rot * e)
        const sin = Math.sin(p.rot * e)
        ctx.globalAlpha = alpha * 0.95
        ctx.setTransform(dpr * cos, dpr * sin, -dpr * sin, dpr * cos, dpr * (cx + Math.cos(ang) * r), dpr * (cy + Math.sin(ang) * r))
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
  }, [active])

  return <canvas ref={ref} className="portal-burst" />
}
