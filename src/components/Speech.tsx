import { useState } from 'react'
import type { Language } from '../data'
import { bestScore, canRecognize, canSpeak, listen, scoreLabel, speak } from '../lib/speech'
import { useStore } from '../lib/store'
import { Icon } from './Icon'

/** Zeigt einen Text der Zielsprache – mit richtiger Schreibrichtung und optional Umschrift. */
export function TargetText({
  lang,
  t,
  tr,
  size = 'md',
  forceTranslit,
}: {
  lang: Language
  t: string
  tr?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  forceTranslit?: boolean
}) {
  const { state } = useStore()
  const show = (forceTranslit ?? state.settings.showTranslit) && tr
  return (
    <span className={`target target-${size}`}>
      <span className={lang.rtl ? 'ar' : undefined} dir={lang.rtl ? 'rtl' : 'ltr'} lang={lang.speechLang}>
        {t}
      </span>
      {show && <span className="translit">{tr}</span>}
    </span>
  )
}

export function SpeakButton({ lang, text, label = 'Anhören', compact }: { lang: Language; text: string; label?: string; compact?: boolean }) {
  const { state } = useStore()
  if (!canSpeak()) return null
  return (
    <button
      type="button"
      className={compact ? 'icon-btn' : 'btn btn-ghost'}
      onClick={(e) => {
        e.stopPropagation()
        speak(text, lang.speechLang, state.settings.rate)
      }}
      aria-label={label}
      title={label}
    >
      <Icon name="speaker" size={compact ? 18 : 18} />
      {!compact && <span>{label}</span>}
    </button>
  )
}

type Phase = 'idle' | 'listening' | 'result' | 'error'

/**
 * Sprechübung: anhören → nachsprechen → Bewertung.
 * Ohne Spracherkennung (z. B. Firefox) bewertet man sich selbst.
 */
export function SpeakPractice({
  lang,
  t,
  tr,
  onDone,
  compact,
}: {
  lang: Language
  t: string
  tr?: string
  onDone?: (score: number) => void
  compact?: boolean
}) {
  const { state, logActivity } = useStore()
  const [phase, setPhase] = useState<Phase>('idle')
  const [result, setResult] = useState<{ score: number; heard: string } | null>(null)
  const [err, setErr] = useState('')
  const supported = canRecognize()

  async function start() {
    setPhase('listening')
    setErr('')
    try {
      const heard = await listen(lang.speechLang)
      if (!heard.length) {
        setPhase('error')
        setErr('Ich habe nichts gehört. Tippe noch einmal und sprich deutlich.')
        return
      }
      const r = bestScore(heard, [t, tr ?? ''].filter(Boolean))
      setResult(r)
      setPhase('result')
      logActivity(lang.id, 'speaking', { correct: r.score >= 0.6, xp: r.score >= 0.85 ? 3 : r.score >= 0.6 ? 2 : 1 })
      onDone?.(r.score)
    } catch (e) {
      const msg = (e as Error).message
      setPhase('error')
      setErr(
        msg === 'not-allowed'
          ? 'Mikrofon-Zugriff wurde blockiert. Erlaube das Mikrofon in den Browser-Einstellungen.'
          : msg === 'language-not-supported'
            ? 'Dein Browser erkennt diese Sprache noch nicht. Sprich laut nach und bewerte dich selbst.'
            : 'Spracherkennung hat nicht geklappt. Versuch es noch einmal.',
      )
    }
  }

  function selfRate(ok: boolean) {
    logActivity(lang.id, 'speaking', { correct: ok })
    setResult({ score: ok ? 1 : 0.4, heard: '' })
    setPhase('result')
    onDone?.(ok ? 1 : 0.4)
  }

  const label = result ? scoreLabel(result.score) : null

  return (
    <div className={`practice ${compact ? 'practice-compact' : ''}`}>
      <div className="practice-row">
        {canSpeak() && (
          <button type="button" className="btn btn-ghost" onClick={() => speak(t, lang.speechLang, state.settings.rate)}>
            <Icon name="speaker" size={18} />
            <span>Anhören</span>
          </button>
        )}
        {supported ? (
          <button
            type="button"
            className={`btn btn-mic ${phase === 'listening' ? 'is-listening' : ''}`}
            onClick={start}
            disabled={phase === 'listening'}
          >
            <Icon name="mic" size={18} />
            <span>{phase === 'listening' ? 'Ich höre zu …' : phase === 'result' ? 'Nochmal sprechen' : 'Nachsprechen'}</span>
          </button>
        ) : (
          phase !== 'result' && (
            <>
              <button type="button" className="btn btn-primary" onClick={() => selfRate(true)}>
                <Icon name="check" size={18} />
                <span>Gesagt – klang gut</span>
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => selfRate(false)}>
                Nochmal üben
              </button>
            </>
          )
        )}
      </div>
      {phase === 'result' && result && label && (
        <div className={`feedback feedback-${label.tone}`} role="status">
          {supported && (
            <div className="score-ring" style={{ ['--p' as string]: `${Math.round(result.score * 100)}` }}>
              <span>{Math.round(result.score * 100)}</span>
            </div>
          )}
          <div>
            <strong>{supported ? label.label : result.score >= 1 ? 'Stark – weiter so!' : 'Hör noch einmal hin und wiederhole es laut.'}</strong>
            {result.heard && (
              <p className="muted">
                Gehört: <span dir="auto">„{result.heard}“</span>
              </p>
            )}
          </div>
        </div>
      )}
      {phase === 'error' && (
        <p className="feedback feedback-retry" role="status">
          {err}
        </p>
      )}
      {!supported && phase === 'idle' && !compact && (
        <p className="hint">Tipp: In Chrome oder Edge bewertet Parlix deine Aussprache automatisch über das Mikrofon.</p>
      )}
    </div>
  )
}
