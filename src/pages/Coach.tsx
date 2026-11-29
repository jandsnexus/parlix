import { useEffect, useMemo, useState } from 'react'
import type { Dialogue, Language } from '../data'
import { PACKS } from '../data'
import { Icon } from '../components/Icon'
import { SpeakButton, SpeakPractice, TargetText } from '../components/Speech'
import { href } from '../lib/router'
import { canSpeak, speak } from '../lib/speech'
import { allWords, dueWords, newWords, streak, todayLog, useStore } from '../lib/store'
import { pick, todayStr } from '../lib/util'

interface Task {
  id: string
  title: string
  desc: string
  icon: string
  current: number
  target: number
  link: string
}

export default function Coach({ lang }: { lang: Language }) {
  const { state } = useStore()
  const s = state.langs[lang.id]
  const pack = PACKS[lang.id]
  const today = todayLog(s)
  const goal = state.settings.dailyGoal
  const st = streak(s)

  const tasks = useMemo<Task[]>(() => {
    const out: Task[] = []
    const due = dueWords(lang.id, s).length
    const fresh = newWords(lang.id, s, state.settings.newPerDay).length
    if (due > 0) {
      const target = Math.min(due + today.reviews, 20)
      out.push({ id: 'review', title: 'Fällige Karten wiederholen', desc: `${due} Karten warten auf dich`, icon: 'cards', current: today.reviews, target, link: href({ lang: lang.id, module: 'vocab' }) })
    } else if (fresh > 0 || today.newCards > 0) {
      const target = Math.min(5, fresh + today.newCards)
      out.push({ id: 'new', title: `${target} neue Wörter lernen`, desc: 'Neue Karteikarten anhören und nachsprechen', icon: 'cards', current: today.newCards, target, link: href({ lang: lang.id, module: 'vocab' }) })
    }
    const nextTopic = pack.grammar.find((t) => !s.grammar[t.id]?.done)
    if (nextTopic) {
      out.push({ id: 'grammar', title: `Grammatik: ${nextTopic.title}`, desc: 'Regel lesen, Tabelle laut mitsprechen, Quiz ab 70 %', icon: 'flask', current: s.grammar[nextTopic.id]?.done ? 1 : 0, target: 1, link: href({ lang: lang.id, module: 'grammar', sub: nextTopic.id }) })
    } else {
      out.push({ id: 'grammar', title: 'Grammatik auffrischen', desc: 'Beantworte 3 Quiz-Fragen oder finde 3 Fehler', icon: 'flask', current: today.grammar, target: 3, link: href({ lang: lang.id, module: 'grammar' }) })
    }
    out.push({ id: 'build', title: '3 Sätze bauen', desc: 'Im Sentence Builder Sätze legen und laut sagen', icon: 'blocks', current: today.sentences, target: 3, link: href({ lang: lang.id, module: 'builder' }) })
    out.push({ id: 'speak', title: '5 Mal laut sprechen', desc: 'Zum Beispiel mit der Sprech-Challenge hier unten', icon: 'mic', current: today.speaking, target: 5, link: '#challenge' })
    out.push({ id: 'dialogue', title: 'Eine Gesprächsszene spielen', desc: 'Echte Alltagssituation – du sprichst deinen Part', icon: 'chat', current: today.dialogues, target: 1, link: '#dialogues' })
    if (lang.id === 'fusha')
      out.push({ id: 'roots', title: '3 Wurzeln entdecken oder üben', desc: 'Wortfamilien statt Einzelwörter', icon: 'roots', current: today.roots, target: 3, link: href({ lang: lang.id, module: 'roots' }) })
    return out
  }, [lang.id, s, pack, today, state.settings.newPerDay])

  const doneCount = tasks.filter((t) => t.current >= t.target).length
  const message =
    today.xp >= goal
      ? 'Tagesziel geschafft! Alles, was du jetzt noch machst, ist Bonus – sprich ruhig noch ein paar Sätze.'
      : doneCount === tasks.length
        ? 'Dein Plan ist erledigt. Für das Tagesziel fehlen nur noch ein paar XP – eine Sprech-Challenge reicht.'
        : st > 1
          ? `Du lernst seit ${st} Tagen am Stück. Halte die Serie – fang mit der ersten offenen Aufgabe an.`
          : 'Schön, dass du da bist! Ich habe dir einen Plan für heute gebaut. Fang oben an und sprich alles laut mit.'

  const tipIdx = Number(todayStr().replace(/-/g, '')) % pack.explanations.length
  const tip = pack.explanations[tipIdx]

  const weak = useMemo(
    () =>
      allWords(lang.id, s)
        .filter((w) => s.cards[w.id] && (s.cards[w.id].lapses > 0 || s.cards[w.id].ease < 2.3))
        .sort((a, b) => s.cards[b.id].lapses - s.cards[a.id].lapses || s.cards[a.id].ease - s.cards[b.id].ease)
        .slice(0, 5),
    [lang.id, s],
  )

  return (
    <div className="page">
      <header className="page-head">
        <h1>Language Coach</h1>
      </header>

      <section className="card coach-hero">
        <span className="coach-avatar" aria-hidden="true">
          <Icon name="coach" size={28} />
        </span>
        <div>
          <p className="coach-msg">{message}</p>
          <p className="muted small">
            Heute: {today.xp} / {goal} XP · {doneCount} von {tasks.length} Aufgaben erledigt
          </p>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">
          <Icon name="target" size={20} /> Dein Plan für heute
        </h2>
        <ol className="task-list">
          {tasks.map((t) => {
            const done = t.current >= t.target
            return (
              <li key={t.id} className={done ? 'done' : ''}>
                <span className="task-check" aria-hidden="true">
                  {done ? <Icon name="check" size={16} /> : <Icon name={t.icon} size={16} />}
                </span>
                <div className="grow">
                  <strong>{t.title}</strong>
                  <span className="muted small">{t.desc}</span>
                  <span className="bar thin">
                    <span style={{ width: `${Math.min(100, (t.current / t.target) * 100)}%` }} />
                  </span>
                </div>
                <span className="small muted">
                  {Math.min(t.current, t.target)}/{t.target}
                </span>
                {!done && (
                  <a className="btn btn-ghost" href={t.link}>
                    Los <Icon name="next" size={14} />
                  </a>
                )}
                <span className="sr-only">{done ? 'erledigt' : 'offen'}</span>
              </li>
            )
          })}
        </ol>
      </section>

      <Dialogues lang={lang} />

      <Challenge lang={lang} />

      {weak.length > 0 && (
        <section className="card">
          <h2 className="card-title">
            <Icon name="bolt" size={20} /> Deine kniffligsten Wörter
          </h2>
          <p className="muted small">Diese Wörter hast du öfter vergessen. Sprich jedes dreimal laut – das hilft mehr als nur lesen.</p>
          <ul className="example-list">
            {weak.map((w) => (
              <li key={w.id}>
                <div className="grow">
                  <TargetText lang={lang} t={w.t} tr={w.tr} size="md" />
                  <span className="muted">{w.de}</span>
                </div>
                <SpeakButton lang={lang} text={w.t} compact />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <h2 className="card-title">
          <Icon name="bulb" size={20} /> Tipp des Tages
        </h2>
        <h3 className="tip-q">{tip.q}</h3>
        <p>{tip.a}</p>
      </section>

      <section className="card">
        <h2 className="card-title">
          <Icon name="list" size={20} /> Erklärungen
        </h2>
        <div className="faq">
          {pack.explanations.map((e) => (
            <details key={e.q}>
              <summary>{e.q}</summary>
              <p>{e.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}

function Challenge({ lang }: { lang: Language }) {
  const pack = PACKS[lang.id]
  const pool = useMemo(() => {
    const items: { t: string; tr?: string; de: string }[] = []
    for (const b of pack.build) {
      items.push({ t: b.tokens.map((x) => x.t).join(' '), tr: b.tokens.every((x) => x.tr) ? b.tokens.map((x) => x.tr).join(' ') : undefined, de: b.de })
    }
    for (const g of pack.grammar) items.push(...g.speak)
    for (const w of pack.words.filter((x) => x.cat === 'basics')) items.push({ t: w.t, tr: w.tr, de: w.de })
    return items
  }, [pack])
  const [item, setItem] = useState(() => pick(pool))
  const [round, setRound] = useState(0)

  return (
    <section className="card challenge" id="challenge">
      <h2 className="card-title">
        <Icon name="mic" size={20} /> Sprech-Challenge
        <span className="muted small push">Runde {round + 1}</span>
      </h2>
      <p className="muted small">Sag diesen Satz auf {lang.name}. Erst versuchen, dann anhören, dann nachsprechen.</p>
      <p className="builder-de">„{item.de}“</p>
      <RevealTarget key={`${round}-${item.t}`} lang={lang} t={item.t} tr={item.tr} />
      <button
        className="btn btn-ghost"
        onClick={() => {
          let n = pick(pool)
          if (pool.length > 1) while (n.t === item.t) n = pick(pool)
          setItem(n)
          setRound((r) => r + 1)
        }}
      >
        <Icon name="shuffle" size={16} /> Neue Challenge
      </button>
    </section>
  )
}

function RevealTarget({ lang, t, tr }: { lang: Language; t: string; tr?: string }) {
  const [shown, setShown] = useState(false)
  return (
    <div className="challenge-reveal">
      {shown ? (
        <TargetText lang={lang} t={t} tr={tr} size="lg" />
      ) : (
        <button className="btn btn-ghost" onClick={() => setShown(true)}>
          <Icon name="eye" size={16} /> Lösung zeigen
        </button>
      )}
      <SpeakPractice lang={lang} t={t} tr={tr} compact onDone={() => setShown(true)} />
    </div>
  )
}

/* ---------- Gesprächsszenen ---------- */

function Dialogues({ lang }: { lang: Language }) {
  const { state } = useStore()
  const done = state.langs[lang.id].dialogues ?? {}
  const list = PACKS[lang.id].dialogues
  const [open, setOpen] = useState<Dialogue | null>(null)

  if (open) return <DialoguePlayer key={open.id} lang={lang} d={open} onClose={() => setOpen(null)} />

  return (
    <section className="card" id="dialogues">
      <h2 className="card-title">
        <Icon name="chat" size={20} /> Gesprächsszenen
      </h2>
      <p className="muted small">Spiel echte Situationen durch: Dein Gegenüber spricht, du antwortest laut. So wird aus Wissen Sprechen.</p>
      <div className="dialogue-list">
        {list.map((d) => (
          <button key={d.id} className="dialogue-card" onClick={() => setOpen(d)}>
            <span className="row-gap">
              <strong>{d.title}</strong>
              <span className="badge">{d.level}</span>
            </span>
            <span className="muted small">{d.situation}</span>
            <span className="small accent-text">{done[d.id] ? `${done[d.id]}× gespielt` : `${d.lines.filter((l) => l.who === 'you').length} Sätze für dich`}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function DialoguePlayer({ lang, d, onClose }: { lang: Language; d: Dialogue; onClose: () => void }) {
  const { state, updateLang, logActivity } = useStore()
  const [idx, setIdx] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [finished, setFinished] = useState(false)
  const line = d.lines[idx]
  const shown = d.lines.slice(0, line?.who === 'them' ? idx + 1 : idx)

  useEffect(() => {
    if (line?.who === 'them' && canSpeak()) speak(line.t, lang.speechLang, state.settings.rate)
    // nur beim Zeilenwechsel
  }, [idx]) // eslint-disable-line

  function next() {
    if (idx + 1 >= d.lines.length) {
      setFinished(true)
      updateLang(lang.id, (s) => ({ ...s, dialogues: { ...(s.dialogues ?? {}), [d.id]: (s.dialogues?.[d.id] ?? 0) + 1 } }))
      logActivity(lang.id, 'dialogue')
      return
    }
    setIdx(idx + 1)
    setRevealed(false)
  }

  return (
    <section className="card" id="dialogues">
      <div className="row-between">
        <h2 className="card-title">
          <Icon name="chat" size={20} /> {d.title}
        </h2>
        <button className="btn btn-ghost" onClick={onClose}>
          <Icon name="x" size={16} /> Schließen
        </button>
      </div>
      <p className="muted small">{d.situation}</p>
      <div className="chat">
        {(finished ? d.lines : shown).map((l, i) => (
          <div key={i} className={`bubble ${l.who}`}>
            <span className="who">{l.who === 'them' ? 'Gegenüber' : 'Du'}</span>
            <TargetText lang={lang} t={l.t} tr={l.tr} size="md" />
            <span className="muted small">{l.de}</span>
            {l.who === 'them' && <SpeakButton lang={lang} text={l.t} compact />}
          </div>
        ))}
      </div>
      {!finished && line.who === 'them' && (
        <button className="btn btn-primary" onClick={next}>
          Weiter <Icon name="next" size={16} />
        </button>
      )}
      {!finished && line.who === 'you' && (
        <div className="your-turn">
          <p className="eyebrow">Du bist dran – sag auf {lang.name}:</p>
          <p className="builder-de">„{line.de}“</p>
          {revealed ? (
            <TargetText lang={lang} t={line.t} tr={line.tr} size="lg" />
          ) : (
            <button className="btn btn-ghost" onClick={() => setRevealed(true)}>
              <Icon name="eye" size={16} /> Lösung zeigen
            </button>
          )}
          <SpeakPractice lang={lang} t={line.t} tr={line.tr} compact onDone={() => setRevealed(true)} />
          <button className="btn btn-primary" onClick={next}>
            Gesagt – weiter <Icon name="next" size={16} />
          </button>
        </div>
      )}
      {finished && (
        <div className="feedback feedback-great" role="status">
          <Icon name="star" size={22} />
          <div>
            <strong>Szene geschafft!</strong>
            <p>Spiel sie morgen noch einmal – beim zweiten Mal kommen die Sätze schon flüssiger.</p>
          </div>
          <button className="btn btn-primary" onClick={onClose}>
            Fertig
          </button>
        </div>
      )}
    </section>
  )
}
