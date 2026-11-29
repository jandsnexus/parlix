import { Fragment, useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import type { Language, Word } from '../data'
import { CATEGORIES } from '../data'
import { Icon } from '../components/Icon'
import { SpeakButton, SpeakPractice, TargetText } from '../components/Speech'
import { speak } from '../lib/speech'
import type { Grade } from '../lib/srs'
import { GRADE_LABELS, isDue, isSolid, previewInterval } from '../lib/srs'
import { allWords, dueWords, newWords, useStore } from '../lib/store'
import { shuffle, uid } from '../lib/util'

type Tab = 'review' | 'decks' | 'lists'

export default function Vocab({ lang }: { lang: Language }) {
  const [tab, setTab] = useState<Tab>('review')
  const [session, setSession] = useState<{ title: string; words: Word[] } | null>(null)

  if (session) {
    return <Session lang={lang} title={session.title} words={session.words} onExit={() => setSession(null)} />
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>Vokabeln</h1>
        <p className="muted">Karteikarten mit Spaced Repetition – jedes Wort kommt genau dann wieder, wenn du es fast vergessen hättest.</p>
      </header>
      <div className="tabs" role="tablist">
        {(
          [
            ['review', 'Wiederholen'],
            ['decks', 'Themen'],
            ['lists', 'Meine Listen'],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={`tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'review' && <ReviewStart lang={lang} onStart={setSession} />}
      {tab === 'decks' && <Decks lang={lang} onStart={setSession} />}
      {tab === 'lists' && <Lists lang={lang} onStart={setSession} />}
    </div>
  )
}

/* ---------- Start der täglichen Wiederholung ---------- */

function ReviewStart({ lang, onStart }: { lang: Language; onStart: (s: { title: string; words: Word[] }) => void }) {
  const { state } = useStore()
  const s = state.langs[lang.id]
  const due = dueWords(lang.id, s)
  const fresh = newWords(lang.id, s, state.settings.newPerDay)
  const total = due.length + fresh.length

  return (
    <section className="card review-start">
      <div className="review-counts">
        <div>
          <span className="big-num">{due.length}</span>
          <span className="muted">fällig</span>
        </div>
        <div>
          <span className="big-num">{fresh.length}</span>
          <span className="muted">neu</span>
        </div>
      </div>
      {total > 0 ? (
        <>
          <p>Bereit? Hör dir jede Karte an und sprich sie laut nach, bevor du dich bewertest.</p>
          <button className="btn btn-primary btn-lg" onClick={() => onStart({ title: 'Tägliche Wiederholung', words: [...shuffle(due), ...fresh] })}>
            <Icon name="play" size={18} />
            {total} Karten starten
          </button>
        </>
      ) : (
        <>
          <p>
            <strong>Alles erledigt für heute.</strong> Deine nächsten Karten kommen morgen wieder.
          </p>
          <button className="btn btn-ghost" onClick={() => onStart({ title: 'Freies Üben', words: shuffle(allWords(lang.id, s)).slice(0, 10) })}>
            <Icon name="shuffle" size={18} />
            10 zufällige Wörter üben
          </button>
        </>
      )}
      <p className="hint">Tastatur: Leertaste = umdrehen · 1–4 = bewerten</p>
    </section>
  )
}

/* ---------- Lernsitzung mit Karteikarten ---------- */

function Session({ lang, title, words, onExit }: { lang: Language; title: string; words: Word[]; onExit: () => void }) {
  const { state, rateCard } = useStore()
  const [queue, setQueue] = useState<Word[]>(words)
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [reverse, setReverse] = useState(false)
  const [stats, setStats] = useState({ again: 0, ok: 0 })
  const card = queue[idx]
  const cards = state.langs[lang.id].cards

  const flip = useCallback(() => {
    if (!flipped && card && state.settings.autoPlay && !reverse) speak(card.t, lang.speechLang, state.settings.rate)
    setFlipped(!flipped)
  }, [flipped, card, state.settings.autoPlay, state.settings.rate, lang.speechLang, reverse])

  useEffect(() => {
    if (card && reverse && state.settings.autoPlay) speak(card.t, lang.speechLang, state.settings.rate)
    // bewusst nur beim Kartenwechsel
  }, [idx, reverse]) // eslint-disable-line

  const rate = useCallback(
    (g: Grade) => {
      if (!card) return
      rateCard(lang.id, card.id, g)
      setStats((s) => (g === 0 ? { ...s, again: s.again + 1 } : { ...s, ok: s.ok + 1 }))
      if (g === 0) setQueue((q) => [...q, card])
      setFlipped(false)
      setIdx((i) => i + 1)
    },
    [card, lang.id, rateCard],
  )

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      if (e.code === 'Space') {
        e.preventDefault()
        flip()
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
        rate((Number(e.key) - 1) as Grade)
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [flip, rate, flipped])

  if (!card) {
    const total = stats.again + stats.ok
    return (
      <div className="page">
        <section className="card center-card">
          <Icon name="star" size={40} className="accent-text" />
          <h1>Sitzung geschafft!</h1>
          <p className="muted">
            {total} Bewertungen · {stats.ok} gewusst · {stats.again} nochmal
          </p>
          <button className="btn btn-primary" onClick={onExit}>
            Zurück zu den Vokabeln
          </button>
        </section>
      </div>
    )
  }

  const c = cards[card.id]
  const status = !c ? 'Neu' : isSolid(c) ? 'Gefestigt' : isDue(c) ? 'Fällig' : 'In Arbeit'
  const cat = CATEGORIES.find((x) => x.id === card.cat)?.name ?? 'Eigene Wörter'

  return (
    <div className="page session">
      <div className="session-top">
        <button className="btn btn-ghost" onClick={onExit}>
          <Icon name="back" size={18} /> Beenden
        </button>
        <span className="muted">{title}</span>
        <button className="btn btn-ghost" onClick={() => setReverse((r) => !r)} aria-pressed={reverse}>
          <Icon name="flip" size={18} /> {reverse ? `${lang.name} → Deutsch` : `Deutsch → ${lang.name}`}
        </button>
      </div>
      <div className="progress-line" aria-label={`Karte ${idx + 1} von ${queue.length}`}>
        <span style={{ width: `${(idx / queue.length) * 100}%` }} />
      </div>

      <div
        className={`flashcard ${flipped ? 'is-flipped' : ''}`}
        onClick={flip}
        role="button"
        tabIndex={0}
        aria-label={flipped ? 'Karte zeigt die Antwort' : 'Karte umdrehen'}
        onKeyDown={(e) => {
          if (e.key === 'Enter') flip()
        }}
      >
        <div className="flashcard-meta">
          <span>{cat}</span>
          <span className="badge">{status}</span>
        </div>
        <div className="flashcard-front">
          {reverse ? <TargetText lang={lang} t={card.t} tr={card.tr} size="xl" forceTranslit={false} /> : <span className="de-big">{card.de}</span>}
          {!flipped && <p className="hint">Tippen zum Umdrehen</p>}
        </div>
        {flipped && (
          <div className="flashcard-back" onClick={(e) => e.stopPropagation()}>
            <div className="divider" />
            {reverse ? (
              <>
                <span className="de-big">{card.de}</span>
                {card.tr && <span className="translit">{card.tr}</span>}
              </>
            ) : (
              <TargetText lang={lang} t={card.t} tr={card.tr} size="xl" />
            )}
            {card.note && <p className="note">{card.note}</p>}
            <SpeakPractice lang={lang} t={card.t} tr={card.tr} compact />
          </div>
        )}
      </div>

      {flipped ? (
        <div className="grade-row">
          {([0, 1, 2, 3] as Grade[]).map((g) => (
            <button key={g} className={`grade grade-${g}`} onClick={() => rate(g)}>
              <strong>{GRADE_LABELS[g]}</strong>
              <span>{previewInterval(c, g)}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="grade-row single">
          <button className="btn btn-primary btn-lg" onClick={flip}>
            Antwort zeigen
          </button>
        </div>
      )}
    </div>
  )
}

/* ---------- Themen (Decks) ---------- */

function StatusDot({ lang, word }: { lang: Language; word: Word }) {
  const { state } = useStore()
  const c = state.langs[lang.id].cards[word.id]
  const cls = !c ? 'new' : isSolid(c) ? 'solid' : 'learning'
  const label = !c ? 'neu' : isSolid(c) ? 'gefestigt' : 'in Arbeit'
  return <span className={`status-dot ${cls}`} title={label} aria-label={label} />
}

function AddToList({ lang, word }: { lang: Language; word: Word }) {
  const { state, updateLang } = useStore()
  const lists = state.langs[lang.id].lists
  if (!lists.length) return null
  return (
    <select
      className="mini-select"
      aria-label={`${word.de} zu Liste hinzufügen`}
      value=""
      onChange={(e) => {
        const id = e.target.value
        updateLang(lang.id, (s) => ({
          ...s,
          lists: s.lists.map((l) => (l.id === id && !l.wordIds.includes(word.id) ? { ...l, wordIds: [...l.wordIds, word.id] } : l)),
        }))
      }}
    >
      <option value="">+ Liste</option>
      {lists.map((l) => (
        <option key={l.id} value={l.id}>
          {l.name}
        </option>
      ))}
    </select>
  )
}

function WordRow({ lang, word, action }: { lang: Language; word: Word; action?: ReactNode }) {
  return (
    <li className="word-row">
      <StatusDot lang={lang} word={word} />
      <span className="word-de">{word.de}</span>
      <TargetText lang={lang} t={word.t} tr={word.tr} size="sm" />
      <span className="word-actions">
        <SpeakButton lang={lang} text={word.t} compact />
        {action ?? <AddToList lang={lang} word={word} />}
      </span>
    </li>
  )
}

function Decks({ lang, onStart }: { lang: Language; onStart: (s: { title: string; words: Word[] }) => void }) {
  const { state } = useStore()
  const s = state.langs[lang.id]
  const words = allWords(lang.id, s)
  const [open, setOpen] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const query = q.trim().toLowerCase()
  const hits = query
    ? words.filter((w) => w.de.toLowerCase().includes(query) || w.t.toLowerCase().includes(query) || (w.tr ?? '').toLowerCase().includes(query))
    : []

  return (
    <div className="deck-grid">
      <div className="search-row" style={{ gridColumn: '1 / -1' }}>
        <span className="search-field">
          <Icon name="search" size={18} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Wort suchen – Deutsch oder ${lang.name}`} aria-label="Wörter durchsuchen" />
        </span>
        <span className="muted small">{words.length} Wörter</span>
      </div>
      {query && (
        <section className="card" style={{ gridColumn: '1 / -1' }}>
          <h3>{hits.length} Treffer</h3>
          <ul className="word-list">
            {hits.slice(0, 40).map((w) => (
              <WordRow key={w.id} lang={lang} word={w} />
            ))}
          </ul>
        </section>
      )}
      {!query && CATEGORIES.map((cat, ci) => {
        const ws = words.filter((w) => w.cat === cat.id)
        if (!ws.length) return null
        const solid = ws.filter((w) => isSolid(s.cards[w.id])).length
        const seen = ws.filter((w) => s.cards[w.id]).length
        const isOpen = open === cat.id
        const firstOfLevel = ci === 0 || CATEGORIES[ci - 1].level !== cat.level
        return (
          <Fragment key={cat.id}>
          {firstOfLevel && <p className="deck-level">Niveau {cat.level}</p>}
          <section className={`card deck tinted ${isOpen ? 'open' : ''}`} style={{ ['--mc' as string]: `var(--c${(ci % 5) + 1})` }}>
            <div className="deck-head">
              <span className="module-icon">
                <Icon name={cat.icon} size={20} />
              </span>
              <div className="grow">
                <h3>{cat.name}</h3>
                <p className="muted small">
                  {seen}/{ws.length} gestartet · {solid} gefestigt
                </p>
              </div>
            </div>
            <div className="bar thin">
              <span style={{ width: `${(solid / ws.length) * 100}%` }} />
            </div>
            <div className="row-gap wrap">
              <button className="btn btn-primary" onClick={() => onStart({ title: cat.name, words: shuffle(ws) })}>
                <Icon name="play" size={16} /> Üben
              </button>
              <button className="btn btn-ghost" onClick={() => setOpen(isOpen ? null : cat.id)} aria-expanded={isOpen}>
                <Icon name="eye" size={16} /> {isOpen ? 'Wörter ausblenden' : 'Wörter ansehen'}
              </button>
            </div>
            {isOpen && (
              <ul className="word-list">
                {ws.map((w) => (
                  <WordRow key={w.id} lang={lang} word={w} />
                ))}
              </ul>
            )}
          </section>
          </Fragment>
        )
      })}
    </div>
  )
}

/* ---------- Persönliche Wortlisten ---------- */

function Lists({ lang, onStart }: { lang: Language; onStart: (s: { title: string; words: Word[] }) => void }) {
  const { state, updateLang } = useStore()
  const s = state.langs[lang.id]
  const words = useMemo(() => allWords(lang.id, s), [lang.id, s])
  const byId = useMemo(() => new Map(words.map((w) => [w.id, w])), [words])
  const [name, setName] = useState('')
  const [form, setForm] = useState({ de: '', t: '', tr: '', list: '' })
  const [error, setError] = useState('')
  const [open, setOpen] = useState<string | null>(null)

  function createList(e: FormEvent) {
    e.preventDefault()
    const n = name.trim()
    if (!n) return
    const id = uid('list')
    updateLang(lang.id, (st) => ({ ...st, lists: [...st.lists, { id, name: n, wordIds: [] }] }))
    setName('')
    setOpen(id)
  }

  function addWord(e: FormEvent) {
    e.preventDefault()
    if (!form.de.trim() || !form.t.trim()) {
      setError('Bitte Deutsch und Übersetzung ausfüllen.')
      return
    }
    setError('')
    const w: Word = { id: uid('c'), cat: 'custom', de: form.de.trim(), t: form.t.trim(), tr: form.tr.trim() || undefined, custom: true }
    updateLang(lang.id, (st) => ({
      ...st,
      custom: [...st.custom, w],
      lists: st.lists.map((l) => (l.id === form.list ? { ...l, wordIds: [...l.wordIds, w.id] } : l)),
    }))
    setForm({ de: '', t: '', tr: '', list: form.list })
  }

  return (
    <div className="lists-layout">
      <section className="card">
        <h2 className="card-title">Neue Liste</h2>
        <form className="inline-form" onSubmit={createList}>
          <label className="sr-only" htmlFor="list-name">
            Name der Liste
          </label>
          <input id="list-name" placeholder="z. B. Restaurant, Reise, Arbeit …" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn btn-primary" type="submit" disabled={!name.trim()}>
            <Icon name="plus" size={16} /> Anlegen
          </button>
        </form>
        <p className="hint">Tipp: Unter „Themen“ kannst du jedes Wort mit „+ Liste“ in deine Listen packen.</p>
      </section>

      <section className="card">
        <h2 className="card-title">Eigenes Wort hinzufügen</h2>
        <form className="stack-form" onSubmit={addWord}>
          <label>
            <span>Deutsch</span>
            <input value={form.de} onChange={(e) => setForm({ ...form, de: e.target.value })} placeholder="z. B. die Rechnung" />
          </label>
          <label>
            <span>{lang.name}</span>
            <input
              value={form.t}
              dir={lang.rtl ? 'rtl' : 'ltr'}
              className={lang.rtl ? 'ar' : undefined}
              onChange={(e) => setForm({ ...form, t: e.target.value })}
              placeholder={lang.id === 'fr' ? "l'addition" : 'الحساب'}
            />
          </label>
          {lang.hasTranslit && (
            <label>
              <span>Umschrift (optional)</span>
              <input value={form.tr} onChange={(e) => setForm({ ...form, tr: e.target.value })} placeholder="al-ḥisāb" />
            </label>
          )}
          <label>
            <span>In Liste</span>
            <select value={form.list} onChange={(e) => setForm({ ...form, list: e.target.value })}>
              <option value="">– keine –</option>
              {s.lists.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary" type="submit">
            <Icon name="plus" size={16} /> Wort speichern
          </button>
        </form>
      </section>

      {s.lists.length === 0 && <p className="muted">Noch keine Listen. Leg oben deine erste an.</p>}
      {s.lists.map((l) => {
        const ws = l.wordIds.map((id) => byId.get(id)).filter(Boolean) as Word[]
        const isOpen = open === l.id
        return (
          <section key={l.id} className="card list-card">
            <div className="deck-head">
              <span className="module-icon">
                <Icon name="list" size={20} />
              </span>
              <div className="grow">
                <h3>{l.name}</h3>
                <p className="muted small">{ws.length} Wörter</p>
              </div>
              <button
                className="icon-btn"
                aria-label={`Liste ${l.name} löschen`}
                onClick={() => {
                  if (window.confirm(`Liste „${l.name}“ löschen? Die Wörter selbst bleiben erhalten.`))
                    updateLang(lang.id, (st) => ({ ...st, lists: st.lists.filter((x) => x.id !== l.id) }))
                }}
              >
                <Icon name="trash" size={18} />
              </button>
            </div>
            <div className="row-gap wrap">
              <button className="btn btn-primary" disabled={!ws.length} onClick={() => onStart({ title: l.name, words: shuffle(ws) })}>
                <Icon name="play" size={16} /> Liste lernen
              </button>
              <button className="btn btn-ghost" onClick={() => setOpen(isOpen ? null : l.id)} aria-expanded={isOpen}>
                <Icon name="eye" size={16} /> {isOpen ? 'Ausblenden' : 'Wörter ansehen'}
              </button>
            </div>
            {isOpen && (
              <ul className="word-list">
                {ws.length === 0 && <li className="muted small">Noch leer.</li>}
                {ws.map((w) => (
                  <WordRow
                    key={w.id}
                    lang={lang}
                    word={w}
                    action={
                      <button
                        className="icon-btn"
                        aria-label={`${w.de} aus Liste entfernen`}
                        onClick={() =>
                          updateLang(lang.id, (st) => ({
                            ...st,
                            lists: st.lists.map((x) => (x.id === l.id ? { ...x, wordIds: x.wordIds.filter((id) => id !== w.id) } : x)),
                          }))
                        }
                      >
                        <Icon name="x" size={16} />
                      </button>
                    }
                  />
                ))}
              </ul>
            )}
          </section>
        )
      })}
    </div>
  )
}
