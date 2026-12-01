/* Futuristischer Auftakt (Three.js): tausende Lichtpunkte strömen spiralförmig
 * aus dem Raum herein, formen die Parlix-Kugel samt Umlaufring, eine
 * Lichtwelle läuft über die Oberfläche. Wird nur für den Auftakt geladen. */
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, PerspectiveCamera, Points, Scene, ShaderMaterial, WebGLRenderer } from 'three'

export interface IntroGL {
  /** Zeitpunkt (ms), ab dem die Kugel vollständig geformt ist */
  formed: number
  /** Kamera so einstellen, dass die Kugel auf dem Bildschirm `px` Pixel Radius hat */
  setRadiusPx(px: number): void
  fadeOut(ms: number): void
  dispose(): void
}

const VERT = /* glsl */ `
  attribute vec3 aStart;
  attribute vec3 aTarget;
  attribute float aDelay;
  attribute float aSize;
  attribute float aSeed;
  uniform float uTime;
  uniform float uForm;
  uniform float uPulse;
  uniform float uPixel;
  uniform float uRot;
  uniform float uUnit;
  uniform float uCam;
  varying float vAlpha;
  varying float vHot;
  float ease(float x) { x = clamp(x, 0.0, 1.0); return 1.0 - pow(1.0 - x, 3.0); }
  vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
  vec3 rotX(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
  void main() {
    float k = ease((uForm - aDelay) / 0.62);
    // Spiralflug: je weiter weg, desto stärker gedreht
    vec3 start = rotY(aStart, (1.0 - k) * (2.6 + aSeed * 1.4));
    vec3 p = mix(start, aTarget, k);
    // leises Flimmern der fertigen Kugel
    p += normalize(aTarget + 0.0001) * sin(uTime * 2.0 + aSeed * 40.0) * 0.006 * k;
    p = rotX(rotY(p, uRot), -0.32);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    // Lichtwelle von oben nach unten über die Kugel
    float wave = exp(-pow((p.y - (1.3 - uPulse * 2.8)) * 5.0, 2.0)) * step(0.001, uPulse) * step(uPulse, 0.999);
    vHot = wave * 0.75;
    float depth = clamp((p.z + 1.2) / 2.4, 0.0, 1.0);
    vAlpha = mix(0.4, 1.0, depth) * mix(0.7, 1.0, k);
    gl_PointSize = aSize * uPixel * uUnit * (1.0 + wave * 0.7) * (uCam / -mv.z);
  }
`

const FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uHot;
  uniform float uFade;
  varying float vAlpha;
  varying float vHot;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float a = smoothstep(0.5, 0.0, d);
    a = pow(a, 1.6);
    vec3 col = mix(uColor, uHot, clamp(vHot, 0.0, 1.0));
    gl_FragColor = vec4(col, a * vAlpha * uFade * (0.62 + vHot * 0.5));
  }
`

export function startIntroGL(canvas: HTMLCanvasElement, opts: { small: boolean }): IntroGL | null {
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' })
  } catch {
    return null
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  renderer.setPixelRatio(dpr)
  renderer.setSize(window.innerWidth, window.innerHeight, false)
  renderer.setClearColor(0x000000, 0)

  const scene = new Scene()
  const camera = new PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 100)
  camera.position.set(0, 0, 9)

  const N = opts.small ? 5200 : 9000
  const start = new Float32Array(N * 3)
  const target = new Float32Array(N * 3)
  const delay = new Float32Array(N)
  const size = new Float32Array(N)
  const seed = new Float32Array(N)
  const ga = Math.PI * (3 - Math.sqrt(5))
  const nSurf = Math.floor(N * 0.72)
  const nRing = Math.floor(N * 0.14)
  for (let i = 0; i < N; i++) {
    let tx: number, ty: number, tz: number
    if (i < nSurf) {
      // Kugeloberfläche (Fibonacci) mit feiner Streuung
      const y = 1 - (i / (nSurf - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const th = ga * i
      const j = 1 + (Math.random() - 0.5) * 0.02
      tx = Math.cos(th) * r * j
      ty = y * j
      tz = Math.sin(th) * r * j
    } else if (i < nSurf + nRing) {
      // schmaler Umlaufring
      const a = Math.random() * Math.PI * 2
      const rr = 1.42 + Math.random() * 0.16 + (Math.random() < 0.3 ? 0.12 : 0)
      tx = Math.cos(a) * rr
      ty = (Math.random() - 0.5) * 0.02
      tz = Math.sin(a) * rr
      // Ring leicht geneigt
      const t = 0.42
      const y2 = ty * Math.cos(t) - tz * Math.sin(t)
      const z2 = ty * Math.sin(t) + tz * Math.cos(t)
      ty = y2
      tz = z2
    } else {
      // leuchtender Kern
      const u = Math.random()
      const v = Math.random()
      const th = u * Math.PI * 2
      const ph = Math.acos(2 * v - 1)
      const r = Math.pow(Math.random(), 1.8) * 0.85
      tx = r * Math.sin(ph) * Math.cos(th)
      ty = r * Math.cos(ph)
      tz = r * Math.sin(ph) * Math.sin(th)
    }
    target.set([tx, ty, tz], i * 3)
    // Start: flache Galaxie-Scheibe weit draußen
    const a = Math.random() * Math.PI * 2
    const R = 4 + Math.pow(Math.random(), 0.6) * 9
    start.set([Math.cos(a) * R, (Math.random() - 0.5) * 2.2, Math.sin(a) * R - 2], i * 3)
    delay[i] = Math.random() * 0.38
    size[i] = i < nSurf ? 1.4 + Math.random() * 2.2 : i < nSurf + nRing ? 0.9 + Math.random() * 1.4 : 0.8 + Math.random() * 1.2
    if (Math.random() < 0.035) size[i] *= 2.4
    seed[i] = Math.random()
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new BufferAttribute(target, 3))
  geo.setAttribute('aStart', new BufferAttribute(start, 3))
  geo.setAttribute('aTarget', new BufferAttribute(target, 3))
  geo.setAttribute('aDelay', new BufferAttribute(delay, 1))
  geo.setAttribute('aSize', new BufferAttribute(size, 1))
  geo.setAttribute('aSeed', new BufferAttribute(seed, 1))
  const mat = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uForm: { value: 0 },
      uPulse: { value: 0 },
      uPixel: { value: dpr },
      uRot: { value: 0 },
      uUnit: { value: 1 },
      uCam: { value: 9 },
      uFade: { value: 1 },
      uColor: { value: new Color('#e4d3b4') },
      uHot: { value: new Color('#fff6e4') },
    },
  })
  const pts = new Points(geo, mat)
  scene.add(pts)

  const T_FORM = 1350
  const T_PULSE = 1400
  const t0 = performance.now()
  let raf = 0
  let camZ = 9
  let camGoal = 4.6
  let fade: { from: number; ms: number } | null = null
  const loop = (now: number) => {
    const t = now - t0
    const u = mat.uniforms
    u.uTime.value = t / 1000
    u.uForm.value = Math.min(1, t / T_FORM)
    u.uRot.value = 0.9 + (t / 1000) * 0.55 + (1 - Math.min(1, t / T_FORM)) * 1.2
    u.uPulse.value = t > T_PULSE ? Math.min(1, (t - T_PULSE) / 700) : 0
    camZ += (camGoal - camZ) * 0.06
    camera.position.z = camZ
    u.uCam.value = camGoal
    if (fade) u.uFade.value = Math.max(0, 1 - (now - fade.from) / fade.ms)
    renderer.render(scene, camera)
    raf = requestAnimationFrame(loop)
  }
  raf = requestAnimationFrame(loop)

  return {
    formed: T_FORM,
    setRadiusPx(px: number) {
      const h = window.innerHeight
      const tanHalf = Math.tan(((camera.fov / 2) * Math.PI) / 180)
      camGoal = h / 2 / (px * tanHalf)
      camZ = camGoal * 1.55
      // Punktgröße an die Kugelgröße koppeln (Pixel pro 100 px Radius)
      mat.uniforms.uUnit.value = (px / 100) * 1.3
    },
    fadeOut(ms: number) {
      fade = { from: performance.now(), ms }
    },
    dispose() {
      cancelAnimationFrame(raf)
      geo.dispose()
      mat.dispose()
      renderer.dispose()
      renderer.forceContextLoss?.()
    },
  }
}
