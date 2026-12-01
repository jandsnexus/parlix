/* Futuristischer Auftakt: tausende Lichtpunkte strömen spiralförmig aus dem
 * Raum herein, formen die Parlix-Kugel samt Umlaufring, eine Lichtwelle läuft
 * über die Oberfläche. Direkt mit WebGL (früher Three.js) – gleiches Bild,
 * aber rund 130 KB weniger zu laden. */

export interface IntroGL {
  /** Zeitpunkt (ms), ab dem die Kugel vollständig geformt ist */
  formed: number
  /** Kamera so einstellen, dass die Kugel auf dem Bildschirm `px` Pixel Radius hat */
  setRadiusPx(px: number): void
  fadeOut(ms: number): void
  dispose(): void
}

const VERT = /* glsl */ `
  uniform mat4 projectionMatrix;
  uniform mat4 modelViewMatrix;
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
  precision mediump float;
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

function perspective(fovDeg: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan((fovDeg * Math.PI) / 360)
  const nf = 1 / (near - far)
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0])
}

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)

export function startIntroGL(canvas: HTMLCanvasElement, opts: { small: boolean }): IntroGL | null {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const W = window.innerWidth
  const H = window.innerHeight
  canvas.width = Math.round(W * dpr)
  canvas.height = Math.round(H * dpr)
  gl.viewport(0, 0, canvas.width, canvas.height)

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)!
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null
  }
  const vs = compile(gl.VERTEX_SHADER, VERT)
  const fs = compile(gl.FRAGMENT_SHADER, FRAG)
  if (!vs || !fs) return null
  const prog = gl.createProgram()!
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)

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
  const buffers: WebGLBuffer[] = []
  const attr = (name: string, data: Float32Array, n: number) => {
    const loc = gl.getAttribLocation(prog, name)
    if (loc < 0) return
    const buf = gl.createBuffer()!
    buffers.push(buf)
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0)
  }
  attr('aStart', start, 3)
  attr('aTarget', target, 3)
  attr('aDelay', delay, 1)
  attr('aSize', size, 1)
  attr('aSeed', seed, 1)
  const U = (n: string) => gl.getUniformLocation(prog, n)
  const u = { time: U('uTime'), form: U('uForm'), pulse: U('uPulse'), pixel: U('uPixel'), rot: U('uRot'), unit: U('uUnit'), cam: U('uCam'), fade: U('uFade'), color: U('uColor'), hot: U('uHot'), proj: U('projectionMatrix'), mv: U('modelViewMatrix') }
  const FOV = 36
  gl.uniformMatrix4fv(u.proj, false, perspective(FOV, W / H, 0.1, 100))
  gl.uniform1f(u.pixel, dpr)
  gl.uniform3fv(u.color, hex('#e4d3b4'))
  gl.uniform3fv(u.hot, hex('#fff6e4'))
  gl.uniform1f(u.unit, 1)
  gl.uniform1f(u.fade, 1)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
  gl.disable(gl.DEPTH_TEST)
  gl.clearColor(0, 0, 0, 0)

  const T_FORM = 1350
  const T_PULSE = 1400
  const t0 = performance.now()
  let raf = 0
  let camZ = 9
  let camGoal = 4.6
  let fade: { from: number; ms: number } | null = null
  const mv = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -9, 1])
  const loop = (now: number) => {
    const t = now - t0
    gl.uniform1f(u.time, t / 1000)
    gl.uniform1f(u.form, Math.min(1, t / T_FORM))
    gl.uniform1f(u.rot, 0.9 + (t / 1000) * 0.55 + (1 - Math.min(1, t / T_FORM)) * 1.2)
    gl.uniform1f(u.pulse, t > T_PULSE ? Math.min(1, (t - T_PULSE) / 700) : 0)
    camZ += (camGoal - camZ) * 0.06
    mv[14] = -camZ
    gl.uniformMatrix4fv(u.mv, false, mv)
    gl.uniform1f(u.cam, camGoal)
    if (fade) gl.uniform1f(u.fade, Math.max(0, 1 - (now - fade.from) / fade.ms))
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.POINTS, 0, N)
    raf = requestAnimationFrame(loop)
  }
  raf = requestAnimationFrame(loop)

  return {
    formed: T_FORM,
    setRadiusPx(px: number) {
      const tanHalf = Math.tan(((FOV / 2) * Math.PI) / 180)
      camGoal = H / 2 / (px * tanHalf)
      camZ = camGoal * 1.55
      // Punktgröße an die Kugelgröße koppeln (Pixel pro 100 px Radius)
      gl.uniform1f(u.unit, (px / 100) * 1.3)
    },
    fadeOut(ms: number) {
      fade = { from: performance.now(), ms }
    },
    dispose() {
      cancelAnimationFrame(raf)
      buffers.forEach((b) => gl.deleteBuffer(b))
      gl.deleteProgram(prog)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
