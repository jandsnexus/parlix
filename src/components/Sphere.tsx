import { useEffect, useMemo, useRef } from 'react'
import type { Detail } from '../lib/sphere'
import { SphereRenderer, buildGraph, hexToRgb } from '../lib/sphere'
import { WORLD_GLYPHS, WORLD_WORDS } from '../lib/scripts'

const GRADE_GLYPHS = '1 2 3 4 5 6 1+ 2+ 3+ 4+ 1- 2- 3- 4- 15 14 13 12 11 10 9 8 7 Ø Ø ×2 ×2 ∑ % ½ ✓ A B'.split(' ')

export const DETAILS: Record<'hero' | 'heroLite' | 'medium' | 'letters' | 'lettersLite' | 'mini' | 'grades' | 'gradesLite' | 'world' | 'worldLite', Detail> = {
  hero: { surface: 820, inner: 300 },
  heroLite: { surface: 560, inner: 200, line: 1.1, node: 1.1 },
  medium: { surface: 360, inner: 120, line: 1.2, node: 1.2 },
  letters: { surface: 900, inner: 360, letters: true },
  lettersLite: { surface: 620, inner: 240, letters: true, line: 1.05, node: 1.05 },
  grades: { surface: 900, inner: 360, letters: true, glyphs: GRADE_GLYPHS },
  gradesLite: { surface: 620, inner: 240, letters: true, glyphs: GRADE_GLYPHS, line: 1.05, node: 1.05 },
  world: { surface: 1000, inner: 380, letters: true, glyphs: WORLD_GLYPHS, words: WORLD_WORDS },
  worldLite: { surface: 680, inner: 260, letters: true, glyphs: WORLD_GLYPHS, words: WORLD_WORDS, line: 1.05, node: 1.05 },
  mini: { surface: 150, inner: 30, line: 3, node: 5 },
}

function readColors() {
  const cs = getComputedStyle(document.documentElement)
  return {
    accent: hexToRgb(cs.getPropertyValue('--accent'), { r: 125, g: 211, b: 252 }),
    node: hexToRgb(cs.getPropertyValue('--node'), { r: 224, g: 247, b: 255 }),
  }
}

/**
 * Die animierte Parlix-Kugel.
 * introStart: Zeitpunkt (performance.now), ab dem sich die Kugel aufbaut; null = sofort fertig.
 */
export function Sphere({
  detail = 'hero',
  animate = true,
  rings = true,
  introStart = null,
  introDuration = 2600,
  energy = 1,
  spin = 1,
  className,
  label = 'Parlix-Kugel',
  charge = 0,
  flashKey = 0,
  flashKind = 'success',
  radius,
  colors,
}: {
  /** feste Farben statt der Theme-Farben (für Übergänge) */
  colors?: { accent: string; node: string }
  /** Anteil der Kugel an der Fläche (Standard 0.34) */
  radius?: number
  detail?: keyof typeof DETAILS
  /** Anzahl leuchtender Knoten, z. B. Länge des eingegebenen Codes */
  charge?: number
  /** Jede Änderung löst eine Rückmeldung aus */
  flashKey?: number
  flashKind?: 'error' | 'success'
  animate?: boolean
  rings?: boolean
  introStart?: number | null
  introDuration?: number
  energy?: number
  spin?: number
  className?: string
  label?: string
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const props = useRef({ introStart, introDuration, energy, spin, rings, charge, flashKey, flashKind })
  useEffect(() => {
    props.current = { introStart, introDuration, energy, spin, rings, charge, flashKey, flashKind }
  }, [introStart, introDuration, energy, spin, rings, charge, flashKey, flashKind])

  const chosen = useMemo(() => {
    const small = typeof window !== 'undefined' && (window.innerWidth < 600 || (navigator.hardwareConcurrency ?? 8) <= 4)
    if (detail === 'hero') return small ? 'heroLite' : 'hero'
    if (detail === 'letters') return small ? 'lettersLite' : 'letters'
    if (detail === 'grades') return small ? 'gradesLite' : 'grades'
    if (detail === 'world') return small ? 'worldLite' : 'world'
    return detail
  }, [detail])
  const graph = useMemo(() => buildGraph(DETAILS[chosen]), [chosen])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const renderer = new SphereRenderer(canvas, graph, DETAILS[chosen])
    const fixedColors = colors ? { accent: hexToRgb(colors.accent, { r: 125, g: 211, b: 252 }), node: hexToRgb(colors.node, { r: 224, g: 247, b: 255 }) } : null
    const c = fixedColors ?? readColors()
    renderer.setColors(c.accent, c.node)
    if (radius) renderer.radius = radius
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const live = animate && !reduce
    const t0 = performance.now()
    let last = t0
    let raf = 0
    let visible = true
    let energyNow = props.current.energy
    let spinNow = props.current.spin
    let dtS = 1 / 60
    let chargeNow = 0
    let flashSeen = props.current.flashKey
    const remake = () => renderer.makeGlyphSprites()
    document.fonts?.ready.then(remake)
    // Schriften, die später nachladen (z. B. Arabisch), auch noch übernehmen
    document.fonts?.addEventListener?.('loadingdone', remake)

    const frame = (now: number) => {
      const p = props.current
      const intro = p.introStart == null ? 1 : Math.min(1, Math.max(0, (now - p.introStart) / p.introDuration))
      const raw = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      // gleichmäßige Schrittweite, damit einzelne langsame Frames nicht ruckeln
      dtS += (raw - dtS) * 0.15
      const dt = Math.min(raw, dtS * 1.6)
      energyNow += (p.energy - energyNow) * Math.min(1, dt * 3)
      spinNow += (p.spin - spinNow) * Math.min(1, dt * 2.5)
      renderer.energy = energyNow
      renderer.rings = p.rings
      renderer.draw((now - t0) / 1000, intro, dt, spinNow)
      if (p.charge !== chargeNow) {
        chargeNow = p.charge
        renderer.setCharge(chargeNow)
      }
      if (p.flashKey !== flashSeen) {
        flashSeen = p.flashKey
        renderer.flash(p.flashKind)
      }
    }
    const loop = (now: number) => {
      frame(now)
      if (live && visible && !document.hidden) raf = requestAnimationFrame(loop)
      else raf = 0
    }
    const kick = () => {
      if (!raf && live && visible && !document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    }
    const drawStatic = () => frame(t0 + 4000)

    const ro = new ResizeObserver(() => {
      // Layout-Größe ohne CSS-Transformationen (sonst wird die Kugel beim Skalieren unscharf)
      renderer.resize(wrap.offsetWidth, wrap.offsetHeight, Math.min(window.devicePixelRatio || 1, 2))
      if (live) frame(performance.now())
      else drawStatic()
    })
    ro.observe(wrap)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      kick()
    })
    io.observe(wrap)

    const mo = new MutationObserver(() => {
      if (fixedColors) return
      const col = readColors()
      renderer.setColors(col.accent, col.node)
      if (!live) drawStatic()
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    const onVis = () => kick()
    document.addEventListener('visibilitychange', onVis)

    if (live) kick()
    else drawStatic()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      document.fonts?.removeEventListener?.('loadingdone', remake)
    }
  }, [graph, chosen, animate, radius, colors?.accent, colors?.node])

  return (
    <div ref={wrapRef} className={`sphere ${className ?? ''}`} role="img" aria-label={label}>
      <canvas ref={canvasRef} />
    </div>
  )
}
