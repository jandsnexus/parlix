import { useEffect, useMemo, useState } from 'react'

/** Das Parlix-Logo: eine Kugel aus verbundenen Knoten – wie ein Wissensgraph. */

interface Graph {
  pts: [number, number, number][]
  edges: [number, number, boolean][]
  hubs: Set<number>
}

function buildGraph(n: number): Graph {
  const pts: [number, number, number][] = []
  const g = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const t = g * i + Math.sin(i * 1.7) * 0.12
    pts.push([Math.cos(t) * r, y, Math.sin(t) * r])
  }
  const seen = new Set<string>()
  const edges: [number, number, boolean][] = []
  const add = (i: number, j: number, far: boolean) => {
    const k = i < j ? `${i}-${j}` : `${j}-${i}`
    if (seen.has(k)) return
    seen.add(k)
    edges.push([i, j, far])
  }
  for (let i = 0; i < n; i++) {
    const d = pts
      .map((p, j) => [(p[0] - pts[i][0]) ** 2 + (p[1] - pts[i][1]) ** 2 + (p[2] - pts[i][2]) ** 2, j] as const)
      .filter(([, j]) => j !== i)
      .sort((a, b) => a[0] - b[0])
    const k = i % 4 === 0 ? 4 : 3
    for (let m = 0; m < k; m++) add(i, d[m][1], false)
  }
  for (let i = 0; i < n; i += 9) add(i, (i * 37 + 53) % n, true)
  const hubs = new Set<number>()
  for (let i = 0; i < n; i += 13) hubs.add(i)
  return { pts, edges, hubs }
}

export function SphereMark({
  size = 40,
  nodes = 90,
  animate = false,
  rings = false,
}: {
  size?: number
  nodes?: number
  animate?: boolean
  rings?: boolean
}) {
  const graph = useMemo(() => buildGraph(nodes), [nodes])
  const [angle, setAngle] = useState(0.6)

  useEffect(() => {
    if (!animate) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      setAngle((a) => a + (now - last) * 0.00018)
      last = now
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [animate])

  const tilt = 0.38
  const ct = Math.cos(tilt)
  const st = Math.sin(tilt)
  const ca = Math.cos(angle)
  const sa = Math.sin(angle)
  const R = 40
  const P = graph.pts.map((p) => {
    const x = p[0] * ca + p[2] * sa
    const z = -p[0] * sa + p[2] * ca
    const y = p[1] * ct - z * st
    const z2 = p[1] * st + z * ct
    return { x: 50 + x * R, y: 50 + y * R, d: (z2 + 1) / 2 }
  })
  const sw = size < 60 ? 0.9 : 0.35

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Parlix Logo" className="sphere-mark">
      <circle cx="50" cy="50" r="49" className="sphere-halo" />
      <circle cx="50" cy="50" r="40.5" className="sphere-body" />
      {rings && (
        <g className="sphere-rings">
          <circle cx="50" cy="50" r="46" strokeDasharray="0.6 2.4" transform={`rotate(${angle * 40} 50 50)`} />
          <circle cx="50" cy="50" r="48.4" strokeDasharray="12 6 2 6" transform={`rotate(${-angle * 25} 50 50)`} />
        </g>
      )}
      <g className="sphere-lines" strokeWidth={sw}>
        {graph.edges.map(([i, j, far], k) => {
          const a = P[i]
          const b = P[j]
          const dd = (a.d + b.d) / 2
          return (
            <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} opacity={far ? 0.06 + dd * 0.2 : 0.12 + dd * 0.75} />
          )
        })}
      </g>
      <g className="sphere-nodes">
        {P.map((p, i) => {
          const hub = graph.hubs.has(i)
          const base = size < 60 ? 1.4 : 0.45
          return (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={(hub ? base * 1.9 : base) * (0.6 + p.d * 0.7)}
              opacity={0.2 + p.d * 0.8}
              className={hub ? 'hub' : undefined}
            />
          )
        })}
      </g>
    </svg>
  )
}
