/* Parlix Galaxy – Zeichenfläche für die Bibliothek.
 * Ein leuchtender Kern, darum die Sterne (Fächer und eigene Bereiche) auf
 * einer Sonnenblumen-Spirale, um jeden Stern seine Einträge als kleine
 * Monde. Reines Canvas 2D, keine Bibliothek – klein und sparsam. */
import { getBlob } from './files'

export interface GStar {
  key: string
  name: string
  color: string
  count: number
  dim?: boolean
}
export interface GItem {
  id: string
  star: string
  kind: 'foto' | 'datei' | 'notiz'
  fileId?: string
}
interface Placed {
  s: GStar
  x: number
  y: number
  r: number
  dir: number
}

const GOLD = 2.39996323
const rgb = (hex: string) => {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.replace(/./g, (c) => c + c) : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Thumbnails nur so groß wie nötig – geteilt zwischen allen Galaxien */
const thumbs = new Map<string, ImageBitmap | 'loading' | 'none'>()
function thumb(id: string): ImageBitmap | null {
  const t = thumbs.get(id)
  if (t && t !== 'loading' && t !== 'none') return t
  if (!t) {
    thumbs.set(id, 'loading')
    getBlob(id)
      .then((b) => (b ? createImageBitmap(b, { resizeWidth: 120, resizeQuality: 'medium' }) : null))
      .then((bmp) => thumbs.set(id, bmp ?? 'none'))
      .catch(() => thumbs.set(id, 'none'))
  }
  return null
}

export class Galaxy {
  private c: HTMLCanvasElement
  private x: CanvasRenderingContext2D
  private interactive: boolean
  private stars: Placed[] = []
  private items: GItem[] = []
  private pos = new Map<string, { x: number; y: number }>()
  private w = 1
  private h = 1
  private dpr = 1
  private cam = { x: 0, y: 0, s: 1 }
  private goal = { x: 0, y: 0, s: 1 }
  private raf = 0
  private t0 = performance.now()
  private visible = true
  private sky: HTMLCanvasElement | null = null
  private dust: { a: number; r: number; arm: number; size: number; o: number }[] = []
  private glow = new Map<string, HTMLCanvasElement>()
  private focusKey: string | null = null
  private pointers = new Map<number, { x: number; y: number }>()
  private down: { x: number; y: number; t: number; moved: number } | null = null
  private lastTap = 0
  private io: IntersectionObserver
  private ro: ResizeObserver
  onStar: (key: string | null) => void = () => undefined
  onItem: (id: string) => void = () => undefined

  constructor(canvas: HTMLCanvasElement, interactive: boolean) {
    this.c = canvas
    this.x = canvas.getContext('2d')!
    this.interactive = interactive
    // Spiralarme aus feinem Staub
    for (let i = 0; i < (interactive ? 520 : 320); i++) {
      const arm = i % 3
      const r = 30 + Math.pow(Math.random(), 0.7) * 520
      this.dust.push({ a: (arm / 3) * Math.PI * 2 + r * 0.0085 + (Math.random() - 0.5) * 0.55, r, arm, size: Math.random() * 1.4 + 0.3, o: Math.random() * 0.5 + 0.15 })
    }
    this.ro = new ResizeObserver(() => this.resize())
    this.ro.observe(canvas)
    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting
      if (this.visible) this.start()
    })
    this.io.observe(canvas)
    if (interactive) this.bind()
    this.resize()
    this.start()
  }

  setData(stars: GStar[], items: GItem[]) {
    const sorted = [...stars].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    this.stars = sorted.map((s, i) => {
      const a = i * GOLD + 0.7
      const rad = 118 * Math.sqrt(i + 0.85)
      return { s, x: Math.cos(a) * rad, y: Math.sin(a) * rad * 0.82, r: 9 + Math.min(11, Math.sqrt(s.count) * 2.3), dir: i % 2 ? 1 : -1 }
    })
    this.items = items
    if (!this.focusKey) this.fit(true)
  }

  /** alles ins Bild holen */
  fit(instant = false) {
    if (!this.stars.length) {
      this.goal = { x: 0, y: 0, s: 1 }
    } else {
      let x0 = -60, x1 = 60, y0 = -60, y1 = 60
      for (const p of this.stars) {
        const m = p.r + 60
        x0 = Math.min(x0, p.x - m)
        x1 = Math.max(x1, p.x + m)
        y0 = Math.min(y0, p.y - m)
        y1 = Math.max(y1, p.y + m + 14)
      }
      const s = Math.min(this.w / (x1 - x0), this.h / (y1 - y0))
      this.goal = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, s: Math.max(0.2, Math.min(2.2, s)) }
    }
    if (instant) this.cam = { ...this.goal }
  }

  focus(key: string | null) {
    this.focusKey = key
    const p = key ? this.stars.find((x) => x.s.key === key) : null
    if (p) {
      const n = this.items.filter((i) => i.star === key).length
      const span = p.r + 30 + 7 * Math.sqrt(n)
      this.goal = { x: p.x + (this.w > 760 ? span * 0.6 : 0), y: p.y + (this.w > 760 ? 0 : span * 0.45), s: Math.min(3.2, Math.max(1.2, (Math.min(this.w, this.h) * 0.34) / span)) }
    } else this.fit()
    this.start()
  }

  destroy() {
    cancelAnimationFrame(this.raf)
    this.ro.disconnect()
    this.io.disconnect()
  }

  private resize() {
    const r = this.c.getBoundingClientRect()
    this.w = Math.max(1, r.width)
    this.h = Math.max(1, r.height)
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.c.width = Math.round(this.w * this.dpr)
    this.c.height = Math.round(this.h * this.dpr)
    this.makeSky()
    if (!this.focusKey) this.fit(true)
    this.start()
  }

  private makeSky() {
    const s = document.createElement('canvas')
    s.width = Math.round(this.w * this.dpr)
    s.height = Math.round(this.h * this.dpr)
    const x = s.getContext('2d')!
    const n = Math.round((this.w * this.h) / 1800)
    for (let i = 0; i < n; i++) {
      const m = Math.pow(Math.random(), 5)
      x.fillStyle = `rgba(${m > 0.5 ? '255,236,210' : '220,230,255'},${0.15 + Math.random() * 0.55})`
      x.beginPath()
      x.arc(Math.random() * s.width, Math.random() * s.height, (0.35 + m * 1.3) * this.dpr, 0, Math.PI * 2)
      x.fill()
    }
    this.sky = s
  }

  private glowOf(color: string) {
    let g = this.glow.get(color)
    if (!g) {
      g = document.createElement('canvas')
      g.width = g.height = 96
      const x = g.getContext('2d')!
      const [r, gg, b] = rgb(color)
      const gr = x.createRadialGradient(48, 48, 0, 48, 48, 48)
      gr.addColorStop(0, `rgba(${r},${gg},${b},0.55)`)
      gr.addColorStop(0.3, `rgba(${r},${gg},${b},0.18)`)
      gr.addColorStop(1, `rgba(${r},${gg},${b},0)`)
      x.fillStyle = gr
      x.fillRect(0, 0, 96, 96)
      this.glow.set(color, g)
    }
    return g
  }

  start() {
    if (!this.raf && this.visible && !document.hidden) this.raf = requestAnimationFrame(this.frame)
  }

  private skip = false
  private frame = (now: number) => {
    this.raf = 0
    if (!this.interactive) {
      this.skip = !this.skip
      if (this.skip) {
        if (this.visible && !document.hidden) this.raf = requestAnimationFrame(this.frame)
        return
      }
    }
    const t = (now - this.t0) / 1000
    const k = 0.14
    this.cam.x += (this.goal.x - this.cam.x) * k
    this.cam.y += (this.goal.y - this.cam.y) * k
    this.cam.s += (this.goal.s - this.cam.s) * k
    this.draw(t)
    if (this.visible && !document.hidden) this.raf = requestAnimationFrame(this.frame)
  }

  private draw(t: number) {
    const { x, w, h, cam } = this
    x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    x.clearRect(0, 0, w, h)
    if (this.sky) {
      // leichte Parallaxe des Sternenhimmels
      const px = (((-cam.x * cam.s * 0.04) % w) + w) % w
      const py = (((-cam.y * cam.s * 0.04) % h) + h) % h
      x.save()
      x.setTransform(1, 0, 0, 1, 0, 0)
      for (const ox of [px - w, px]) for (const oy of [py - h, py]) x.drawImage(this.sky, ox * this.dpr, oy * this.dpr)
      x.restore()
    }
    // Widget dreht sich langsam, die große Ansicht bleibt ruhig (Orientierung)
    const rot = this.interactive ? 0 : t * 0.025
    const cr = Math.cos(rot)
    const sr = Math.sin(rot)
    const S = (wx: number, wy: number): [number, number] => {
      const rx = wx * cr - wy * sr
      const ry = wx * sr + wy * cr
      return [w / 2 + (rx - cam.x) * cam.s, h / 2 + (ry - cam.y) * cam.s]
    }
    const s = cam.s

    // Staub der Spiralarme
    x.globalCompositeOperation = 'lighter'
    for (const d of this.dust) {
      const a = d.a + t * 0.012
      const [sx, sy] = S(Math.cos(a) * d.r, Math.sin(a) * d.r * 0.82)
      if (sx < -4 || sy < -4 || sx > w + 4 || sy > h + 4) continue
      x.fillStyle = `rgba(${d.arm === 1 ? '196,181,253' : '216,196,160'},${d.o * 0.55})`
      const ds = d.size * Math.min(1.5, Math.max(0.7, s * 0.8))
      x.fillRect(sx, sy, ds, ds)
    }
    // Kern
    const [cx, cy] = S(0, 0)
    const pulse = 1 + Math.sin(t * 1.6) * 0.06
    const core = this.glowOf('#f3e3c3')
    const cs = 150 * s * pulse
    x.drawImage(core, cx - cs / 2, cy - cs / 2, cs, cs)
    x.globalCompositeOperation = 'source-over'
    x.fillStyle = '#fff6e6'
    x.beginPath()
    x.arc(cx, cy, Math.max(2.5, 6 * s), 0, Math.PI * 2)
    x.fill()

    // Linien Kern → Sterne
    x.lineWidth = 1
    for (const p of this.stars) {
      const [sx, sy] = S(p.x, p.y)
      x.strokeStyle = `rgba(216,196,160,${this.focusKey && this.focusKey !== p.s.key ? 0.03 : 0.08})`
      x.beginPath()
      x.moveTo(cx, cy)
      x.lineTo(sx, sy)
      x.stroke()
    }

    // Einträge um ihre Sterne
    this.pos.clear()
    const byStar = new Map<string, GItem[]>()
    for (const it of this.items) {
      const l = byStar.get(it.star)
      if (l) l.push(it)
      else byStar.set(it.star, [it])
    }
    for (const p of this.stars) {
      const list = byStar.get(p.s.key) ?? []
      const [sx, sy] = S(p.x, p.y)
      const [r0, g0, b0] = rgb(p.s.color)
      const faded = this.focusKey && this.focusKey !== p.s.key
      const orbit = t * 0.05 * p.dir
      list.forEach((it, k) => {
        const a = k * GOLD + orbit
        const rr = p.r + 13 + 6.6 * Math.sqrt(k)
        const wx = p.x + Math.cos(a) * rr
        const wy = p.y + Math.sin(a) * rr
        this.pos.set(it.id, { x: wx, y: wy })
        const [ix, iy] = S(wx, wy)
        if (ix < -30 || iy < -30 || ix > w + 30 || iy > h + 30) return
        const ir = Math.max(1.6, 3.3 * s)
        x.strokeStyle = `rgba(${r0},${g0},${b0},${faded ? 0.04 : 0.16})`
        x.lineWidth = Math.max(0.5, 0.7 * Math.min(s, 1.5))
        x.beginPath()
        x.moveTo(sx, sy)
        x.lineTo(ix, iy)
        x.stroke()
        x.globalAlpha = faded ? 0.3 : 1
        if (it.kind === 'foto' && it.fileId && ir > 9) {
          const bmp = thumb(it.fileId)
          if (bmp) {
            const side = Math.min(bmp.width, bmp.height)
            x.save()
            x.beginPath()
            x.arc(ix, iy, ir, 0, Math.PI * 2)
            x.clip()
            x.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, ix - ir, iy - ir, ir * 2, ir * 2)
            x.restore()
            x.strokeStyle = `rgba(${r0},${g0},${b0},0.9)`
            x.lineWidth = 1.2
            x.beginPath()
            x.arc(ix, iy, ir, 0, Math.PI * 2)
            x.stroke()
            x.globalAlpha = 1
            return
          }
        }
        if (it.kind === 'notiz') {
          x.fillStyle = `rgba(${r0},${g0},${b0},0.9)`
          const q = ir * 0.85
          x.fillRect(ix - q, iy - q, q * 2, q * 2)
        } else if (it.kind === 'datei') {
          x.strokeStyle = `rgba(${r0},${g0},${b0},0.95)`
          x.lineWidth = Math.max(1, ir * 0.35)
          x.beginPath()
          x.arc(ix, iy, ir * 0.8, 0, Math.PI * 2)
          x.stroke()
        } else {
          x.fillStyle = `rgba(${Math.min(255, r0 + 40)},${Math.min(255, g0 + 40)},${Math.min(255, b0 + 40)},0.95)`
          x.beginPath()
          x.arc(ix, iy, ir, 0, Math.PI * 2)
          x.fill()
        }
        x.globalAlpha = 1
      })
    }

    // Sterne mit Namen
    x.textAlign = 'center'
    for (const p of this.stars) {
      const [sx, sy] = S(p.x, p.y)
      const faded = this.focusKey && this.focusKey !== p.s.key
      const R = p.r * s
      x.globalAlpha = faded ? 0.35 : p.s.dim ? 0.6 : 1
      x.globalCompositeOperation = 'lighter'
      const g = this.glowOf(p.s.color)
      const gs = R * 6 * (1 + Math.sin(t * 1.2 + p.x) * 0.05)
      x.drawImage(g, sx - gs / 2, sy - gs / 2, gs, gs)
      x.globalCompositeOperation = 'source-over'
      x.fillStyle = p.s.color
      x.beginPath()
      x.arc(sx, sy, Math.max(3, R * 0.62), 0, Math.PI * 2)
      x.fill()
      x.fillStyle = 'rgba(255,255,255,0.85)'
      x.beginPath()
      x.arc(sx - R * 0.18, sy - R * 0.18, Math.max(1, R * 0.2), 0, Math.PI * 2)
      x.fill()
      if (this.focusKey === p.s.key) {
        x.strokeStyle = `rgba(255,255,255,${0.35 + Math.sin(t * 3) * 0.15})`
        x.lineWidth = 1.2
        x.beginPath()
        x.arc(sx, sy, Math.max(8, R * 0.62) + 6, 0, Math.PI * 2)
        x.stroke()
      }
      const showLabel = this.interactive || s > 0.55 || p.s.count > 0
      if (showLabel && R > 2.2) {
        const fs = this.interactive ? 12 : 10.5
        x.font = `600 ${fs}px Inter, system-ui, sans-serif`
        x.fillStyle = 'rgba(237,231,220,0.92)'
        x.fillText(p.s.name, sx, sy + Math.max(10, R * 0.62) + fs + 3)
        if (this.interactive && p.s.count) {
          x.font = `500 ${fs - 2}px Inter, system-ui, sans-serif`
          x.fillStyle = 'rgba(149,158,174,0.95)'
          x.fillText(String(p.s.count), sx, sy + Math.max(10, R * 0.62) + fs * 2 + 5)
        }
      }
      x.globalAlpha = 1
    }
  }

  /* ---------- Bedienung (nur große Ansicht) ---------- */
  private toWorld(px: number, py: number) {
    return { x: (px - this.w / 2) / this.cam.s + this.cam.x, y: (py - this.h / 2) / this.cam.s + this.cam.y }
  }

  private zoomAt(px: number, py: number, f: number) {
    const before = this.toWorld(px, py)
    const s = Math.max(0.2, Math.min(6, this.cam.s * f))
    this.cam.s = s
    const after = this.toWorld(px, py)
    this.cam.x += before.x - after.x
    this.cam.y += before.y - after.y
    this.goal = { ...this.cam }
    this.start()
  }

  private tap(px: number, py: number) {
    const p = this.toWorld(px, py)
    const s = this.cam.s
    // erst Einträge (wenn groß genug), dann Sterne
    if (s > 0.9) {
      let best: string | null = null
      let bd = Infinity
      for (const [id, q] of this.pos) {
        const d = Math.hypot(q.x - p.x, q.y - p.y)
        if (d < Math.max(6, 14 / s) && d < bd) {
          bd = d
          best = id
        }
      }
      if (best) return this.onItem(best)
    }
    let star: Placed | null = null
    let bd = Infinity
    for (const q of this.stars) {
      const d = Math.hypot(q.x - p.x, q.y - p.y)
      if (d < Math.max(q.r + 6, 24 / s) && d < bd) {
        bd = d
        star = q
      }
    }
    this.onStar(star ? star.s.key : null)
  }

  private bind() {
    const c = this.c
    const rel = (e: PointerEvent) => {
      const r = c.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    c.addEventListener('pointerdown', (e) => {
      c.setPointerCapture(e.pointerId)
      const p = rel(e)
      this.pointers.set(e.pointerId, p)
      if (this.pointers.size === 1) this.down = { x: p.x, y: p.y, t: Date.now(), moved: 0 }
    })
    c.addEventListener('pointermove', (e) => {
      const prev = this.pointers.get(e.pointerId)
      if (!prev) return
      const p = rel(e)
      if (this.pointers.size === 1) {
        this.cam.x -= (p.x - prev.x) / this.cam.s
        this.cam.y -= (p.y - prev.y) / this.cam.s
        this.goal = { ...this.cam }
        if (this.down) this.down.moved += Math.hypot(p.x - prev.x, p.y - prev.y)
      } else if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.entries()].map(([id, q]) => (id === e.pointerId ? p : q))
        const [a0, b0] = [...this.pointers.values()]
        const d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y)
        const d1 = Math.hypot(a.x - b.x, a.y - b.y)
        if (d0 > 0) this.zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d1 / d0)
        if (this.down) this.down.moved = 99
      }
      this.pointers.set(e.pointerId, p)
      this.start()
    })
    const up = (e: PointerEvent) => {
      this.pointers.delete(e.pointerId)
      if (this.pointers.size === 0 && this.down) {
        const d = this.down
        this.down = null
        if (d.moved < 8 && Date.now() - d.t < 450) {
          const now = Date.now()
          if (now - this.lastTap < 300) this.zoomAt(d.x, d.y, 1.8)
          else this.tap(d.x, d.y)
          this.lastTap = now
        }
      }
    }
    c.addEventListener('pointerup', up)
    c.addEventListener('pointercancel', up)
    c.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        const p = { x: e.offsetX, y: e.offsetY }
        this.zoomAt(p.x, p.y, Math.exp(-e.deltaY * 0.0015))
      },
      { passive: false },
    )
  }
}
