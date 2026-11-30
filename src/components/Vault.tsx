import { useEffect, useMemo, useRef, useState } from 'react'

/* Tresor-Optik rund um die Kugel: Zahlenschloss, Code-Segmente, Riegel und Scanner.
 * Reine Darstellung – geprüft wird der Code weiterhin in lock.ts. */

type VaultPhase = 'charging' | 'code' | 'checking' | 'denied' | 'granted' | 'leaving' | 'cancel'

const C = 200
const SEGMENTS = 12
const BOLTS = 8

const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const
}

function arc(r: number, a0: number, a1: number) {
  const [x0, y0] = polar(r, a0)
  const [x1, y1] = polar(r, a1)
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`
}

/** Jede Eingabe dreht das Rad wie bei einem Zahlenschloss – abwechselnd links und rechts */
function dialAngle(code: string) {
  let rot = 0
  for (let i = 0; i < code.length; i++) {
    const step = 24 + ((code.charCodeAt(i) * 37) % 60)
    rot += i % 2 === 0 ? step : -step
  }
  return rot
}

const HEX = '0123456789ABCDEF'
function hexLine(n: number) {
  let s = ''
  for (let i = 0; i < n; i++) s += HEX[Math.floor(Math.random() * 16)] + (i % 4 === 3 ? ' ' : '')
  return s
}

export function Vault({ code, phase, failKey }: { code: string; phase: VaultPhase; failKey: number }) {
  const len = code.length
  const rot = dialAngle(code) + (phase === 'granted' || phase === 'leaving' ? 540 : 0)
  const open = phase === 'granted' || phase === 'leaving'
  const [tick, setTick] = useState(0)
  const prevLen = useRef(len)

  // kleiner Impuls am Zeiger bei jeder Eingabe
  useEffect(() => {
    if (len !== prevLen.current) setTick((t) => t + 1)
    prevLen.current = len
  }, [len])

  const ticks = useMemo(
    () =>
      Array.from({ length: 100 }, (_, i) => {
        const long = i % 10 === 0
        const mid = i % 5 === 0
        const [x0, y0] = polar(long ? 147 : mid ? 151 : 154, i * 3.6)
        const [x1, y1] = polar(160, i * 3.6)
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} className={long ? 'v-tick long' : mid ? 'v-tick mid' : 'v-tick'} />
      }),
    [],
  )
  const numbers = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const [x, y] = polar(139, i * 36)
        return (
          <text key={i} x={x} y={y} className="v-num" textAnchor="middle" dominantBaseline="central" transform={`rotate(${i * 36} ${x} ${y})`}>
            {i * 10}
          </text>
        )
      }),
    [],
  )
  const outer = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => {
        const [x0, y0] = polar(186, i * 7.5)
        const [x1, y1] = polar(i % 6 === 0 ? 194 : 190, i * 7.5)
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} className="v-otick" />
      }),
    [],
  )

  return (
    <div className={`vault v-${phase} ${open ? 'v-open' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 400 400">
        <defs>
          <radialGradient id="v-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0.62" stopColor="var(--vc)" stopOpacity="0" />
            <stop offset="0.8" stopColor="var(--vc)" stopOpacity="0.07" />
            <stop offset="1" stopColor="var(--vc)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="v-sweep" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--vc)" stopOpacity="0" />
            <stop offset="1" stopColor="var(--vc)" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        <circle cx={C} cy={C} r={198} fill="url(#v-glow)" />

        {/* äußerer Ring, langsam gegenläufig */}
        <g className="v-outer">
          <circle cx={C} cy={C} r={186} className="v-line faint" />
          {outer}
          <path d={arc(196, 20, 70)} className="v-line strong" />
          <path d={arc(196, 200, 250)} className="v-line strong" />
        </g>

        {/* Scanner */}
        <g className="v-sweep">
          <path d={`M${C} ${C} L${polar(184, -28).join(' ')} A184 184 0 0 1 ${polar(184, 0).join(' ')} Z`} fill="url(#v-sweep)" />
        </g>

        {/* Riegel */}
        <g className="v-bolts">
          {Array.from({ length: BOLTS }, (_, i) => (
            <g key={i} transform={`rotate(${i * 45 + 22.5} ${C} ${C})`}>
              <rect x={C - 5} y={C - 183} width={10} height={20} rx={2} className="v-bolt" />
            </g>
          ))}
        </g>

        {/* Zahlenschloss */}
        <g className="v-dial" style={{ transform: `rotate(${rot}deg)` }}>
          <circle cx={C} cy={C} r={160} className="v-line" />
          <circle cx={C} cy={C} r={146} className="v-line faint" />
          {ticks}
          {numbers}
        </g>

        {/* Code-Segmente */}
        <g className="v-segs">
          {Array.from({ length: SEGMENTS }, (_, i) => {
            const a0 = i * (360 / SEGMENTS) + 2.5
            const a1 = (i + 1) * (360 / SEGMENTS) - 2.5
            const lit = len > 0 && (len >= SEGMENTS ? true : i < len)
            return <path key={i} d={arc(129, a0, a1)} className={`v-seg ${lit ? 'lit' : ''}`} style={{ transitionDelay: `${lit ? 0 : 0}ms` }} />
          })}
        </g>

        {/* Zeiger */}
        <g className="v-pointer">
          <path d={`M${C - 7} ${C - 172} L${C + 7} ${C - 172} L${C} ${C - 162} Z`} />
          <circle key={tick} cx={C} cy={C - 167} r={6} className="v-ping" />
        </g>
      </svg>
      <span key={failKey} className="v-fail" />
    </div>
  )
}

/** laufende Sicherheitszeile am unteren Rand */
export function VaultTicker({ phase }: { phase: VaultPhase }) {
  const [lines, setLines] = useState(() => [hexLine(48), hexLine(48)])
  useEffect(() => {
    const id = window.setInterval(() => setLines([hexLine(48), hexLine(48)]), phase === 'checking' ? 90 : 1400)
    return () => window.clearInterval(id)
  }, [phase])
  return (
    <div className="v-ticker" aria-hidden="true">
      <span className="v-ticker-tag">PBKDF2 · SHA-256 · 150 000 RUNDEN</span>
      <span className="v-ticker-hex">{lines[0]}</span>
      <span className="v-ticker-hex dim">{lines[1]}</span>
    </div>
  )
}
