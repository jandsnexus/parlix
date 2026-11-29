import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { checkCode, failedTries, registerFail, resetTries, setUnlocked } from '../lib/lock'
import { Icon } from './Icon'
import { Sphere } from './Sphere'

type Phase = 'charging' | 'code' | 'checking' | 'denied' | 'granted' | 'leaving'

const STEPS = [
  { at: 0, text: 'Knoten werden initialisiert' },
  { at: 0.32, text: 'Verbindungen werden aufgebaut' },
  { at: 0.68, text: 'Netzwerk synchronisiert' },
]

/**
 * Ladebildschirm + Zugangssperre.
 * locked = true: nach dem Aufladen erscheint die Code-Eingabe.
 * locked = false: kurzer Ladebildschirm, dann geht es direkt in die App.
 */
export function Gate({ locked, onReveal, onDone }: { locked: boolean; onReveal: () => void; onDone: () => void }) {
  const duration = locked ? 2800 : 1900
  const [start] = useState(() => performance.now())
  const [phase, setPhase] = useState<Phase>('charging')
  const [pct, setPct] = useState(0)
  const [code, setCode] = useState('')
  const [show, setShow] = useState(false)
  const [msg, setMsg] = useState('')
  const [cooldown, setCooldown] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const flyRef = useRef<HTMLDivElement>(null)
  const done = useRef(false)
  const [flash, setFlash] = useState<{ key: number; kind: 'error' | 'success' }>({ key: 0, kind: 'success' })
  const [landed, setLanded] = useState(false)

  // Header-Logo ausblenden, solange die Kugel hier ist – sie fliegt später dorthin
  useEffect(() => {
    document.documentElement.classList.add('gate-active')
    return () => document.documentElement.classList.remove('gate-active')
  }, [])

  // Fortschritt des Aufladens
  useEffect(() => {
    const id = window.setInterval(() => {
      const p = Math.min(1, (performance.now() - start) / duration)
      setPct(p)
      if (p >= 1) {
        window.clearInterval(id)
        if (locked) {
          setPhase('code')
        } else {
          leave(350)
        }
      }
    }, 50)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (phase === 'code') window.setTimeout(() => inputRef.current?.focus(), 450)
  }, [phase])

  // Sperrzeit nach zu vielen Fehlversuchen
  useEffect(() => {
    const tick = () => {
      const left = Math.max(0, Math.ceil((failedTries().until - Date.now()) / 1000))
      setCooldown(left)
    }
    tick()
    const id = window.setInterval(tick, 500)
    return () => window.clearInterval(id)
  }, [])

  function leave(delay: number) {
    if (done.current) return
    done.current = true
    window.setTimeout(() => {
      onReveal()
      setPhase('leaving')
      // zwei Frames warten, bis die App (und ihr Logo) im DOM ist
      requestAnimationFrame(() => requestAnimationFrame(fly))
    }, delay)
  }

  /** Nahtloser Übergang: die Kugel fliegt an die Stelle des Logos oben links */
  function fly() {
    const el = flyRef.current
    const target = document.querySelector('.brand .sphere-mark')
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (!el || !target || reduce) {
      document.documentElement.classList.remove('gate-active')
      window.setTimeout(onDone, 700)
      return
    }
    const a = el.getBoundingClientRect()
    const b = target.getBoundingClientRect()
    const visual = a.width * 0.71 * 1.12
    const sc = (b.width * 0.82) / visual
    const dx = b.left + b.width / 2 - (a.left + a.width / 2)
    const dy = b.top + b.height / 2 - (a.top + a.height / 2)
    el.style.transition = 'transform 1.05s cubic-bezier(0.7, 0, 0.25, 1)'
    el.style.transform = `translate(${dx}px, ${dy}px) scale(${sc})`
    window.setTimeout(() => {
      document.documentElement.classList.remove('gate-active')
      setLanded(true)
    }, 980)
    window.setTimeout(onDone, 1400)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (phase === 'checking' || phase === 'granted' || cooldown > 0) return
    if (!code.trim()) {
      setMsg('Bitte gib deinen Zugangscode ein.')
      inputRef.current?.focus()
      return
    }
    setPhase('checking')
    setMsg('')
    let ok = false
    try {
      ok = await checkCode(code)
    } catch {
      setPhase('code')
      setMsg('Prüfung nicht möglich. Bitte öffne Parlix über https.')
      return
    }
    if (ok) {
      resetTries()
      setUnlocked(true)
      setPhase('granted')
      setMsg('')
      setFlash((f) => ({ key: f.key + 1, kind: 'success' }))
      leave(1300)
    } else {
      setFlash((fl) => ({ key: fl.key + 1, kind: 'error' }))
      const f = registerFail()
      setPhase('denied')
      setMsg(f.until > Date.now() ? 'Zu viele Versuche. Bitte kurz warten.' : 'Code ungültig. Versuch es noch einmal.')
      setCode('')
      window.setTimeout(() => {
        setPhase('code')
        inputRef.current?.focus()
      }, 650)
    }
  }

  const step = [...STEPS].reverse().find((s) => pct >= s.at) ?? STEPS[0]
  const charging = phase === 'charging'
  const status = charging
    ? step.text
    : phase === 'granted' || (phase === 'leaving' && locked)
      ? 'Zugang gewährt'
      : !locked
        ? 'Verbunden'
        : 'Gesichert · Zugangscode erforderlich'

  const energy = phase === 'granted' || phase === 'leaving' ? 2.6 : phase === 'denied' ? 0.5 : phase === 'checking' ? 1.5 : 1

  return (
    <div
      className={`gate phase-${phase} ${locked ? 'is-locked' : 'is-splash'}`}
      onClick={() => {
        if (!locked && charging) leave(0)
      }}
    >
      <div className="gate-bg" aria-hidden="true" />
      <div className="gate-grid" aria-hidden="true" />
      <div className="gate-inner">
        <div ref={flyRef} className={`gate-orb-fly ${landed ? 'landed' : ''}`}>
          <div className="gate-orb">
            <Sphere
              detail="letters"
              introStart={start}
              introDuration={duration}
              energy={energy}
              spin={phase === 'granted' || phase === 'leaving' ? 3.2 : 1}
              charge={phase === 'code' || phase === 'checking' || phase === 'granted' || phase === 'leaving' ? code.length || (phase === 'granted' || phase === 'leaving' ? 12 : 0) : 0}
              flashKey={flash.key}
              flashKind={flash.kind}
              label="Parlix lädt"
            />
          </div>
        </div>

        <div className="gate-status" role="status" aria-live="polite">
          <span className="gate-status-dot" />
          <span>{status}</span>
          {charging && <span className="gate-pct">{String(Math.round(pct * 100)).padStart(3, '0')}%</span>}
        </div>
        <div className="gate-bar" aria-hidden="true">
          <span style={{ transform: `scaleX(${charging ? pct : 1})` }} />
        </div>

        <h1 className="gate-word">PARLIX</h1>

        {locked && (
          <form className="code-panel" onSubmit={submit} noValidate aria-hidden={charging}>
            <span className="hud c1" />
            <span className="hud c2" />
            <span className="hud c3" />
            <span className="hud c4" />
            <label htmlFor="parlix-code" className="code-label">
              Zugangscode
            </label>
            <div className="code-field">
              <Icon name="lock" size={18} className="code-ico" />
              <input
                id="parlix-code"
                ref={inputRef}
                type={show ? 'text' : 'password'}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value)
                  if (msg) setMsg('')
                }}
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                placeholder="• • • • • • • •"
                disabled={charging || phase === 'granted' || cooldown > 0}
                aria-invalid={phase === 'denied'}
                aria-describedby="parlix-code-msg"
              />
              <button type="button" className="code-eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Code verbergen' : 'Code anzeigen'} tabIndex={charging ? -1 : 0}>
                <Icon name={show ? 'eye-off' : 'eye'} size={18} />
              </button>
              <span className="code-scan" aria-hidden="true" />
            </div>
            <button type="submit" className="code-go" disabled={charging || phase === 'checking' || phase === 'granted' || cooldown > 0}>
              {phase === 'checking' ? 'Prüfe …' : phase === 'granted' ? 'Willkommen' : cooldown > 0 ? `Gesperrt · ${cooldown}s` : 'Entsperren'}
              {phase !== 'checking' && phase !== 'granted' && cooldown === 0 && <Icon name="next" size={18} />}
            </button>
            <p id="parlix-code-msg" className="code-msg">
              {msg}
            </p>
          </form>
        )}
        {!locked && charging && <p className="gate-skip">Tippen zum Überspringen</p>}
      </div>
    </div>
  )
}
