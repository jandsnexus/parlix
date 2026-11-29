import { useState } from 'react'
import type { GrammarTopic, Language } from '../data'
import { PACKS } from '../data'
import { Icon } from '../components/Icon'
import { SpeakButton, SpeakPractice, TargetText } from '../components/Speech'
import { href } from '../lib/router'
import { useStore } from '../lib/store'

export default function Grammar({ lang, topicId }: { lang: Language; topicId?: string }) {
  const topics = PACKS[lang.id].grammar
  const topic = topics.find((t) => t.id === topicId)
  if (topic) return <TopicView key={`${lang.id}-${topic.id}`} lang={lang} topic={topic} next={topics[topics.indexOf(topic) + 1]} />
  return <TopicList lang={lang} topics={topics} />
}

function TopicList({ lang, topics }: { lang: Language; topics: GrammarTopic[] }) {
  const { state } = useStore()
  const g = state.langs[lang.id].grammar
  return (
    <div className="page">
      <header className="page-head">
        <h1>Grammar Lab</h1>
        <p className="muted">
          Grammatik zum Sprechen: kurze Regeln, Konjugationstabellen zum Anhören, Sätze zum Nachsprechen und ein Quiz. Ab 70 % gilt ein Thema als geschafft.
        </p>
      </header>
      <div className="topic-grid">
        {topics.map((t, i) => {
          const r = g[t.id]
          return (
            <a
              key={t.id}
              href={href({ lang: lang.id, module: 'grammar', sub: t.id })}
              className={`card topic-card tinted ${r?.done ? 'done' : ''}`}
              style={{ ['--mc' as string]: `var(--c${(i % 5) + 1})` }}
            >
              <div className="topic-top">
                <span className="topic-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="badge">{t.level}</span>
                {r?.done && (
                  <span className="badge badge-ok">
                    <Icon name="check" size={14} /> geschafft
                  </span>
                )}
              </div>
              <h3>{t.title}</h3>
              <p className="muted small">{t.summary}</p>
              {r && <span className="module-stat">Bestes Quiz: {r.best} %</span>}
            </a>
          )
        })}
      </div>
    </div>
  )
}

function TopicView({ lang, topic, next }: { lang: Language; topic: GrammarTopic; next?: GrammarTopic }) {
  return (
    <div className="page topic">
      <header className="page-head">
        <div className="row-gap">
          <span className="badge">{topic.level}</span>
          <span className="muted small">Grammar Lab</span>
        </div>
        <h1>{topic.title}</h1>
        <p className="lead">{topic.summary}</p>
      </header>

      <section className="card">
        <h2 className="card-title">
          <Icon name="bulb" size={20} /> Die Regel
        </h2>
        <ul className="rule-list">
          {topic.rule.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </section>

      {topic.table && (
        <section className="card">
          <h2 className="card-title">
            <Icon name="list" size={20} /> {topic.table.title}
          </h2>
          <p className="hint">Tippe auf eine Zeile zum Anhören – sprich jede Form laut mit.</p>
          <table className="conj-table">
            <tbody>
              {topic.table.rows.map((r, i) => (
                <tr key={i}>
                  <th scope="row">{r.person}</th>
                  <td>
                    <TargetText lang={lang} t={r.t} tr={r.tr} size="md" />
                  </td>
                  <td className="cell-action">
                    <SpeakButton lang={lang} text={r.t} compact label={`${r.person} anhören`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="card">
        <h2 className="card-title">
          <Icon name="eye" size={20} /> Beispiele
        </h2>
        <ul className="example-list">
          {topic.examples.map((ex, i) => (
            <li key={i}>
              <div className="grow">
                <TargetText lang={lang} t={ex.t} tr={ex.tr} size="md" />
                <span className="muted">{ex.de}</span>
              </div>
              <SpeakButton lang={lang} text={ex.t} compact />
            </li>
          ))}
        </ul>
      </section>

      <section className="card speak-card">
        <h2 className="card-title">
          <Icon name="mic" size={20} /> Sprechübung
        </h2>
        <p className="muted">Hör zu, sprich nach – Parlix vergleicht deine Aussprache.</p>
        {topic.speak.map((sp, i) => (
          <div key={i} className="speak-item">
            <TargetText lang={lang} t={sp.t} tr={sp.tr} size="lg" />
            <span className="muted">{sp.de}</span>
            <SpeakPractice lang={lang} t={sp.t} tr={sp.tr} compact />
          </div>
        ))}
      </section>

      <Quiz lang={lang} topic={topic} />

      <div className="row-gap wrap topic-nav">
        <a className="btn btn-ghost" href={href({ lang: lang.id, module: 'grammar' })}>
          <Icon name="back" size={16} /> Alle Themen
        </a>
        {next && (
          <a className="btn btn-primary" href={href({ lang: lang.id, module: 'grammar', sub: next.id })}>
            Nächstes Thema: {next.title} <Icon name="next" size={16} />
          </a>
        )}
      </div>
    </div>
  )
}

function Quiz({ lang, topic }: { lang: Language; topic: GrammarTopic }) {
  const { updateLang, logActivity } = useStore()
  const [i, setI] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const [finished, setFinished] = useState(false)
  const q = topic.quiz[i]

  function answer(k: number) {
    if (chosen !== null) return
    setChosen(k)
    const ok = k === q.answer
    if (ok) setRight((r) => r + 1)
    logActivity(lang.id, 'grammar', { correct: ok })
  }

  function nextQ() {
    if (i + 1 < topic.quiz.length) {
      setI(i + 1)
      setChosen(null)
      return
    }
    const score = Math.round((right / topic.quiz.length) * 100)
    updateLang(lang.id, (s) => {
      const prev = s.grammar[topic.id]
      return {
        ...s,
        grammar: {
          ...s.grammar,
          [topic.id]: { best: Math.max(prev?.best ?? 0, score), attempts: (prev?.attempts ?? 0) + 1, done: (prev?.done ?? false) || score >= 70 },
        },
      }
    })
    setFinished(true)
  }

  function restart() {
    setI(0)
    setChosen(null)
    setRight(0)
    setFinished(false)
  }

  if (finished) {
    const score = Math.round((right / topic.quiz.length) * 100)
    return (
      <section className="card quiz center-card">
        <h2 className="card-title">Quiz-Ergebnis</h2>
        <span className="big-num">{score} %</span>
        <p>{score >= 70 ? 'Thema geschafft! Sprich die Beispiele morgen noch einmal laut – so bleibt es hängen.' : 'Fast – lies die Regel noch einmal und versuch es erneut.'}</p>
        <button className="btn btn-ghost" onClick={restart}>
          Quiz wiederholen
        </button>
      </section>
    )
  }

  return (
    <section className="card quiz">
      <h2 className="card-title">
        <Icon name="target" size={20} /> Interaktive Übung
        <span className="muted small push">
          {i + 1} / {topic.quiz.length}
        </span>
      </h2>
      <p className="quiz-q" dir="auto">
        {q.q}
      </p>
      <div className="options">
        {q.options.map((o, k) => {
          const state = chosen === null ? '' : k === q.answer ? 'correct' : k === chosen ? 'wrong' : 'dim'
          return (
            <button key={k} className={`option ${state}`} onClick={() => answer(k)} disabled={chosen !== null} dir="auto">
              {o}
            </button>
          )
        })}
      </div>
      {chosen !== null && (
        <div className={`feedback ${chosen === q.answer ? 'feedback-great' : 'feedback-retry'}`} role="status">
          <div>
            <strong>{chosen === q.answer ? 'Richtig!' : 'Nicht ganz.'}</strong>
            <p>{q.explain}</p>
          </div>
          <button className="btn btn-primary" onClick={nextQ}>
            {i + 1 < topic.quiz.length ? 'Weiter' : 'Auswerten'} <Icon name="next" size={16} />
          </button>
        </div>
      )}
    </section>
  )
}
