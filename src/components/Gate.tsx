import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { checkCode, failedTries, registerFail, resetTries, setUnlocked } from '../lib/lock'
import { Icon } from './Icon'
import { Sphere } from './Sphere'
import { Vault } from './Vault'
import { Portal } from './Portal'
import '@fontsource/noto-naskh-arabic/arabic-600.css'

// arabische Schrift für die Kugel schon laden, während der Code eingegeben wird
void document.fonts?.load('600 40px "Noto Naskh Arabic"', 'سلام').catch(() => undefined)

type Phase = 'charging' | 'code' | 'checking' | 'denied' | 'granted' | 'leaving' | 'cancel'

const STEPS = [
  { at: 0, text: 'Wird geladen' },
  { at: 0.5, text: 'Fast bereit' },
]

/**
 * Ladebildschirm + Zugangssperre.
 * locked = true: nach dem Aufladen erscheint die Code-Eingabe.
 * locked = false: kurzer Ladebildschirm, dann geht es direkt in die App.
 */
export function Gate({ locked, onReveal, onDone, onCancel, quick }: { locked: boolean; onReveal: () => void; onDone: () => void; onCancel?: () => void; quick?: boolean }) {
  const duration = quick ? 1100 : locked ? 2800 : 1900
  const [start] = useState(() => performance.now())
  const [phase, setPhase] = useState<Phase>('charging')
  const [pct, setPct] = useState(0)
  const [code, setCode] = useState('')
  const [show, setShow] = useState(false)
  const [msg, setMsg] = useState('')
  const [cooldown, setCooldown] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const flyRef = useRef<HTMLDivElement>(null)
  const orbRef = useRef<HTMLDivElement>(null)
  const done = useRef(false)
  const [flash, setFlash] = useState<{ key: number; kind: 'error' | 'success' }>({ key: 0, kind: 'success' })
  const [landed, setLanded] = useState(false)
  const [failKey, setFailKey] = useState(0)
  const [portal, setPortal] = useState(false)
  const [tries, setTries] = useState(() => failedTries().count)

  // Header-Logo ausblenden, solange die Kugel hier ist – sie fliegt später dorthin
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('gate-active', 'gate-hold')
    return () => root.classList.remove('gate-active', 'gate-hold')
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
      settleOrb()
      onReveal()
      setPhase('leaving')
      // zwei Frames warten, bis die App (und ihr Logo) im DOM ist
      requestAnimationFrame(() => requestAnimationFrame(() => window.setTimeout(fly, 380)))
    }, delay)
  }

  /** Schwebebewegung sanft anhalten und zur Mitte zurückführen */
  function settleOrb() {
    const orb = orbRef.current
    if (!orb) return
    const now = getComputedStyle(orb).transform
    orb.style.animation = 'none'
    orb.style.transform = now === 'none' ? '' : now
    void orb.offsetWidth
    orb.style.transition = 'transform 0.38s cubic-bezier(0.33, 0, 0.2, 1)'
    orb.style.transform = 'none'
  }

  /** Nahtloser Übergang: die Kugel gleitet an die Stelle des Logos oben links */
  function fly() {
    const el = flyRef.current
    const orb = orbRef.current
    const target = document.querySelector('.brand .brand-orb')
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const land = () => {
      document.documentElement.classList.remove('gate-active', 'gate-hold')
      setLanded(true)
      window.setTimeout(onDone, 520)
    }
    if (!el || !orb || !target || reduce) {
      land()
      return
    }
    const a = orb.getBoundingClientRect()
    const b = target.getBoundingClientRect()
    // sichtbarer Kugeldurchmesser: Gate 0.68 × Breite, Logo 0.88 × Breite
    const sc = (b.width * 0.88) / (a.width * 0.68)
    const dx = b.left + b.width / 2 - (a.left + a.width / 2)
    const dy = b.top + b.height / 2 - (a.top + a.height / 2)
    el.style.transition = 'transform 1s cubic-bezier(0.65, 0, 0.35, 1)'
    el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sc})`
    // Inhalt blendet schon ein, während die Kugel die letzte Strecke gleitet
    window.setTimeout(() => document.documentElement.classList.remove('gate-hold'), 560)
    let finished = false
    const finish = () => {
      if (finished) return
      finished = true
      land()
    }
    el.addEventListener('transitionend', (ev) => ev.propertyName === 'transform' && finish(), { once: true })
    window.setTimeout(finish, 1080)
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
      // lila Eingang statt direktem Flug – die Kugel sammelt sich sofort zum Lichtpunkt
      done.current = true
      setPortal(true)
    } else {
      setFlash((fl) => ({ key: fl.key + 1, kind: 'error' }))
      setFailKey((k) => k + 1)
      const f = registerFail()
      setTries(f.count)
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
    : phase === 'checking'
      ? 'Wird geprüft'
      : ''

  const energy = phase === 'granted' ? 2 : phase === 'leaving' ? 1.1 : phase === 'denied' ? 0.5 : phase === 'checking' ? 1.5 : 1
  const leaving = phase === 'leaving'

  return (
    <div
      className={`gate phase-${phase} ${locked ? 'is-locked' : 'is-splash'} ${portal ? 'portal-on' : ''}`}
      onClick={() => {
        if (!locked && charging) leave(0)
      }}
    >
      <div className="gate-bg" aria-hidden="true" />
      <div className="gate-grid" aria-hidden="true" />
      {locked && phase !== 'charging' && (
        <Portal
          active={portal}
          onFlight={() => {
            setPhase('leaving')
            window.setTimeout(() => document.documentElement.classList.remove('gate-hold'), 450)
          }}
          onLanded={() => {
            document.documentElement.classList.remove('gate-active', 'gate-hold')
            window.setTimeout(onDone, 300)
          }}
        />
      )}
      <div className="gate-inner">
        <div ref={flyRef} className={`gate-orb-fly ${landed ? 'landed' : ''}`}>
          <div ref={orbRef} className="gate-orb">
            <Sphere
              detail={locked ? "hero" : "letters"}
              introStart={start}
              introDuration={duration}
              energy={energy}
              spin={phase === 'granted' ? 1.8 : leaving ? 0.8 : 1}
              rings={false}
              charge={phase === 'code' || phase === 'checking' ? code.length : phase === 'granted' ? 12 : 0}
              flashKey={flash.key}
              flashKind={flash.kind}
              label="Parlix lädt"
            />
            {locked && <Vault code={code} phase={phase} failKey={failKey} />}
          </div>
        </div>

        <div className={`gate-status ${status ? '' : 'empty'}`} role="status" aria-live="polite">
          <span className="gate-status-dot" />
          <span>{status}</span>
          {charging && <span className="gate-pct">{String(Math.round(pct * 100)).padStart(3, '0')}%</span>}
        </div>
        <div className="gate-bar" aria-hidden="true">
          <span style={{ transform: `scaleX(${charging ? pct : 1})` }} />
        </div>

        <h1 className="gate-word">PARLIX</h1>
        {onCancel && (
          <button
            type="button"
            className="gate-cancel"
            disabled={phase === 'granted' || phase === 'leaving'}
            onClick={() => {
              setPhase('cancel')
              window.setTimeout(onCancel, 260)
            }}
          >
            <Icon name="back" size={16} /> Zurück zur Schule
          </button>
        )}

        {locked && (
          <form className="code-panel" onSubmit={submit} noValidate aria-hidden={charging}>
            <span className="hud c1" />
            <span className="hud c2" />
            <span className="hud c3" />
            <span className="hud c4" />
            <label htmlFor="parlix-code" className="code-label">
              Zugangscode
            </label>
            <div className="code-cells" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => (
                <i key={i} className={i < code.length ? 'on' : ''} />
              ))}
            </div>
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
            <button type="submit" className="code-go" disabled={charging || phase === 'checking' || phase === 'granted' || leaving || cooldown > 0}>
              {phase === 'checking' ? 'Prüfe …' : phase === 'granted' || leaving ? 'Willkommen' : cooldown > 0 ? `Gesperrt · ${cooldown}s` : 'Entsperren'}
              {phase !== 'checking' && phase !== 'granted' && !leaving && cooldown === 0 && <Icon name="next" size={18} />}
            </button>
            <p id="parlix-code-msg" className="code-msg">
              {msg}
            </p>
            {tries > 0 && phase !== 'granted' && !leaving && (
              <p className="code-tries">
                Fehlversuche {tries}
                {tries < 5 ? ` · noch ${5 - tries} bis zur Sperre` : ''}
              </p>
            )}
          </form>
        )}
        {!locked && charging && <p className="gate-skip">Tippen zum Überspringen</p>}
      </div>
    </div>
  )
}
