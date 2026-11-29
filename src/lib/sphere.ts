/*
 * Parlix-Kugel: ein 3D-Netzwerk aus Knoten und Verbindungen, gerendert auf Canvas.
 * – Oberfläche (Fibonacci-Gitter) + inneres „neuronales“ Netz
 * – Perspektive, Tiefenschärfe über Helligkeit, additiver Glow
 * – Impulse wandern durch das Netz, HUD-Ringe kreisen um die Kugel
 * – Aufbau-Animation: Knoten erscheinen wellenförmig und verbinden sich
 */

export interface RGB {
  r: number
  g: number
  b: number
}

export interface Detail {
  surface: number
  inner: number
  /** Multiplikator für Liniendicke */
  line?: number
  /** Multiplikator für Knotengröße */
  node?: number
}

export interface Graph {
  n: number
  pos: Float32Array
  hub: Uint8Array
  inner: Uint8Array
  delay: Float32Array
  edges: Uint16Array
  far: Uint8Array
  m: number
  adj: number[][]
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function buildGraph(d: Detail, seed = 11): Graph {
  const rnd = mulberry32(seed)
  const S = d.surface
  const n = S + d.inner
  const pos = new Float32Array(n * 3)
  const golden = Math.PI * (3 - Math.sqrt(5))
  const jitter = 0.5 / Math.sqrt(S)

  for (let i = 0; i < S; i++) {
    const y = 1 - ((i + 0.5) / S) * 2
    const r = Math.sqrt(1 - y * y)
    const th = golden * i + (rnd() - 0.5) * jitter * 6
    const rad = 1 + (rnd() - 0.5) * 0.025
    pos[i * 3] = Math.cos(th) * r * rad
    pos[i * 3 + 1] = (y + (rnd() - 0.5) * jitter) * rad
    pos[i * 3 + 2] = Math.sin(th) * r * rad
  }
  const inner = new Uint8Array(n)
  for (let i = S; i < n; i++) {
    inner[i] = 1
    const u = rnd() * 2 - 1
    const ph = rnd() * Math.PI * 2
    const s = Math.sqrt(1 - u * u)
    const rad = 0.22 + 0.66 * Math.pow(rnd(), 0.55)
    pos[i * 3] = s * Math.cos(ph) * rad
    pos[i * 3 + 1] = u * rad
    pos[i * 3 + 2] = s * Math.sin(ph) * rad
  }

  const dist2 = (a: number, b: number) => {
    const dx = pos[a * 3] - pos[b * 3]
    const dy = pos[a * 3 + 1] - pos[b * 3 + 1]
    const dz = pos[a * 3 + 2] - pos[b * 3 + 2]
    return dx * dx + dy * dy + dz * dz
  }

  const edgeList: number[] = []
  const farList: number[] = []
  const seen = new Set<number>()
  const add = (a: number, b: number, far: boolean) => {
    if (a === b) return
    const lo = Math.min(a, b)
    const hi = Math.max(a, b)
    const key = lo * n + hi
    if (seen.has(key)) return
    seen.add(key)
    edgeList.push(lo, hi)
    farList.push(far ? 1 : 0)
  }

  /** k nächste Nachbarn aus [from, to) */
  const nearest = (i: number, k: number, from: number, to: number): number[] => {
    const best: [number, number][] = []
    for (let j = from; j < to; j++) {
      if (j === i) continue
      const dd = dist2(i, j)
      if (best.length < k) {
        best.push([dd, j])
        best.sort((x, y) => x[0] - y[0])
      } else if (dd < best[k - 1][0]) {
        best[k - 1] = [dd, j]
        best.sort((x, y) => x[0] - y[0])
      }
    }
    return best.map((b) => b[1])
  }

  for (let i = 0; i < S; i++) {
    const k = rnd() < 0.35 ? 4 : 3
    for (const j of nearest(i, k, 0, S)) add(i, j, false)
  }
  for (let i = S; i < n; i++) {
    for (const j of nearest(i, 2, S, n)) add(i, j, false)
    if (rnd() < 0.4) add(i, nearest(i, 1, 0, S)[0], false)
  }
  const chords = Math.round(n / 28)
  for (let c = 0, guard = 0; c < chords && guard < chords * 20; guard++) {
    const a = Math.floor(rnd() * n)
    const b = Math.floor(rnd() * n)
    const dd = dist2(a, b)
    if (dd > 0.5 && dd < 2.2) {
      add(a, b, true)
      c++
    }
  }

  const hub = new Uint8Array(n)
  for (let i = 0; i < n; i++) if (rnd() < (inner[i] ? 0.07 : 0.035)) hub[i] = 1

  // Aufbau-Reihenfolge: Welle von einem Startpunkt aus über die Kugel
  const seedDir = [0.35, 0.75, 0.56]
  const sl = Math.hypot(seedDir[0], seedDir[1], seedDir[2])
  const delay = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3]
    const y = pos[i * 3 + 1]
    const z = pos[i * 3 + 2]
    const l = Math.hypot(x, y, z) || 1
    const dot = (x * seedDir[0] + y * seedDir[1] + z * seedDir[2]) / (l * sl)
    const ang = Math.acos(Math.max(-1, Math.min(1, dot))) / Math.PI
    delay[i] = Math.min(1, (inner[i] ? ang * 0.75 + (1 - l) * 0.25 : ang) * 0.9 + rnd() * 0.1)
  }

  const m = farList.length
  const edges = Uint16Array.from(edgeList)
  const far = Uint8Array.from(farList)
  const adj: number[][] = Array.from({ length: n }, () => [])
  for (let e = 0; e < m; e++) {
    if (far[e]) continue
    adj[edges[e * 2]].push(e)
    adj[edges[e * 2 + 1]].push(e)
  }
  return { n, pos, hub, inner, delay, edges, far, m, adj }
}

/* ---------------------------------------------------------------- */

interface Pulse {
  e: number
  from: number
  p: number
  speed: number
}

interface Ring {
  r: number
  tx: number
  tz: number
  speed: number
  dash: number[]
  alpha: number
  width: number
}

const RINGS: Ring[] = [
  { r: 1.2, tx: 1.18, tz: 0.32, speed: 0.12, dash: [1.5, 6], alpha: 0.55, width: 1.2 },
  { r: 1.3, tx: 1.36, tz: -0.46, speed: -0.07, dash: [46, 16, 5, 16], alpha: 0.3, width: 1.4 },
  { r: 1.14, tx: 0.28, tz: 1.22, speed: 0.09, dash: [1, 4], alpha: 0.28, width: 1 },
]

const BUCKETS = 14
const D = 3.6

function rgba(c: RGB, a: number) {
  return `rgba(${c.r},${c.g},${c.b},${a})`
}

export function hexToRgb(hex: string, fallback: RGB): RGB {
  const h = hex.trim().replace('#', '')
  if (!/^[0-9a-f]{6}$/i.test(h)) return fallback
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) }
}

export class SphereRenderer {
  private ctx: CanvasRenderingContext2D
  private g: Graph
  private detail: Detail
  private w = 1
  private h = 1
  private dpr = 1
  private accent: RGB = { r: 125, g: 211, b: 252 }
  private node: RGB = { r: 224, g: 247, b: 255 }
  private dot!: HTMLCanvasElement
  private glow!: HTMLCanvasElement
  private sx: Float32Array
  private sy: Float32Array
  private sd: Float32Array
  private pulses: Pulse[] = []
  private rnd = mulberry32(99)
  energy = 1
  rings = true
  /** Radius der Kugel relativ zur kleineren Canvas-Seite */
  radius = 0.34

  private canvas: HTMLCanvasElement

  constructor(canvas: HTMLCanvasElement, graph: Graph, detail: Detail) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas nicht verfügbar')
    this.ctx = ctx
    this.g = graph
    this.detail = detail
    this.sx = new Float32Array(graph.n)
    this.sy = new Float32Array(graph.n)
    this.sd = new Float32Array(graph.n)
    this.makeSprites()
    const count = Math.max(6, Math.round(graph.m / 38))
    for (let i = 0; i < count; i++) this.pulses.push(this.newPulse())
  }

  setColors(accent: RGB, node: RGB) {
    this.accent = accent
    this.node = node
    this.makeSprites()
  }

  resize(w: number, h: number, dpr: number) {
    this.w = Math.max(1, w)
    this.h = Math.max(1, h)
    this.dpr = dpr
    this.canvas.width = Math.round(this.w * dpr)
    this.canvas.height = Math.round(this.h * dpr)
  }

  private makeSprites() {
    const mk = (size: number, stops: [number, string][]) => {
      const c = document.createElement('canvas')
      c.width = c.height = size
      const x = c.getContext('2d')!
      const gr = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
      for (const [o, col] of stops) gr.addColorStop(o, col)
      x.fillStyle = gr
      x.fillRect(0, 0, size, size)
      return c
    }
    const a = this.accent
    const n = this.node
    this.dot = mk(64, [
      [0, rgba(n, 1)],
      [0.22, rgba(n, 0.95)],
      [0.4, rgba(a, 0.35)],
      [1, rgba(a, 0)],
    ])
    this.glow = mk(128, [
      [0, rgba(n, 0.55)],
      [0.12, rgba(a, 0.35)],
      [0.45, rgba(a, 0.08)],
      [1, rgba(a, 0)],
    ])
  }

  private newPulse(): Pulse {
    const e = Math.floor(this.rnd() * this.g.m)
    const safe = this.g.far[e] ? 0 : e
    return { e: safe, from: this.g.edges[safe * 2], p: this.rnd(), speed: 0.45 + this.rnd() * 0.9 }
  }

  /** t = Sekunden seit Start, intro = 0..1, dt = Sekunden seit letztem Frame */
  draw(t: number, intro: number, dt: number, spin = 1) {
    const { ctx, g, w, h } = this
    const a = this.accent
    const nd = this.node
    const lineMul = this.detail.line ?? 1
    const nodeMul = this.detail.node ?? 1
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    const R = Math.min(w, h) * this.radius
    const cx = w / 2
    const cy = h / 2
    const en = this.energy
    const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3)
    const introE = ease(intro)

    // ---------- Projektion ----------
    const rotY = 0.6 + t * 0.11 * spin
    const rotX = 0.3 + Math.sin(t * 0.17) * 0.07
    const cyR = Math.cos(rotY)
    const syR = Math.sin(rotY)
    const cxR = Math.cos(rotX)
    const sxR = Math.sin(rotX)
    const breathe = 1 + Math.sin(t * 0.8) * 0.006 + (en - 1) * 0.03
    const scale = R * (0.82 + 0.18 * introE) * breathe
    const pos = g.pos
    for (let i = 0; i < g.n; i++) {
      const x = pos[i * 3]
      const y = pos[i * 3 + 1]
      const z = pos[i * 3 + 2]
      const x1 = x * cyR + z * syR
      const z1 = -x * syR + z * cyR
      const y2 = y * cxR - z1 * sxR
      const z2 = y * sxR + z1 * cxR
      const f = D / (D - z2)
      this.sx[i] = cx + x1 * scale * f
      this.sy[i] = cy + y2 * scale * f
      this.sd[i] = Math.min(1, Math.max(0, (z2 + 1) / 2))
    }

    // ---------- Atmosphäre ----------
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    const rim = scale * 1.045
    let gr = ctx.createRadialGradient(cx, cy, rim * 0.7, cx, cy, rim * 1.45)
    gr.addColorStop(0, rgba(a, 0))
    gr.addColorStop(0.42, rgba(a, 0.1 * introE * en))
    gr.addColorStop(1, rgba(a, 0))
    ctx.fillStyle = gr
    ctx.fillRect(0, 0, w, h)

    gr = ctx.createRadialGradient(cx - rim * 0.32, cy - rim * 0.38, rim * 0.05, cx, cy, rim)
    gr.addColorStop(0, rgba(a, 0.13 * introE))
    gr.addColorStop(0.65, rgba(a, 0.045 * introE))
    gr.addColorStop(1, rgba(a, 0.09 * introE))
    ctx.fillStyle = gr
    ctx.beginPath()
    ctx.arc(cx, cy, rim, 0, Math.PI * 2)
    ctx.fill()

    ctx.globalCompositeOperation = 'lighter'

    // Kern-Leuchten
    const corePulse = 0.85 + Math.sin(t * 1.4) * 0.15
    gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, rim * 0.62)
    gr.addColorStop(0, rgba(nd, 0.13 * introE * corePulse * en))
    gr.addColorStop(0.5, rgba(a, 0.05 * introE * en))
    gr.addColorStop(1, rgba(a, 0))
    ctx.fillStyle = gr
    ctx.beginPath()
    ctx.arc(cx, cy, rim * 0.62, 0, Math.PI * 2)
    ctx.fill()

    // Rand + Glanzlicht oben links (wirkt wie eine gläserne Hülle)
    ctx.strokeStyle = rgba(a, 0.22 * introE * Math.min(en, 1.6))
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(cx, cy, rim, 0, Math.PI * 2)
    ctx.stroke()
    ctx.lineCap = 'round'
    for (const [wdt, al] of [
      [R * 0.06, 0.035],
      [R * 0.025, 0.07],
      [Math.max(1, R * 0.006), 0.32],
    ] as [number, number][]) {
      ctx.lineWidth = wdt
      ctx.strokeStyle = rgba(nd, al * introE)
      ctx.beginPath()
      ctx.arc(cx, cy, rim * 0.985, Math.PI * 1.08, Math.PI * 1.42)
      ctx.stroke()
    }
    ctx.lineWidth = Math.max(1, R * 0.012)
    ctx.strokeStyle = rgba(a, 0.12 * introE)
    ctx.beginPath()
    ctx.arc(cx, cy, rim * 0.99, Math.PI * 0.1, Math.PI * 0.55)
    ctx.stroke()

    // ---------- Verbindungen (nach Helligkeit gebündelt) ----------
    const vis = (i: number) => Math.min(1, Math.max(0, (intro - g.delay[i] * 0.8) / 0.16))
    const paths: Path2D[] = Array.from({ length: BUCKETS }, () => new Path2D())
    const used = new Uint8Array(BUCKETS)
    const eMax = 0.62
    for (let e = 0; e < g.m; e++) {
      const p = g.edges[e * 2]
      const q = g.edges[e * 2 + 1]
      const grow = Math.min(1, Math.max(0, (intro - Math.max(g.delay[p], g.delay[q]) * 0.8 - 0.04) / 0.16))
      if (grow <= 0) continue
      const dd = (this.sd[p] + this.sd[q]) / 2
      const base = g.far[e] ? 0.13 : g.inner[p] || g.inner[q] ? 0.34 : 0.62
      const al = base * (0.1 + 0.9 * Math.pow(dd, 1.7)) * Math.min(en, 1.8)
      const bi = Math.min(BUCKETS - 1, Math.floor((al / eMax) * BUCKETS))
      if (!(bi >= 0)) continue
      const x2 = this.sx[p] + (this.sx[q] - this.sx[p]) * grow
      const y2 = this.sy[p] + (this.sy[q] - this.sy[p]) * grow
      paths[bi].moveTo(this.sx[p], this.sy[p])
      paths[bi].lineTo(x2, y2)
      used[bi] = 1
    }
    ctx.strokeStyle = rgba(a, 1)
    ctx.lineCap = 'round'
    ctx.lineWidth = Math.max(0.55, (R / 330) * lineMul)
    for (let b = 0; b < BUCKETS; b++) {
      if (!used[b]) continue
      ctx.globalAlpha = ((b + 0.5) / BUCKETS) * eMax
      ctx.stroke(paths[b])
    }

    // ---------- Knoten ----------
    const unit = (R / 200) * nodeMul
    for (let i = 0; i < g.n; i++) {
      const v = vis(i)
      if (v <= 0) continue
      const d = this.sd[i]
      const hub = g.hub[i]
      const tw = hub ? 1 : 0.72 + 0.28 * Math.sin(t * (1.1 + (i % 7) * 0.27) + i * 1.7)
      const al = (0.18 + 0.82 * Math.pow(d, 1.4)) * v * tw
      const s = (hub ? 4.2 : g.inner[i] ? 2 : 2.6) * unit * (0.55 + 0.75 * d) * (1 + (1 - v) * 1.5)
      ctx.globalAlpha = Math.min(1, al)
      ctx.drawImage(this.dot, this.sx[i] - s, this.sy[i] - s, s * 2, s * 2)
      if (v < 1) {
        // Funke beim Verbinden
        const fs = s * 5
        ctx.globalAlpha = (1 - v) * v * 2.4
        ctx.drawImage(this.glow, this.sx[i] - fs, this.sy[i] - fs, fs * 2, fs * 2)
      }
      if (hub) {
        const gs = s * 3.4
        ctx.globalAlpha = al * 0.55 * Math.min(en, 1.8)
        ctx.drawImage(this.glow, this.sx[i] - gs, this.sy[i] - gs, gs * 2, gs * 2)
      }
    }

    // ---------- Impulse ----------
    const pulseVis = Math.min(1, Math.max(0, (intro - 0.55) / 0.3))
    if (pulseVis > 0 && dt > 0) {
      ctx.lineWidth = Math.max(0.8, (R / 200) * lineMul)
      for (const pu of this.pulses) {
        pu.p += dt * pu.speed * (0.7 + 0.5 * en)
        if (pu.p >= 1) {
          const at = g.edges[pu.e * 2] === pu.from ? g.edges[pu.e * 2 + 1] : g.edges[pu.e * 2]
          const options = g.adj[at]
          if (options.length) {
            let next = options[Math.floor(this.rnd() * options.length)]
            if (next === pu.e && options.length > 1) next = options[(options.indexOf(next) + 1) % options.length]
            pu.e = next
            pu.from = at
          } else Object.assign(pu, this.newPulse())
          pu.p = 0
        }
        const A = pu.from
        const B = g.edges[pu.e * 2] === A ? g.edges[pu.e * 2 + 1] : g.edges[pu.e * 2]
        const x = this.sx[A] + (this.sx[B] - this.sx[A]) * pu.p
        const y = this.sy[A] + (this.sy[B] - this.sy[A]) * pu.p
        const tp = Math.max(0, pu.p - 0.35)
        const tx = this.sx[A] + (this.sx[B] - this.sx[A]) * tp
        const ty = this.sy[A] + (this.sy[B] - this.sy[A]) * tp
        const d = this.sd[A] + (this.sd[B] - this.sd[A]) * pu.p
        const al = (0.15 + 0.85 * Math.pow(d, 1.5)) * pulseVis
        ctx.globalAlpha = al * 0.8
        ctx.strokeStyle = rgba(nd, 1)
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(x, y)
        ctx.stroke()
        const s = unit * 3.6 * (0.6 + 0.6 * d)
        ctx.globalAlpha = al
        ctx.drawImage(this.dot, x - s, y - s, s * 2, s * 2)
        const gs = s * 3
        ctx.globalAlpha = al * 0.5
        ctx.drawImage(this.glow, x - gs, y - gs, gs * 2, gs * 2)
      }
    }

    // ---------- HUD-Ringe ----------
    const ringVis = Math.min(1, Math.max(0, (intro - 0.45) / 0.4))
    if (this.rings && ringVis > 0) {
      const SEG = 120
      for (let ri = 0; ri < RINGS.length; ri++) {
        const rg = RINGS[ri]
        const ctx2 = Math.cos(rg.tx)
        const stx = Math.sin(rg.tx)
        const ctz = Math.cos(rg.tz)
        const stz = Math.sin(rg.tz)
        const front = new Path2D()
        const back = new Path2D()
        let prevFront: boolean | null = null
        const rr = rg.r * (0.9 + 0.1 * ringVis)
        const sweep = ringVis
        let orbit: { x: number; y: number; d: number } | null = null
        for (let k = 0; k <= SEG * sweep; k++) {
          const th = (k / SEG) * Math.PI * 2 + t * rg.speed
          let x = Math.cos(th) * rr
          let y = 0
          let z = Math.sin(th) * rr
          // Neigung um X, dann um Z
          const y1 = y * ctx2 - z * stx
          const z1 = y * stx + z * ctx2
          y = y1
          z = z1
          const x1 = x * ctz - y * stz
          const y2 = x * stz + y * ctz
          x = x1
          y = y2
          const f = D / (D - z)
          const px = cx + x * scale * f
          const py = cy + y * scale * f
          const isFront = z > 0
          const path = isFront ? front : back
          if (prevFront !== isFront) path.moveTo(px, py)
          else path.lineTo(px, py)
          prevFront = isFront
          if (ri === 0 && k === Math.floor(SEG * 0.25 * sweep)) orbit = { x: px, y: py, d: (z / rr + 1) / 2 }
        }
        ctx.setLineDash(rg.dash)
        ctx.strokeStyle = rgba(a, 1)
        ctx.lineWidth = rg.width * Math.max(0.7, R / 220) * 0.8
        ctx.globalAlpha = rg.alpha * 0.35 * ringVis
        ctx.stroke(back)
        ctx.globalAlpha = rg.alpha * ringVis * Math.min(en, 1.6)
        ctx.stroke(front)
        ctx.setLineDash([])
        if (orbit) {
          const s = unit * 4
          ctx.globalAlpha = (0.35 + 0.65 * orbit.d) * ringVis
          ctx.drawImage(this.dot, orbit.x - s, orbit.y - s, s * 2, s * 2)
          ctx.globalAlpha *= 0.6
          ctx.drawImage(this.glow, orbit.x - s * 3, orbit.y - s * 3, s * 6, s * 6)
        }
      }
    }

    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }
}
