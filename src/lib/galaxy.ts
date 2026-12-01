/* Parlix Galaxy – eine echte 3D-Galaxie für die Bibliothek.
 *
 * Unten (WebGL): tausende Sterne in Spiralarmen mit warmem Kern, die sich
 * differenziell drehen, ein Sternenhimmel rundherum und farbige Nebel.
 * Oben (Canvas 2D): die eigenen Sterne (Fächer, Bereiche) mit Strahlen und
 * Namen, ihre Einträge als Monde auf geneigten Bahnen, Sternschnuppen.
 * Beide Ebenen nutzen dieselbe Kamera – drehen, zoomen, hinfliegen. */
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

type V3 = [number, number, number]
type M4 = Float32Array
const GOLD = 2.39996323
/* Mondbahnen: erster Ring und Abstand – großzügig, damit man am Handy gezielt tippen kann */
const ORB0 = 0.6
const ORBK = 0.32
const orbit = (starR: number, k: number) => starR + ORB0 + ORBK * Math.sqrt(k)
const FOV = 0.88

/* ---------- kleine Mathematik ---------- */
function perspective(fov: number, aspect: number, near: number, far: number): M4 {
  const f = 1 / Math.tan(fov / 2)
  const nf = 1 / (near - far)
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0])
}
function lookAt(e: V3, c: V3): M4 {
  let zx = e[0] - c[0]
  let zy = e[1] - c[1]
  let zz = e[2] - c[2]
  let l = Math.hypot(zx, zy, zz) || 1
  zx /= l
  zy /= l
  zz /= l
  let xx = zz
  const xy = 0
  let xz = -zx
  l = Math.hypot(xx, xy, xz) || 1
  xx /= l
  xz /= l
  const yx = zy * xz - zz * xy
  const yy = zz * xx - zx * xz
  const yz = zx * xy - zy * xx
  return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1])
}
function mul(a: M4, b: M4): M4 {
  const o = new Float32Array(16)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]
  return o
}
const hexRgb = (hex: string): V3 => {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.replace(/./g, (c) => c + c) : h, 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const gauss = () => {
  let u = 0
  let v = 0
  while (!u) u = Math.random()
  while (!v) v = Math.random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

/* ---------- Vorschaubilder (geteilt) ---------- */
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

/* ---------- WebGL: Galaxie, Himmel, Nebel ---------- */
const VERT = `
precision highp float;
attribute vec3 aPos;
attribute vec3 aColor;
attribute float aSize;
attribute float aSeed;
attribute float aKind;
uniform mat4 uView;
uniform mat4 uProj;
uniform float uTime;
uniform float uPixel;
uniform float uScale;
varying vec3 vColor;
varying float vKind;
varying float vAlpha;
void main() {
  vec3 p = aPos;
  if (aKind < 0.5 || aKind > 2.5) {
    float r = length(p.xz);
    float ang = uTime * 0.06 / sqrt(max(r, 0.35));
    float c = cos(ang);
    float s = sin(ang);
    p.xz = vec2(c * p.x - s * p.z, s * p.x + c * p.z);
  }
  vec4 mv = uView * vec4(p, 1.0);
  gl_Position = uProj * mv;
  float tw = 1.0;
  if (aKind > 0.5 && aKind < 1.5) tw = 0.55 + 0.45 * sin(uTime * (0.8 + aSeed * 2.6) + aSeed * 60.0);
  float size;
  if (aKind > 0.5 && aKind < 1.5) size = aSize * uPixel;
  else size = aSize * uPixel * uScale / max(0.1, -mv.z);
  float z = -mv.z;
  gl_PointSize = clamp(size, 0.0, aKind < 0.5 ? 9.0 * uPixel : 260.0 * uPixel);
  vColor = aColor * tw;
  vKind = aKind;
  // nahe Sterne sanft ausblenden, damit beim Hinfliegen keine Flecken entstehen
  vAlpha = (aKind < 0.5 || aKind > 2.5) ? clamp(1.2 - z / 90.0, 0.25, 1.0) * smoothstep(0.3, 2.6, z) : 1.0;
}`
const FRAG = `
precision mediump float;
varying vec3 vColor;
varying float vKind;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float d = dot(c, c);
  if (d > 1.0) discard;
  float a;
  if (vKind > 2.5) a = max(exp(-d * 3.0) - 0.05, 0.0) * 0.07;
  else if (vKind > 1.5) a = max(exp(-d * 3.0) - 0.05, 0.0) * 0.085;
  else if (vKind > 0.5) a = pow(1.0 - d, 3.0);
  else a = exp(-d * 5.0) * 0.9 + exp(-d * 1.4) * 0.12;
  gl_FragColor = vec4(vColor * a * vAlpha, 1.0);
}`

interface Placed {
  s: GStar
  p: V3
  r: number
  u: V3
  v: V3
  speed: number
  col: V3
}
interface Shot {
  x: number
  y: number
  dx: number
  dy: number
  len: number
  t0: number
  dur: number
}

export class Galaxy {
  private host: HTMLElement
  private gl: WebGLRenderingContext | null
  private cv: HTMLCanvasElement
  private ov: HTMLCanvasElement
  private x: CanvasRenderingContext2D
  private interactive: boolean
  private prog: WebGLProgram | null = null
  private count = 0
  private loc: Record<string, WebGLUniformLocation | null> = {}
  private w = 1
  private h = 1
  private dpr = 1
  private stars: Placed[] = []
  private items: GItem[] = []
  private screenStars: { key: string; x: number; y: number; r: number }[] = []
  private screenItems: { id: string; star: string; x: number; y: number; r: number }[] = []
  private face = new Map<string, number>()
  private inset = { top: 0, right: 0, bottom: 0 }
  private shift = { x: 0, y: 0 }
  private glowCache = new Map<string, HTMLCanvasElement>()
  private cam = { yaw: 0.6, pitch: 0.62, dist: 30, tx: 0, ty: 0, tz: 0 }
  private goal = { yaw: 0.6, pitch: 0.62, dist: 30, tx: 0, ty: 0, tz: 0 }
  private vel = { yaw: 0, pitch: 0 }
  private lastInput = 0
  private focusKey: string | null = null
  private hover: string | null = null
  private shots: Shot[] = []
  private nextShot = 0
  private raf = 0
  private last = 0
  private t0 = performance.now()
  private visible = true
  private paused = false
  private skip = false
  private pointers = new Map<number, { x: number; y: number }>()
  private down: { x: number; y: number; t: number; moved: number } | null = null
  private lastTap = 0
  private io: IntersectionObserver
  private ro: ResizeObserver
  private proj: M4 = new Float32Array(16)
  private view: M4 = new Float32Array(16)
  private pv: M4 = new Float32Array(16)
  onStar: (key: string | null) => void = () => undefined
  onItem: (id: string) => void = () => undefined

  constructor(host: HTMLElement, interactive: boolean) {
    this.host = host
    this.interactive = interactive
    this.cv = document.createElement('canvas')
    this.ov = document.createElement('canvas')
    this.cv.className = 'gx-gl'
    this.ov.className = 'gx-ov'
    host.append(this.cv, this.ov)
    this.x = this.ov.getContext('2d')!
    this.gl = this.cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: interactive ? 'high-performance' : 'low-power' })
    if (this.gl) this.initGL(this.gl)
    // iOS wirft den WebGL-Kontext manchmal weg (App im Hintergrund) – dann neu aufbauen statt schwarz zu bleiben
    this.cv.addEventListener('webglcontextlost', (e) => e.preventDefault())
    this.cv.addEventListener('webglcontextrestored', () => {
      const gl = this.cv.getContext('webgl')
      if (!gl) return
      this.gl = gl
      this.prog = null
      this.initGL(gl)
      gl.viewport(0, 0, this.cv.width, this.cv.height)
      this.start()
    })
    this.ro = new ResizeObserver(() => this.resize())
    this.ro.observe(host)
    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting
      this.start()
    })
    this.io.observe(host)
    if (interactive) this.bind()
    // nach dem Zurückkehren in die App weiterlaufen (rAF stoppt im Hintergrund)
    document.addEventListener('visibilitychange', this.onVis)
    this.resize()
    this.nextShot = performance.now() + 900 + Math.random() * 1500
    this.start()
  }

  /* ---------- Szene aufbauen ---------- */
  private initGL(gl: WebGLRenderingContext) {
    const sh = (t: number, src: string) => {
      const s = gl.createShader(t)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const p = gl.createProgram()!
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      this.gl = null
      return
    }
    this.prog = p
    gl.useProgram(p)
    const small = !this.interactive || window.innerWidth < 600
    const nGal = small ? 7000 : 15000
    const nSky = small ? 1400 : 2600
    const nNeb = 26
    const nHaze = small ? 260 : 460
    const N = nGal + nSky + nNeb + nHaze + 2
    const pos = new Float32Array(N * 3)
    const col = new Float32Array(N * 3)
    const size = new Float32Array(N)
    const seed = new Float32Array(N)
    const kind = new Float32Array(N)
    const core: V3 = [1, 0.9, 0.72]
    const warm: V3 = [1, 0.8, 0.55]
    const blue: V3 = [0.62, 0.74, 1]
    const violet: V3 = [0.72, 0.6, 1]
    const pink: V3 = [1, 0.5, 0.72]
    let i = 0
    const put = (q: V3, c: V3, s: number, k: number) => {
      pos.set(q, i * 3)
      col.set(c, i * 3)
      size[i] = s
      seed[i] = Math.random()
      kind[i] = k
      i++
    }
    for (let n = 0; n < nGal; n++) {
      const roll = Math.random()
      if (roll < 0.2) {
        // Kern (Bulge)
        const r = Math.abs(gauss()) * 1.1
        const a = Math.random() * Math.PI * 2
        const y = gauss() * 0.45 * Math.exp(-r * 0.6)
        put([Math.cos(a) * r, y, Math.sin(a) * r], mix(core, warm, Math.random() * 0.6).map((v) => v * 0.62) as V3, 0.08 + Math.random() * 0.1, 0)
      } else if (roll < 0.93) {
        // Spiralarme (logarithmische Spirale)
        const arm = Math.floor(Math.random() * 3)
        const r = 0.9 + Math.pow(Math.random(), 0.85) * 12
        const a = (arm / 3) * Math.PI * 2 + Math.log(r) * 2.1 + (gauss() * (0.22 + 0.05 * r)) / Math.max(1, r * 0.35)
        const spread = 0.25 * (0.4 + r * 0.06)
        const xx = Math.cos(a) * r + gauss() * spread
        const zz = Math.sin(a) * r + gauss() * spread
        const y = gauss() * 0.12 * (1 - r / 14)
        const t = Math.min(1, r / 11)
        let c = mix(mix(warm, blue, Math.min(1, t * 1.6)), violet, Math.max(0, t - 0.55) * 1.6)
        if (Math.random() < 0.035) c = pink
        put([xx, y, zz], c, 0.05 + Math.random() * 0.1 + (Math.random() < 0.02 ? 0.18 : 0), 0)
      } else {
        // Halo: verstreute ältere Sterne
        const r = 2 + Math.random() * 14
        const a = Math.random() * Math.PI * 2
        put([Math.cos(a) * r, gauss() * 1.6, Math.sin(a) * r], mix(warm, [1, 1, 1], 0.5), 0.05 + Math.random() * 0.05, 0)
      }
    }
    for (let n = 0; n < nSky; n++) {
      // ferner Sternenhimmel auf einer großen Kugel
      const u = Math.random() * 2 - 1
      const a = Math.random() * Math.PI * 2
      const s = Math.sqrt(1 - u * u)
      const R = 120
      const m = Math.pow(Math.random(), 7)
      put([Math.cos(a) * s * R, u * R, Math.sin(a) * s * R], m > 0.5 ? [1, 0.92, 0.8] : Math.random() < 0.3 ? [0.75, 0.82, 1] : [0.92, 0.94, 1], 0.7 + m * 2.4, 1)
    }
    const nebCols: V3[] = [
      [0.55, 0.35, 1],
      [0.2, 0.55, 0.85],
      [1, 0.45, 0.7],
      [0.35, 0.8, 0.75],
      [1, 0.75, 0.45],
    ]
    for (let n = 0; n < nNeb; n++) {
      // Nebelschwaden: in der Galaxie und weit draußen
      const inner = n < 14
      const r = inner ? 2 + Math.random() * 9 : 40 + Math.random() * 30
      const a = Math.random() * Math.PI * 2
      put([Math.cos(a) * r, inner ? gauss() * 0.3 : gauss() * 18, Math.sin(a) * r], nebCols[n % nebCols.length], inner ? 4 + Math.random() * 5 : 30 + Math.random() * 30, 2)
    }
    for (let n = 0; n < nHaze; n++) {
      // leuchtender Staub entlang der Arme – macht die Spirale weich und dicht
      const arm = n % 3
      const r = 1.6 + Math.pow(Math.random(), 0.9) * 11
      const a = (arm / 3) * Math.PI * 2 + Math.log(r) * 2.1 + gauss() * 0.12
      const t = Math.min(1, r / 11)
      const c = Math.random() < 0.12 ? pink : mix(mix(warm, blue, Math.min(1, t * 1.5)), violet, Math.max(0, t - 0.5) * 1.4)
      put([Math.cos(a) * r + gauss() * 0.3, gauss() * 0.08, Math.sin(a) * r + gauss() * 0.3], c, 1.4 + Math.random() * 1.8, 3)
    }
    // warmes Kernleuchten
    put([0, 0, 0], [1, 0.82, 0.55], 9, 3)
    put([0, 0, 0], [1, 0.9, 0.72], 3.6, 3)
    this.count = i
    const attr = (name: string, data: Float32Array, n: number) => {
      const l = gl.getAttribLocation(p, name)
      if (l < 0) return
      const b = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, b)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
      gl.enableVertexAttribArray(l)
      gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0)
    }
    attr('aPos', pos, 3)
    attr('aColor', col, 3)
    attr('aSize', size, 1)
    attr('aSeed', seed, 1)
    attr('aKind', kind, 1)
    for (const u of ['uView', 'uProj', 'uTime', 'uPixel', 'uScale']) this.loc[u] = gl.getUniformLocation(p, u)
    gl.disable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    gl.clearColor(0.016, 0.022, 0.045, 1)
  }

  setData(stars: GStar[], items: GItem[]) {
    const sorted = [...stars].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    const n = sorted.length
    this.stars = sorted.map((s, i) => {
      // eigene Sterne liegen auf den Spiralarmen
      const arm = i % 3
      const r = 3 + 8 * Math.sqrt((i + 1) / (n + 1))
      const a = (arm / 3) * Math.PI * 2 + Math.log(r) * 2.1 + 0.25
      const y = ((i * 7) % 5) / 5 - 0.4
      const p: V3 = [Math.cos(a) * r, y * 0.6, Math.sin(a) * r]
      // geneigte Mondbahn
      const tilt = 0.4 + (i % 4) * 0.25
      const rot = i * 1.3
      const u: V3 = [Math.cos(rot), 0, Math.sin(rot)]
      const v: V3 = [-Math.sin(rot) * Math.cos(tilt), Math.sin(tilt), Math.cos(rot) * Math.cos(tilt)]
      return { s, p, r: 0.22 + Math.min(0.28, Math.sqrt(s.count) * 0.06), u, v, speed: (i % 2 ? 1 : -1) * (0.25 + (i % 3) * 0.08), col: hexRgb(s.color) }
    })
    this.items = items
    if (!this.focusKey) this.overview(true)
    this.start()
  }

  private overview(instant = false) {
    // so weit weg, dass die ganze Spirale ins Bild passt (Hochformat darf seitlich anschneiden)
    const t = Math.tan(FOV / 2)
    const aspect = this.w / this.h
    const dist = Math.max(11.5 / (t * Math.max(aspect, 0.72)), 8 / t) * (this.interactive ? (aspect > 1 ? 1.65 : 1.4) : 1.35)
    Object.assign(this.goal, { tx: 0, ty: 0, tz: 0, dist, pitch: 0.62 })
    if (instant) Object.assign(this.cam, this.goal)
  }

  focus(key: string | null) {
    this.focusKey = key
    const p = key ? this.stars.find((x) => x.s.key === key) : null
    if (p) {
      // so nah ranfliegen, dass alle Monde mit Abstand in den freien Bereich passen
      const n = this.items.filter((i) => i.star === key).length
      const maxR = n ? orbit(p.r, n - 1) + 0.15 : p.r + 1
      const avail = Math.max(160, Math.min(this.w - this.inset.right, this.h - this.inset.top - this.inset.bottom))
      const dist = Math.max(3.2, (this.h * maxR) / (2 * Math.tan(FOV / 2) * 0.4 * avail))
      Object.assign(this.goal, { tx: p.p[0], ty: p.p[1], tz: p.p[2], dist, pitch: 0.42 })
    } else this.overview()
    this.lastInput = performance.now()
    this.start()
  }

  /** Bereiche, die von Leisten/Panels verdeckt sind – der Fokus rückt in die freie Fläche */
  setInset(i: { top?: number; right?: number; bottom?: number }) {
    const next = { top: i.top ?? 0, right: i.right ?? 0, bottom: i.bottom ?? 0 }
    if (next.top === this.inset.top && next.right === this.inset.right && next.bottom === this.inset.bottom) return
    this.inset = next
    if (this.focusKey) {
      const keep = this.lastInput
      this.focus(this.focusKey)
      this.lastInput = keep
    }
    this.start()
  }

  setPaused(p: boolean) {
    this.paused = p
    this.start()
  }

  private onVis = () => {
    if (!document.hidden) {
      this.last = performance.now()
      this.start()
    }
  }

  destroy() {
    document.removeEventListener('visibilitychange', this.onVis)
    cancelAnimationFrame(this.raf)
    this.ro.disconnect()
    this.io.disconnect()
    this.gl?.getExtension('WEBGL_lose_context')?.loseContext()
    this.cv.remove()
    this.ov.remove()
  }

  private resize() {
    const r = this.host.getBoundingClientRect()
    this.w = Math.max(1, r.width)
    this.h = Math.max(1, r.height)
    this.dpr = Math.min(window.devicePixelRatio || 1, this.interactive ? 2 : 1.5)
    for (const c of [this.cv, this.ov]) {
      c.width = Math.round(this.w * this.dpr)
      c.height = Math.round(this.h * this.dpr)
    }
    this.gl?.viewport(0, 0, this.cv.width, this.cv.height)
    if (!this.focusKey) this.overview(true)
    this.start()
  }

  private start() {
    if (!this.raf && this.visible && !this.paused && !document.hidden) {
      this.last = performance.now()
      this.raf = requestAnimationFrame(this.frame)
    }
  }

  private frame = (now: number) => {
    this.raf = 0
    if (!this.visible || this.paused || document.hidden) return
    this.raf = requestAnimationFrame(this.frame)
    if (!this.interactive) {
      this.skip = !this.skip
      if (this.skip) return
    }
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    this.step(dt, now)
    this.render((now - this.t0) / 1000, now)
  }

  /** Kamera: Schwung, sanftes Nachführen, langsames Kreisen im Leerlauf */
  private step(dt: number, now: number) {
    const idle = now - this.lastInput > 2500 && !this.pointers.size
    if (idle) this.goal.yaw += dt * (this.focusKey ? 0.12 : this.interactive ? 0.035 : 0.06)
    if (this.vel.yaw || this.vel.pitch) {
      this.goal.yaw += this.vel.yaw * dt
      this.goal.pitch = Math.max(0.08, Math.min(1.45, this.goal.pitch + this.vel.pitch * dt))
      const damp = Math.exp(-dt * 3.2)
      this.vel.yaw *= damp
      this.vel.pitch *= damp
      if (Math.abs(this.vel.yaw) < 0.002) this.vel.yaw = 0
      if (Math.abs(this.vel.pitch) < 0.002) this.vel.pitch = 0
    }
    const k = 1 - Math.exp(-dt * (this.pointers.size ? 18 : 4.2))
    const c = this.cam
    const g = this.goal
    c.yaw += (g.yaw - c.yaw) * k
    c.pitch += (g.pitch - c.pitch) * k
    c.dist += (g.dist - c.dist) * k
    c.tx += (g.tx - c.tx) * k
    c.ty += (g.ty - c.ty) * k
    c.tz += (g.tz - c.tz) * k
    const eye: V3 = [c.tx + c.dist * Math.cos(c.pitch) * Math.sin(c.yaw), c.ty + c.dist * Math.sin(c.pitch), c.tz + c.dist * Math.cos(c.pitch) * Math.cos(c.yaw)]
    this.proj = perspective(FOV, this.w / this.h, 0.1, 400)
    // Bildmitte in die freie Fläche schieben (nur im Fokus)
    const on = this.focusKey ? 1 : 0
    const sx = on * (-this.inset.right / this.w)
    const sy = on * ((this.inset.bottom - this.inset.top) / this.h)
    this.shift.x += (sx - this.shift.x) * k
    this.shift.y += (sy - this.shift.y) * k
    this.proj[8] = -this.shift.x
    this.proj[9] = -this.shift.y
    this.view = lookAt(eye, [c.tx, c.ty, c.tz])
    this.pv = mul(this.proj, this.view)
  }

  private project(p: V3): { x: number; y: number; z: number } | null {
    const m = this.pv
    const cx = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]
    const cy = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]
    const cw = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]
    if (cw < 0.15) return null
    return { x: ((cx / cw + 1) / 2) * this.w, y: ((1 - cy / cw) / 2) * this.h, z: cw }
  }

  private glow(c: V3) {
    const key = c.join()
    let g = this.glowCache.get(key)
    if (!g) {
      g = document.createElement('canvas')
      g.width = g.height = 128
      const x = g.getContext('2d')!
      const [r, gg, b] = c.map((v) => Math.round(v * 255))
      const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64)
      gr.addColorStop(0, 'rgba(255,255,255,0.95)')
      gr.addColorStop(0.08, `rgba(${r},${gg},${b},0.8)`)
      gr.addColorStop(0.3, `rgba(${r},${gg},${b},0.2)`)
      gr.addColorStop(1, `rgba(${r},${gg},${b},0)`)
      x.fillStyle = gr
      x.fillRect(0, 0, 128, 128)
      this.glowCache.set(key, g)
    }
    return g
  }

  private render(t: number, now: number) {
    const gl = this.gl
    if (gl && this.prog) {
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniformMatrix4fv(this.loc.uView, false, this.view)
      gl.uniformMatrix4fv(this.loc.uProj, false, this.proj)
      gl.uniform1f(this.loc.uTime, t)
      gl.uniform1f(this.loc.uPixel, this.dpr)
      gl.uniform1f(this.loc.uScale, this.h / (2 * Math.tan(FOV / 2)))
      gl.drawArrays(gl.POINTS, 0, this.count)
    }
    const x = this.x
    const { w, h } = this
    x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    x.clearRect(0, 0, w, h)
    if (!gl) {
      x.fillStyle = '#05070d'
      x.fillRect(0, 0, w, h)
    }
    this.drawShots(now)

    const byStar = new Map<string, GItem[]>()
    for (const it of this.items) {
      const l = byStar.get(it.star)
      if (l) l.push(it)
      else byStar.set(it.star, [it])
    }
    this.screenItems = []
    this.screenStars = []
    const focused = this.focusKey
    const unitAt = (z: number) => this.h / (2 * Math.tan(FOV / 2) * z)
    const drawn: { z: number; fn: () => void }[] = []
    // Namen dürfen sich nicht überlappen: vorne liegende (und markierte) gewinnen
    const hidden = new Set<string>()
    const boxes: [number, number, number, number][] = []
    const fsBase = this.interactive ? 12.5 : 10.5
    this.stars
      .map((st) => ({ st, sp: this.project(st.p) }))
      .filter((o) => o.sp)
      .sort((a, b) => Number(b.st.s.key === this.hover || b.st.s.key === focused) - Number(a.st.s.key === this.hover || a.st.s.key === focused) || a.sp!.z - b.sp!.z)
      .forEach(({ st, sp }) => {
        const R = Math.max(3, Math.min(24, st.r * unitAt(sp!.z)))
        const bw = st.s.name.length * fsBase * 0.58 + 8
        const bh = this.interactive && st.s.count ? fsBase * 2.3 : fsBase * 1.3
        const bx = sp!.x - bw / 2
        const by = sp!.y + R * 1.4 + 4
        if (boxes.some(([x0, y0, w0, h0]) => bx < x0 + w0 && bx + bw > x0 && by < y0 + h0 && by + bh > y0)) hidden.add(st.s.key)
        else boxes.push([bx, by, bw, bh])
      })
    for (const st of this.stars) {
      const sp = this.project(st.p)
      if (!sp) continue
      const fade = focused && focused !== st.s.key ? 0.28 : st.s.dim ? 0.6 : 1
      const list = byStar.get(st.s.key) ?? []
      const near = focused === st.s.key
      const unit = unitAt(sp.z)
      const [r, g, b] = st.col.map((v) => Math.round(v * 255))
      // Monde (Einträge): eine Scheibe, die sich als Ganzes dreht – so stoßen sie nie zusammen.
      // Im Fokus dreht sich die Scheibe zur Kamera, damit alle Monde mit Abstand sichtbar sind.
      const f0 = this.face.get(st.s.key) ?? 0
      const f = f0 + ((near ? 1 : 0) - f0) * 0.08
      this.face.set(st.s.key, f)
      const right: V3 = [this.view[0], this.view[4], this.view[8]]
      const up: V3 = [this.view[1], this.view[5], this.view[9]]
      const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
      const U = mix(st.u, dot(st.u, right) < 0 ? (right.map((v) => -v) as V3) : right, f)
      const Vv = mix(st.v, dot(st.v, up) < 0 ? (up.map((v) => -v) as V3) : up, f)
      const spin = t * st.speed * (near ? 0.12 : 0.35)
      list.forEach((it, k) => {
        const rr = orbit(st.r, k)
        const a = k * GOLD + spin
        const ca = Math.cos(a)
        const sa = Math.sin(a)
        const q: V3 = [st.p[0] + (U[0] * ca + Vv[0] * sa) * rr, st.p[1] + (U[1] * ca + Vv[1] * sa) * rr, st.p[2] + (U[2] * ca + Vv[2] * sa) * rr]
        const ip = this.project(q)
        if (!ip) return
        const ir = Math.max(1.4, (near ? 0.1 : 0.07) * unitAt(ip.z))
        this.screenItems.push({ id: it.id, star: st.s.key, x: ip.x, y: ip.y, r: Math.max(ir * 1.35, 16) })
        drawn.push({
          z: ip.z,
          fn: () => {
            x.globalAlpha = fade
            if (unit * rr > 16) {
              x.strokeStyle = `rgba(${r},${g},${b},${near ? 0.22 : 0.1})`
              x.lineWidth = 0.7
              x.beginPath()
              x.moveTo(sp.x, sp.y)
              x.lineTo(ip.x, ip.y)
              x.stroke()
            }
            if (it.kind === 'foto' && it.fileId && ir > 4.5) {
              const bmp = thumb(it.fileId)
              if (bmp) {
                const side = Math.min(bmp.width, bmp.height)
                x.save()
                x.beginPath()
                x.arc(ip.x, ip.y, ir, 0, Math.PI * 2)
                x.clip()
                x.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, ip.x - ir, ip.y - ir, ir * 2, ir * 2)
                // seitliches Licht – wirkt wie eine kleine Kugel
                const sh = x.createRadialGradient(ip.x - ir * 0.4, ip.y - ir * 0.4, ir * 0.1, ip.x, ip.y, ir * 1.1)
                sh.addColorStop(0, 'rgba(255,255,255,0.18)')
                sh.addColorStop(0.6, 'rgba(0,0,0,0)')
                sh.addColorStop(1, 'rgba(0,0,0,0.45)')
                x.fillStyle = sh
                x.fillRect(ip.x - ir, ip.y - ir, ir * 2, ir * 2)
                x.restore()
                x.strokeStyle = `rgba(${r},${g},${b},0.85)`
                x.lineWidth = 1.2
                x.beginPath()
                x.arc(ip.x, ip.y, ir, 0, Math.PI * 2)
                x.stroke()
                x.globalAlpha = 1
                return
              }
            }
            const gr = x.createRadialGradient(ip.x - ir * 0.35, ip.y - ir * 0.35, ir * 0.1, ip.x, ip.y, ir)
            const light = it.kind === 'notiz' ? '255,255,255' : `${Math.min(255, r + 70)},${Math.min(255, g + 70)},${Math.min(255, b + 70)}`
            gr.addColorStop(0, `rgba(${light},1)`)
            gr.addColorStop(0.7, `rgba(${r},${g},${b},0.95)`)
            gr.addColorStop(1, `rgba(${Math.round(r * 0.4)},${Math.round(g * 0.4)},${Math.round(b * 0.4)},0.95)`)
            x.fillStyle = gr
            x.beginPath()
            x.arc(ip.x, ip.y, ir, 0, Math.PI * 2)
            x.fill()
            if (it.kind === 'datei' && ir > 4) {
              x.strokeStyle = `rgba(${r},${g},${b},0.6)`
              x.lineWidth = 1
              x.beginPath()
              x.ellipse(ip.x, ip.y, ir * 1.8, ir * 0.55, -0.4, 0, Math.PI * 2)
              x.stroke()
            }
            x.globalAlpha = 1
          },
        })
      })
      // der Stern selbst
      const R = Math.max(3, Math.min(24, st.r * unit))
      this.screenStars.push({ key: st.s.key, x: sp.x, y: sp.y, r: Math.max(R * 1.6, 22) })
      drawn.push({
        z: sp.z,
        fn: () => {
          const pulse = 1 + Math.sin(t * 1.4 + st.p[0]) * 0.06
          const hot = this.hover === st.s.key || near
          x.globalAlpha = fade
          x.globalCompositeOperation = 'lighter'
          const gs = Math.min(260, R * 7 * pulse * (hot ? 1.25 : 1))
          x.drawImage(this.glow(st.col), sp.x - gs / 2, sp.y - gs / 2, gs, gs)
          // Beugungsstrahlen
          const sl = Math.min(120, R * (hot ? 6 : 4.2)) * pulse
          for (const [dx, dy, f] of [
            [1, 0, 1],
            [0, 1, 1],
            [0.707, 0.707, 0.45],
            [0.707, -0.707, 0.45],
          ] as const) {
            const L = sl * f
            const lg = x.createLinearGradient(sp.x - dx * L, sp.y - dy * L, sp.x + dx * L, sp.y + dy * L)
            lg.addColorStop(0, `rgba(${r},${g},${b},0)`)
            lg.addColorStop(0.5, `rgba(255,255,255,${0.55 * fade})`)
            lg.addColorStop(1, `rgba(${r},${g},${b},0)`)
            x.strokeStyle = lg
            x.lineWidth = Math.max(0.6, R * 0.08)
            x.beginPath()
            x.moveTo(sp.x - dx * L, sp.y - dy * L)
            x.lineTo(sp.x + dx * L, sp.y + dy * L)
            x.stroke()
          }
          x.globalCompositeOperation = 'source-over'
          if (near) {
            x.strokeStyle = `rgba(255,255,255,${0.3 + Math.sin(t * 3) * 0.12})`
            x.lineWidth = 1
            x.beginPath()
            x.arc(sp.x, sp.y, R * 1.9 + 6, 0, Math.PI * 2)
            x.stroke()
          }
          // Name
          const labelA = Math.max(0, Math.min(1, (60 - sp.z) / 30)) * fade
          if (labelA > 0.05 && !hidden.has(st.s.key) && (this.interactive || st.s.count > 0)) {
            const fs = this.interactive ? (hot ? 13.5 : 12.5) : 10.5
            x.globalAlpha = labelA
            x.textAlign = 'center'
            x.font = `600 ${fs}px Inter, system-ui, sans-serif`
            x.shadowColor = 'rgba(0,0,0,0.8)'
            x.shadowBlur = 6
            x.fillStyle = '#f1ece2'
            x.fillText(st.s.name, sp.x, sp.y + R * 1.4 + fs + 4)
            if (this.interactive && st.s.count) {
              x.font = `500 ${fs - 2}px Inter, system-ui, sans-serif`
              x.fillStyle = 'rgba(170,178,192,0.95)'
              x.fillText(`${st.s.count} ${st.s.count === 1 ? 'Eintrag' : 'Einträge'}`, sp.x, sp.y + R * 1.4 + fs * 2 + 6)
            }
            x.shadowBlur = 0
          }
          x.globalAlpha = 1
        },
      })
    }
    // von hinten nach vorne zeichnen
    drawn.sort((a, b) => b.z - a.z)
    for (const d of drawn) d.fn()
  }

  /** Sternschnuppen: immer wieder eine, manchmal zwei */
  private drawShots(now: number) {
    if (now > this.nextShot) {
      const n = Math.random() < 0.3 ? 2 : 1
      for (let i = 0; i < n; i++) {
        const fromLeft = Math.random() < 0.5
        const ang = (fromLeft ? 0.35 : Math.PI - 0.35) + (Math.random() - 0.5) * 0.4
        this.shots.push({ x: Math.random() * this.w, y: Math.random() * this.h * 0.55, dx: Math.cos(ang), dy: Math.sin(ang), len: 90 + Math.random() * 140, t0: now + i * 260, dur: 650 + Math.random() * 500 })
      }
      this.nextShot = now + (this.interactive ? 2600 : 4200) + Math.random() * 4500
    }
    const x = this.x
    this.shots = this.shots.filter((s) => now < s.t0 + s.dur)
    for (const s of this.shots) {
      const k = (now - s.t0) / s.dur
      if (k < 0) continue
      const travel = (this.w * 0.35 + s.len) * k
      const hx = s.x + s.dx * travel
      const hy = s.y + s.dy * travel
      const a = Math.sin(Math.PI * k)
      const g = x.createLinearGradient(hx, hy, hx - s.dx * s.len, hy - s.dy * s.len)
      g.addColorStop(0, `rgba(255,250,240,${0.9 * a})`)
      g.addColorStop(0.3, `rgba(200,215,255,${0.35 * a})`)
      g.addColorStop(1, 'rgba(200,215,255,0)')
      x.strokeStyle = g
      x.lineWidth = 1.4
      x.lineCap = 'round'
      x.beginPath()
      x.moveTo(hx, hy)
      x.lineTo(hx - s.dx * s.len, hy - s.dy * s.len)
      x.stroke()
      x.fillStyle = `rgba(255,255,255,${a})`
      x.beginPath()
      x.arc(hx, hy, 1.4, 0, Math.PI * 2)
      x.fill()
    }
  }

  /* ---------- Bedienung (große Ansicht) ---------- */
  private hit(px: number, py: number) {
    let best: { kind: 'item' | 'star'; id: string; d: number } | null = null
    for (const i of this.screenItems) {
      // Einträge sind erst antippbar, wenn ihr Stern geöffnet ist – vorher öffnet ein Tipp immer den Stern
      if (i.star !== this.focusKey) continue
      const d = Math.hypot(i.x - px, i.y - py)
      if (d < i.r && (!best || d < best.d)) best = { kind: 'item', id: i.id, d }
    }
    if (best) return best
    for (const s of this.screenStars) {
      const d = Math.hypot(s.x - px, s.y - py)
      if (d < s.r && (!best || d < best.d)) best = { kind: 'star', id: s.key, d }
    }
    if (best) return best
    // Mond eines anderen Sterns getroffen → diesen Stern öffnen
    for (const i of this.screenItems) {
      const d = Math.hypot(i.x - px, i.y - py)
      if (d < i.r && (!best || d < best.d)) best = { kind: 'star', id: i.star, d }
    }
    return best
  }

  private zoom(f: number) {
    this.goal.dist = Math.max(2.2, Math.min(70, this.goal.dist * f))
    this.lastInput = performance.now()
    this.start()
  }

  private bind() {
    const c = this.ov
    c.style.touchAction = 'none'
    const rel = (e: PointerEvent | MouseEvent) => {
      const r = c.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    c.addEventListener('pointerdown', (e) => {
      c.setPointerCapture(e.pointerId)
      const p = rel(e)
      this.pointers.set(e.pointerId, p)
      this.vel = { yaw: 0, pitch: 0 }
      if (this.pointers.size === 1) this.down = { x: p.x, y: p.y, t: Date.now(), moved: 0 }
      this.lastInput = performance.now()
    })
    c.addEventListener('pointermove', (e) => {
      const p = rel(e)
      const prev = this.pointers.get(e.pointerId)
      if (!prev) {
        // Maus ohne Taste: Stern unter dem Zeiger hervorheben
        const h = this.hit(p.x, p.y)
        c.style.cursor = h ? 'pointer' : 'grab'
        this.hover = h?.kind === 'star' ? h.id : null
        return
      }
      if (this.pointers.size === 1) {
        const dx = p.x - prev.x
        const dy = p.y - prev.y
        const k = 3.2 / Math.max(this.h, 320)
        this.goal.yaw -= dx * k
        this.goal.pitch = Math.max(0.08, Math.min(1.45, this.goal.pitch + dy * k))
        this.vel = { yaw: (-dx * k) / 0.016, pitch: (dy * k) / 0.016 }
        if (this.down) this.down.moved += Math.hypot(dx, dy)
      } else if (this.pointers.size === 2) {
        const [a0, b0] = [...this.pointers.values()]
        const [a, b] = [...this.pointers.entries()].map(([id, q]) => (id === e.pointerId ? p : q))
        const d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y)
        const d1 = Math.hypot(a.x - b.x, a.y - b.y)
        if (d0 > 0 && d1 > 0) this.goal.dist = Math.max(2.2, Math.min(70, this.goal.dist * (d0 / d1)))
        this.vel = { yaw: 0, pitch: 0 }
        if (this.down) this.down.moved = 99
      }
      this.pointers.set(e.pointerId, p)
      this.lastInput = performance.now()
      this.start()
    })
    const up = (e: PointerEvent) => {
      this.pointers.delete(e.pointerId)
      this.lastInput = performance.now()
      if (this.pointers.size === 0 && this.down) {
        const d = this.down
        this.down = null
        if (d.moved < 8 && Date.now() - d.t < 450) {
          this.vel = { yaw: 0, pitch: 0 }
          const now = Date.now()
          const h = this.hit(d.x, d.y)
          if (!h && now - this.lastTap < 320) this.zoom(0.6)
          else if (h?.kind === 'item') this.onItem(h.id)
          else this.onStar(h ? h.id : null)
          this.lastTap = now
        }
      }
    }
    c.addEventListener('pointerup', up)
    c.addEventListener('pointercancel', up)
    c.addEventListener('pointerleave', () => {
      if (!this.pointers.size) this.hover = null
    })
    c.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        this.zoom(Math.exp(e.deltaY * 0.0012))
      },
      { passive: false },
    )
  }
}
