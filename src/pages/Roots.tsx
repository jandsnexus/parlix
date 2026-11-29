import { useMemo, useState } from 'react'
import type { Language, Root, RootWord } from '../data'
import { PATTERNS, ROOTS, VERB_FORMS } from '../data'
import { Icon } from '../components/Icon'
import { SpeakButton, SpeakPractice, TargetText } from '../components/Speech'
import { useStore } from '../lib/store'
import { pick, shuffle } from '../lib/util'

type Tab = 'explore' | 'patterns' | 'forms' | 'practice'

export default function Roots({ lang }: { lang: Language }) {
  const [tab, setTab] = useState<Tab>('explore')
  return (
    <div className="page">
      <header className="page-head">
        <h1>Wurzeln</h1>
        <p className="muted">
          Fast jedes arabische Wort beruht auf drei Konsonanten, der Wurzel. Muster formen daraus Wörter: aus k-t-b (schreiben) wird kitāb (Buch), kātib (Schreiber),
          maktab (Büro). Wer die Wurzeln kennt, versteht neue Wörter oft auf Anhieb.
        </p>
      </header>
      <div className="tabs" role="tablist">
        {(
          [
            ['explore', 'Entdecken'],
            ['patterns', 'Muster'],
            ['forms', 'Stämme I–X'],
            ['practice', 'Üben'],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={`tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'explore' && <Explorer lang={lang} />}
      {tab === 'patterns' && <Patterns lang={lang} />}
      {tab === 'forms' && <Forms lang={lang} />}
      {tab === 'practice' && <Practice lang={lang} />}
    </div>
  )
}

/* ---------- Wurzeln entdecken ---------- */

function WordLine({ lang, w }: { lang: Language; w: RootWord }) {
  return (
    <li className="root-word">
      <div className="grow">
        <TargetText lang={lang} t={w.t} tr={w.tr} size="md" />
        <span className="muted">{w.de}</span>
      </div>
      {w.p && <span className="badge pattern-badge">{w.p}</span>}
      <SpeakButton lang={lang} text={w.t} compact />
    </li>
  )
}

function Explorer({ lang }: { lang: Language }) {
  const { state, updateLang, logActivity } = useStore()
  const known = state.langs.fusha.roots ?? {}
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<Root | null>(null)

  const list = useMemo(() => {
    const n = q.trim().toLowerCase()
    if (!n) return ROOTS
    return ROOTS.filter(
      (r) =>
        r.meaning.toLowerCase().includes(n) ||
        r.tr.replace(/-/g, '').includes(n.replace(/-/g, '')) ||
        r.r.includes(n) ||
        r.words.some((w) => w.de.toLowerCase().includes(n) || w.tr.toLowerCase().includes(n) || w.t.includes(n)),
    )
  }, [q])

  function openRoot(r: Root) {
    setOpen(r)
    if (!known[r.id]) {
      updateLang('fusha', (s) => ({ ...s, roots: { ...(s.roots ?? {}), [r.id]: 1 } }))
      logActivity('fusha', 'root', { xp: 2 })
    }
  }

  if (open) {
    return (
      <section className="card root-detail">
        <button className="btn btn-ghost back-btn" onClick={() => setOpen(null)}>
          <Icon name="back" size={16} /> Alle Wurzeln
        </button>
        <div className="root-hero">
          <span className="root-letters ar" dir="rtl">
            {open.r.split('-').join(' · ')}
          </span>
          <span className="translit">{open.tr}</span>
          <h2>{open.meaning}</h2>
          <p className="muted small">{open.words.length} Wörter aus dieser Wurzel – achte darauf, wie die Muster die Bedeutung verschieben.</p>
        </div>
        <ul className="root-words">
          {open.words.map((w) => (
            <WordLine key={w.t} lang={lang} w={w} />
          ))}
        </ul>
        <div className="speak-item">
          <p className="eyebrow">Sprich die Wortfamilie</p>
          <TargetText lang={lang} t={open.words.map((w) => w.t).join(' · ')} size="md" forceTranslit={false} />
          <SpeakPractice lang={lang} t={open.words.slice(0, 3).map((w) => w.t).join(' ')} tr={open.words.slice(0, 3).map((w) => w.tr).join(' ')} compact />
        </div>
      </section>
    )
  }

  const found = ROOTS.filter((r) => known[r.id]).length
  return (
    <>
      <div className="search-row">
        <span className="search-field">
          <Icon name="search" size={18} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Suche: schreiben, k-t-b, Schule …" aria-label="Wurzeln durchsuchen" />
        </span>
        <span className="muted small">
          {found}/{ROOTS.length} entdeckt
        </span>
      </div>
      <div className="root-grid">
        {list.map((r) => (
          <button key={r.id} className={`root-card ${known[r.id] ? 'known' : ''}`} onClick={() => openRoot(r)}>
            <span className="root-letters ar" dir="rtl">
              {r.r.split('-').join(' ')}
            </span>
            <span className="translit">{r.tr}</span>
            <strong>{r.meaning}</strong>
            <span className="muted small">{r.words.length} Wörter</span>
            {known[r.id] ? (
              <span className="root-flag">
                <Icon name="check" size={14} />
              </span>
            ) : null}
          </button>
        ))}
        {list.length === 0 && <p className="muted">Keine Wurzel gefunden.</p>}
      </div>
    </>
  )
}

/* ---------- Muster ---------- */

function Patterns({ lang }: { lang: Language }) {
  return (
    <div className="pattern-grid">
      <section className="card">
        <h2 className="card-title">
          <Icon name="bulb" size={20} /> So liest du Muster
        </h2>
        <p>
          Muster werden mit der Modellwurzel <span className="ar">ف-ع-ل</span> (f-ʿ-l, „tun“) geschrieben. Setze statt f, ʿ und l die drei Buchstaben einer echten Wurzel ein:
          <strong> fāʿil</strong> + k-t-b = <strong>kātib</strong> (Schreiber).
        </p>
      </section>
      {PATTERNS.map((p) => (
        <section key={p.id} className="card tinted pattern-card" style={{ ['--mc' as string]: 'var(--c6, var(--accent))' }}>
          <div className="pattern-head">
            <TargetText lang={lang} t={p.t} tr={p.tr} size="lg" />
            <SpeakButton lang={lang} text={p.t} compact />
          </div>
          <p>{p.meaning}</p>
          <ul className="example-list">
            {p.examples.map((w) => (
              <li key={w.t}>
                <div className="grow">
                  <TargetText lang={lang} t={w.t} tr={w.tr} size="md" />
                  <span className="muted">{w.de}</span>
                </div>
                <SpeakButton lang={lang} text={w.t} compact />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

/* ---------- Verbstämme ---------- */

function Forms({ lang }: { lang: Language }) {
  return (
    <section className="card">
      <h2 className="card-title">
        <Icon name="list" size={20} /> Die zehn Verbstämme
      </h2>
      <p className="muted">
        Aus einer Wurzel lassen sich bis zu zehn Verben bilden. Jeder Stamm verändert die Bedeutung in eine typische Richtung. Nicht jede Wurzel nutzt alle Stämme – II, V, VIII und X
        sind besonders häufig.
      </p>
      <div className="forms-table" role="table">
        <div className="forms-row head" role="row">
          <span role="columnheader">Stamm</span>
          <span role="columnheader">Muster</span>
          <span role="columnheader">Bedeutung</span>
          <span role="columnheader">Beispiel</span>
        </div>
        {VERB_FORMS.map((f) => (
          <div key={f.n} className="forms-row" role="row">
            <span className="form-n" role="cell">
              {f.n}
            </span>
            <span role="cell" className="form-pattern">
              <TargetText lang={lang} t={`${f.past} – ${f.present}`} tr={f.tr} size="sm" />
              <span className="muted small">
                Verbalnomen: <span className="ar">{f.masdar}</span>
              </span>
            </span>
            <span role="cell">{f.meaning}</span>
            <span role="cell" className="form-example">
              <TargetText lang={lang} t={f.example.t} tr={f.example.tr} size="sm" />
              <span className="muted small">{f.example.de}</span>
              <SpeakButton lang={lang} text={f.example.t} compact />
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ---------- Üben ---------- */

const PATTERN_KEYS: [RegExp, string][] = [
  [/^fāʿil/, 'faail'],
  [/^mafʿūl/, 'mafuul'],
  [/^mafʿal/, 'mafal'],
  [/^mifʿāl/, 'mifaal'],
  [/^faʿʿāl/, 'faaal'],
  [/^faʿīl/, 'faiil'],
  [/^afʿal$/, 'afal'],
  [/^mufaʿʿil/, 'mufaail'],
  [/^tafʿīl/, 'tafiil'],
]

interface Q {
  kind: 'root' | 'pattern'
  root: Root
  word: RootWord
  options: string[]
  answer: number
}

function makeQuestion(): Q {
  const usePattern = Math.random() < 0.4
  if (usePattern) {
    const candidates = ROOTS.flatMap((r) => r.words.filter((w) => w.p && PATTERN_KEYS.some(([re]) => re.test(w.p!))).map((w) => ({ r, w })))
    const { r, w } = pick(candidates)
    const key = PATTERN_KEYS.find(([re]) => re.test(w.p!))![1]
    const right = PATTERNS.find((p) => p.id === key)!
    const wrong = shuffle(PATTERNS.filter((p) => p.id !== key)).slice(0, 3)
    const opts = shuffle([right, ...wrong])
    return { kind: 'pattern', root: r, word: w, options: opts.map((p) => p.meaning), answer: opts.indexOf(right) }
  }
  const root = pick(ROOTS)
  const word = pick(root.words)
  const others = shuffle(ROOTS.filter((r) => r.id !== root.id)).slice(0, 3)
  const opts = shuffle([root, ...others])
  return { kind: 'root', root, word, options: opts.map((r) => `${r.r}  (${r.tr} · ${r.meaning})`), answer: opts.indexOf(root) }
}

function Practice({ lang }: { lang: Language }) {
  const { updateLang, logActivity } = useStore()
  const [q, setQ] = useState<Q>(() => makeQuestion())
  const [chosen, setChosen] = useState<number | null>(null)
  const [score, setScore] = useState({ right: 0, total: 0 })

  function answer(i: number) {
    if (chosen !== null) return
    setChosen(i)
    const ok = i === q.answer
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), total: s.total + 1 }))
    logActivity('fusha', 'root', { correct: ok })
    if (ok) updateLang('fusha', (s) => ({ ...s, roots: { ...(s.roots ?? {}), [q.root.id]: (s.roots?.[q.root.id] ?? 0) + 1 } }))
  }

  return (
    <section className="card quiz root-quiz">
      <div className="row-between">
        <p className="eyebrow">{q.kind === 'root' ? 'Welche Wurzel steckt darin?' : 'Was zeigt das Muster?'}</p>
        <span className="muted small">
          {score.right}/{score.total} richtig
        </span>
      </div>
      <div className="root-quiz-word">
        <TargetText lang={lang} t={q.word.t} tr={q.word.tr} size="xl" />
        <SpeakButton lang={lang} text={q.word.t} compact />
      </div>
      <div className="options">
        {q.options.map((o, k) => {
          const st = chosen === null ? '' : k === q.answer ? 'correct' : k === chosen ? 'wrong' : 'dim'
          return (
            <button key={k} className={`option ${st}`} onClick={() => answer(k)} disabled={chosen !== null} dir="auto">
              {o}
            </button>
          )
        })}
      </div>
      {chosen !== null && (
        <div className={`feedback ${chosen === q.answer ? 'feedback-great' : 'feedback-retry'}`} role="status">
          <div>
            <strong>{chosen === q.answer ? 'Richtig!' : 'Nicht ganz.'}</strong>
            <p>
              <span className="ar">{q.word.t}</span> ({q.word.tr}) = „{q.word.de}“ – Wurzel <span className="ar">{q.root.r}</span> ({q.root.meaning})
              {q.word.p ? `, Muster ${q.word.p}` : ''}.
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => {
              setQ(makeQuestion())
              setChosen(null)
            }}
          >
            Weiter <Icon name="next" size={16} />
          </button>
        </div>
      )}
    </section>
  )
}
