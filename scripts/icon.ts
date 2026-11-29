import { SphereRenderer, buildGraph } from '../src/lib/sphere'

/*
 * Rendert das App-Icon: die Parlix-Kugel auf dunkelblauem Grund.
 * URL-Parameter: size (px), pad (Anteil Rand, für maskable Icons größer), bg=0 für transparent, t (Zeit), intro (0..1)
 */
const q = new URLSearchParams(location.search)
const size = Number(q.get('size') ?? 1024)
const pad = Number(q.get('pad') ?? 0.06)
const bg = q.get('bg') !== '0'
const t = Number(q.get('t') ?? 3.2)
const detailName = q.get('detail') ?? 'icon'

const details = {
  icon: { surface: 300, inner: 110, line: 1.9, node: 1.6 },
  hero: { surface: 820, inner: 300 },
}
const detail = details[detailName as keyof typeof details] ?? details.icon

const host = document.getElementById('icon')!
host.style.width = host.style.height = `${size}px`
if (bg) {
  host.style.background = 'radial-gradient(circle at 50% 42%, #0f2a55 0%, #081a3a 45%, #050f24 100%)'
}
const canvas = document.createElement('canvas')
canvas.style.width = canvas.style.height = `${size}px`
host.appendChild(canvas)

const r = new SphereRenderer(canvas, buildGraph(detail), detail)
r.setColors({ r: 125, g: 211, b: 252 }, { r: 224, g: 247, b: 255 })
r.rings = q.get('rings') !== '0'
r.radius = Number(q.get('radius') ?? 0.3)
r.resize(size, size, 1)
r.draw(t, Number(q.get('intro') ?? 1), 0, 1)
document.body.dataset.ready = '1'
