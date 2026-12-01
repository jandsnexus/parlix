import { useMemo, useState } from 'react'
import type { Language, Token } from '../data'
import { PACKS, PERSONS } from '../data'
import { Icon } from '../components/Icon'
import { SpeakPractice, TargetText } from '../components/Speech'
import { SentenceLab } from '../components/SentenceLab'
import { useStore } from '../lib/store'
import { shuffle } from '../lib/util'

type Tab = 'lab' | 'build' | 'combine' | 'errors'

export default function Builder({ lang }: { lang: Language }) {
  const [tab, setTab] = useState<Tab>(lang.id === 'fr' ? 'lab' : 'build')
  return (
    <div className="page">
      <header className="page-head">
        <h1>Sentence Builder</h1>
        <p className="muted">Aus Wörtern werden Sätze: bauen, kombinieren, Fehler finden – und jeden Satz laut sagen.</p>
      </header>
      <div className="tabs" role="tablist">
        {(
          [
            ...(lang.id === 'fr' ? [['lab', 'Satz-Labor', 'Labor']] : []),
            ['build', 'Satz bauen', 'Bauen'],
            ['combine', 'Wörter kombinieren', 'Kombinieren'],
            ['errors', 'Fehler finden', 'Fehler'],
          ] as [Tab, string, string][]
        ).map(([id, label, short]) => (
          <button key={id} role="tab" aria-selected={tab === id} aria-label={label} className={`tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
            <span className="tab-long">{label}</span>
            <span className="tab-short" aria-hidden="true">
              {short}
            </span>
          </button>
        ))}
      </div>
      {tab === 'lab' && lang.id === 'fr' && <SentenceLab lang={lang} />}
      {tab === 'build' && <BuildMode key={lang.id} lang={lang} />}
      {tab === 'combine' && <CombineMode key={lang.id} lang={lang} />}
      {tab === 'errors' && <ErrorMode key={lang.id} lang={lang} />}
    </div>
  )
}

/* ---------- Satz bauen ---------- */

interface Tile extends Token {
  key: number
}

function makePool(tokens: Token[], distractors: Token[]): Tile[] {
  const words = new Set(tokens.map((t) => t.t))
  const extra = shuffle(distractors.filter((d) => !words.has(d.t))).slice(0, 2)
  return shuffle([...tokens, ...extra]).map((t, i) => ({ ...t, key: i }))
}

function BuildMode({ lang }: { lang: Language }) {
  const pack = PACKS[lang.id]
  const { logActivity, state } = useStore()
  const order = useMemo(() => shuffle(pack.build), [pack])
  const [pos, setPos] = useState(0)
  const sentence = order[pos % order.length]
  const [pool, setPool] = useState<Tile[]>(() => makePool(sentence.tokens, pack.distractors))
  const [answer, setAnswer] = useState<Tile[]>([])
  const [result, setResult] = useState<'ok' | 'bad' | null>(null)
  const showTr = state.settings.showTranslit && lang.hasTranslit

  const target = sentence.tokens.map((t) => t.t).join(' ')
  const targetTr = sentence.tokens.map((t) => t.tr ?? '').join(' ')

  function place(tile: Tile) {
    if (result === 'ok') return
    setResult(null)
    setPool((p) => p.filter((x) => x.key !== tile.key))
    setAnswer((a) => [...a, tile])
  }
  function unplace(tile: Tile) {
    if (result === 'ok') return
    setResult(null)
    setAnswer((a) => a.filter((x) => x.key !== tile.key))
    setPool((p) => [...p, tile])
  }
  function check() {
    const ok = answer.map((t) => t.t).join(' ') === target
    setResult(ok ? 'ok' : 'bad')
    if (ok) logActivity(lang.id, 'sentence')
  }
  function next() {
    const n = pos + 1
    const s = order[n % order.length]
    setPos(n)
    setPool(makePool(s.tokens, pack.distractors))
    setAnswer([])
    setResult(null)
  }

  return (
    <section className="card builder">
      <p className="eyebrow">Übersetze</p>
      <p className="builder-de">{sentence.de}</p>

      <div className={`answer-zone ${result ?? ''}`} dir={lang.rtl ? 'rtl' : 'ltr'} aria-label="Dein Satz">
        {answer.length === 0 && <span className="placeholder">Tippe die Wörter in der richtigen Reihenfolge an</span>}
        {answer.map((t) => (
          <button key={t.key} className={`tile ${lang.rtl ? 'ar' : ''}`} onClick={() => unplace(t)}>
            <span>{t.t}</span>
            {showTr && t.tr && <small>{t.tr}</small>}
          </button>
        ))}
      </div>

      <div className="tile-pool" dir={lang.rtl ? 'rtl' : 'ltr'}>
        {pool.map((t) => (
          <button key={t.key} className={`tile ghost ${lang.rtl ? 'ar' : ''}`} onClick={() => place(t)}>
            <span>{t.t}</span>
            {showTr && t.tr && <small>{t.tr}</small>}
          </button>
        ))}
      </div>

      {result === 'bad' && (
        <p className="feedback feedback-retry" role="status">
          Noch nicht richtig. Tipp: Prüfe die Reihenfolge – und ob ein Wort zu viel ist.
        </p>
      )}

      {result === 'ok' ? (
        <div className="builder-done">
          <div className="feedback feedback-great" role="status">
            <Icon name="check" size={22} />
            <div>
              <strong>Perfekt gebaut!</strong>
              <p>Jetzt laut sagen:</p>
            </div>
          </div>
          <TargetText lang={lang} t={target} tr={targetTr} size="lg" />
          <SpeakPractice lang={lang} t={target} tr={targetTr} compact />
          <button className="btn btn-primary" onClick={next}>
            Nächster Satz <Icon name="next" size={16} />
          </button>
        </div>
      ) : (
        <div className="row-gap wrap">
          <button className="btn btn-primary" onClick={check} disabled={!answer.length}>
            <Icon name="check" size={16} /> Prüfen
          </button>
          <button className="btn btn-ghost" onClick={next}>
            Überspringen
          </button>
        </div>
      )}
    </section>
  )
}

/* ---------- Wörter kombinieren ---------- */

function CombineMode({ lang }: { lang: Language }) {
  const pack = PACKS[lang.id]
  const { logActivity } = useStore()
  const [p, setP] = useState(0)
  const [v, setV] = useState(0)
  const [o, setO] = useState(0)
  const verb = pack.combine[v]
  const obj = verb.objects[Math.min(o, verb.objects.length - 1)]
  const form = verb.forms[p]
  const sentence = `${form.t} ${obj.t}`
  const sentenceTr = form.tr && obj.tr ? `${form.tr} ${obj.tr}` : undefined
  const persons = lang.rtl ? PERSONS.map((x) => (x === 'du' ? 'du (m)' : x)) : PERSONS

  function random() {
    setP(Math.floor(Math.random() * persons.length))
    setV(Math.floor(Math.random() * pack.combine.length))
    setO(Math.floor(Math.random() * 3))
  }

  return (
    <section className="card builder">
      <p className="muted">Wähle Person, Verb und Objekt – Parlix bildet den Satz mit der richtigen Verbform. Sag ihn laut!</p>

      <div className="combine-group">
        <span className="combine-label">Wer?</span>
        <div className="chip-row">
          {persons.map((x, i) => (
            <button key={x} className={`chip-btn ${p === i ? 'active' : ''}`} onClick={() => setP(i)} aria-pressed={p === i}>
              {x}
            </button>
          ))}
        </div>
      </div>
      <div className="combine-group">
        <span className="combine-label">Was tun?</span>
        <div className="chip-row">
          {pack.combine.map((c, i) => (
            <button
              key={c.id}
              className={`chip-btn ${v === i ? 'active' : ''}`}
              onClick={() => {
                setV(i)
                setO(0)
              }}
              aria-pressed={v === i}
            >
              {c.de}
            </button>
          ))}
        </div>
      </div>
      <div className="combine-group">
        <span className="combine-label">Was?</span>
        <div className="chip-row">
          {verb.objects.map((x, i) => (
            <button key={x.t} className={`chip-btn ${o === i ? 'active' : ''}`} onClick={() => setO(i)} aria-pressed={o === i}>
              {x.de}
            </button>
          ))}
        </div>
      </div>

      <div className="combine-result">
        <TargetText lang={lang} t={sentence} tr={sentenceTr} size="xl" />
        <p className="muted">
          {persons[p]} · {verb.de} · {obj.de}
        </p>
      </div>
      <SpeakPractice key={sentence} lang={lang} t={sentence} tr={sentenceTr} onDone={(s) => s >= 0.6 && logActivity(lang.id, 'sentence', { xp: 2 })} />
      <button className="btn btn-ghost" onClick={random}>
        <Icon name="shuffle" size={16} /> Zufällige Kombination
      </button>
    </section>
  )
}

/* ---------- Fehler finden ---------- */

function ErrorMode({ lang }: { lang: Language }) {
  const pack = PACKS[lang.id]
  const { logActivity, state } = useStore()
  const order = useMemo(() => shuffle(pack.errors), [pack])
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState({ right: 0, total: 0 })
  const item = order[i % order.length]
  const showTr = state.settings.showTranslit && lang.hasTranslit

  const fixed = item.tokens.map((t, k) => (k === item.wrong ? item.fix : t))
  const fixedT = item.full?.t ?? fixed.map((t) => t.t).join(' ')
  const fixedTr = item.full ? item.full.tr : fixed.every((t) => t.tr) ? fixed.map((t) => t.tr).join(' ') : undefined

  function choose(k: number) {
    if (picked !== null) return
    setPicked(k)
    const ok = k === item.wrong
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), total: s.total + 1 }))
    logActivity(lang.id, 'grammar', { correct: ok })
  }

  return (
    <section className="card builder">
      <div className="row-between">
        <p className="eyebrow">Welches Wort ist falsch?</p>
        <span className="muted small">
          {score.right} / {score.total} richtig
        </span>
      </div>
      <p className="builder-de">Gemeint ist: „{item.de}“</p>

      <div className="tile-pool error-pool" dir={lang.rtl ? 'rtl' : 'ltr'}>
        {item.tokens.map((t, k) => {
          const st = picked === null ? '' : k === item.wrong ? 'is-wrong-word' : k === picked ? 'is-miss' : ''
          return (
            <button key={k} className={`tile ${lang.rtl ? 'ar' : ''} ${st}`} onClick={() => choose(k)} disabled={picked !== null}>
              <span>{t.t}</span>
              {showTr && t.tr && <small>{t.tr}</small>}
            </button>
          )
        })}
      </div>

      {picked !== null && (
        <div className="builder-done">
          <div className={`feedback ${picked === item.wrong ? 'feedback-great' : 'feedback-retry'}`} role="status">
            <div>
              <strong>{picked === item.wrong ? 'Gut erkannt!' : 'Das war es nicht.'}</strong>
              <p>{item.explain}</p>
            </div>
          </div>
          <p className="eyebrow">Richtig heißt es</p>
          <TargetText lang={lang} t={fixedT} tr={fixedTr} size="lg" />
          <SpeakPractice key={item.id} lang={lang} t={fixedT} tr={fixedTr} compact />
          <button
            className="btn btn-primary"
            onClick={() => {
              setI(i + 1)
              setPicked(null)
            }}
          >
            Nächster Satz <Icon name="next" size={16} />
          </button>
        </div>
      )}
    </section>
  )
}
