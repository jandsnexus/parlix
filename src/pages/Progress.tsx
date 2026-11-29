import type { Language } from '../data'
import { CATEGORIES, PACKS, ROOTS } from '../data'
import { Icon } from '../components/Icon'
import { GoalRing } from './Dashboard'
import { achievements } from '../lib/goals'
import { isSolid } from '../lib/srs'
import { allWords, streak, todayLog, totals, useStore, wordStats } from '../lib/store'
import { addDays, lastDays, todayStr, weekdayShort } from '../lib/util'

export default function Progress({ lang }: { lang: Language }) {
  const { state, resetLang } = useStore()
  const s = state.langs[lang.id]
  const goal = state.settings.dailyGoal
  const ws = wordStats(lang.id, s)
  const t = totals(s)
  const today = todayLog(s)
  const st = streak(s)
  const g = PACKS[lang.id].grammar
  const gDone = g.filter((x) => s.grammar[x.id]?.done).length
  const answered = t.reviews + t.grammar
  const accuracy = answered ? Math.round((t.correct / answered) * 100) : 0
  const days = lastDays(7)
  const maxXp = Math.max(goal * 1.25, ...days.map((d) => s.history[d]?.xp ?? 0))
  const words = allWords(lang.id, s)
  const ach = achievements(lang.id, s)
  const reached = ach.filter((a) => a.current >= a.target).length

  // Niveau-Einschätzung: gefestigte Wörter + geschaffte Grammatik je Stufe
  const levels = (['A1', 'A2', 'B1'] as const).map((lv) => {
    const cats = CATEGORIES.filter((c) => c.level === lv).map((c) => c.id)
    const lw = words.filter((w) => cats.includes(w.cat))
    const vocab = lw.length ? lw.filter((w) => isSolid(s.cards[w.id])).length / lw.length : null
    const gt = g.filter((x) => x.level === lv)
    const gram = gt.length ? gt.filter((x) => s.grammar[x.id]?.done).length / gt.length : null
    const parts = [vocab, gram].filter((x): x is number => x !== null)
    const score = parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : 0
    return { lv, score, vocab, gram }
  })
  const reachedLevel = [...levels].reverse().find((l) => l.score >= 0.6)
  const nextLevel = levels.find((l) => l.score < 0.6)

  // Kalender: letzte 12 Wochen
  const heatDays = lastDays(84)
  const heatLevel = (xp: number) => (xp >= 40 ? 4 : xp >= 20 ? 3 : xp >= 10 ? 2 : xp > 0 ? 1 : 0)
  const activeDays = heatDays.filter((d) => (s.history[d]?.xp ?? 0) > 0).length

  // Wo du übst
  const rootsFound = Object.keys(s.roots ?? {}).filter((k) => ROOTS.some((r) => r.id === k)).length
  const breakdown = [
    { icon: 'cards', label: 'Karten', value: t.reviews, c: 1 },
    { icon: 'flask', label: 'Grammatik', value: t.grammar, c: 2 },
    { icon: 'blocks', label: 'Sätze', value: t.sentences, c: 3 },
    { icon: 'mic', label: 'Gesprochen', value: t.speaking, c: 5 },
    { icon: 'chat', label: 'Dialoge', value: t.dialogues, c: 4 },
    ...(lang.id === 'fusha' ? [{ icon: 'roots', label: 'Wurzeln', value: t.roots, c: 6 }] : []),
  ]
  const maxB = Math.max(1, ...breakdown.map((b) => b.value))

  const upcoming = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(todayStr(), i)
    const n = Object.values(s.cards).filter((c) => (i === 0 ? c.due <= day : c.due === day)).length
    return { day, n }
  })
  const maxUp = Math.max(1, ...upcoming.map((u) => u.n))

  return (
    <div className="page">
      <header className="page-head">
        <h1>Progress</h1>
        <p className="muted">Deine Lernstatistik für {lang.name}: was du geschafft hast, was als Nächstes wiederkommt und welche Ziele du erreicht hast.</p>
      </header>

      <section className="stats-grid">
        <div className="card stat-card goal-card">
          <GoalRing value={today.xp} goal={goal} size={110} />
          <div>
            <h3>Tagesziel</h3>
            <p className="muted small">{today.xp >= goal ? 'Erreicht – stark!' : `Noch ${goal - today.xp} XP bis zum Ziel`}</p>
          </div>
        </div>
        <Stat n={1} icon="fire" value={`${st}`} label={st === 1 ? 'Tag Serie' : 'Tage Serie'} />
        <Stat n={2} icon="star" value={`${ws.solid}/${ws.total}`} label="Wörter gefestigt" />
        <Stat n={3} icon="cards" value={`${ws.due}`} label="heute fällig" />
        <Stat n={4} icon="target" value={`${accuracy} %`} label="Trefferquote" />
        <Stat n={5} icon="mic" value={`${t.speaking}`} label="Mal gesprochen" />
        <Stat n={1} icon="blocks" value={`${t.sentences}`} label="Sätze gebaut" />
        <Stat n={2} icon="flask" value={`${gDone}/${g.length}`} label="Grammatik geschafft" />
      </section>

      <div className="two-col">
        <section className="card">
          <h2 className="card-title">
            <Icon name="target" size={20} /> Dein Niveau
            <span className="level-badge push">{reachedLevel ? `${reachedLevel.lv} erreicht` : 'Start'}</span>
          </h2>
          <p className="muted small">
            {nextLevel
              ? `Nächstes Ziel: ${nextLevel.lv}. Dafür zählen gefestigte Wörter und geschaffte Grammatik-Themen dieser Stufe (ab 60 %).`
              : 'Alle Stufen erreicht – stark! Jetzt heißt es: sprechen, sprechen, sprechen.'}
          </p>
          {levels.map((l) => (
            <div key={l.lv} className="level-row">
              <span className="level-tag">{l.lv}</span>
              <span className="bar">
                <span style={{ width: `${Math.round(l.score * 100)}%` }} />
              </span>
              <span className="small muted">{Math.round(l.score * 100)} %</span>
            </div>
          ))}
          {lang.id === 'fusha' && (
            <p className="small muted">
              Wurzeln entdeckt: {rootsFound}/{ROOTS.length}
            </p>
          )}
        </section>

        <section className="card">
          <h2 className="card-title">
            <Icon name="list" size={20} /> Wo du übst
          </h2>
          <ul className="breakdown">
            {breakdown.map((b) => (
              <li key={b.label} style={{ ['--mc' as string]: `var(--c${b.c}, var(--accent))` }}>
                <Icon name={b.icon} size={18} />
                <span>{b.label}</span>
                <span className="bar thin">
                  <span style={{ width: `${(b.value / maxB) * 100}%` }} />
                </span>
                <span className="small muted">{b.value}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card">
        <h2 className="card-title">
          <Icon name="calendar" size={20} /> Letzte 12 Wochen
          <span className="muted small push">{activeDays} aktive Tage</span>
        </h2>
        <div className="heatmap" role="img" aria-label={`${activeDays} aktive Tage in den letzten 12 Wochen`}>
          {heatDays.map((d) => {
            const xp = s.history[d]?.xp ?? 0
            return <span key={d} className={`heat l${heatLevel(xp)} ${d === todayStr() ? 'today' : ''}`} title={`${d}: ${xp} XP`} />
          })}
        </div>
        <div className="heat-legend">
          weniger <span className="heat" /> <span className="heat l1" /> <span className="heat l2" /> <span className="heat l3" /> <span className="heat l4" /> mehr
        </div>
      </section>

      <div className="two-col">
        <section className="card">
          <h2 className="card-title">
            <Icon name="chart" size={20} /> Letzte 7 Tage
          </h2>
          <div className="bars" role="img" aria-label="XP der letzten sieben Tage">
            <div className="goal-line" style={{ bottom: `calc(22px + (100% - 42px) * ${goal / maxXp})` }}>
              <span>Ziel</span>
            </div>
            {days.map((d) => {
              const xp = s.history[d]?.xp ?? 0
              return (
                <div key={d} className={`bar-col ${d === todayStr() ? 'today' : ''}`}>
                  <span className="bar-val">{xp || ''}</span>
                  <span className="bar-fill" style={{ height: `${(xp / maxXp) * 100}%` }} />
                  <span className="bar-label">{weekdayShort(d)}</span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">
            <Icon name="cards" size={20} /> Wiederholungsplan
          </h2>
          <p className="muted small">So viele Karten kommen in den nächsten Tagen wieder.</p>
          <ul className="upcoming">
            {upcoming.map((u, i) => (
              <li key={u.day}>
                <span className="up-day">{i === 0 ? 'Heute' : i === 1 ? 'Morgen' : weekdayShort(u.day)}</span>
                <span className="bar thin grow">
                  <span style={{ width: `${(u.n / maxUp) * 100}%` }} />
                </span>
                <span className="up-n">{u.n}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card">
        <h2 className="card-title">
          <Icon name="list" size={20} /> Wortschatz nach Themen
        </h2>
        <ul className="mastery">
          {CATEGORIES.map((c) => {
            const cw = words.filter((w) => w.cat === c.id)
            if (!cw.length) return null
            const solid = cw.filter((w) => isSolid(s.cards[w.id])).length
            const seen = cw.filter((w) => s.cards[w.id]).length
            return (
              <li key={c.id}>
                <span>{c.name}</span>
                <span className="bar stacked grow" aria-label={`${solid} gefestigt, ${seen} gestartet von ${cw.length}`}>
                  <span className="seen" style={{ width: `${(seen / cw.length) * 100}%` }} />
                  <span style={{ width: `${(solid / cw.length) * 100}%` }} />
                </span>
                <span className="muted small">
                  {solid}/{cw.length}
                </span>
              </li>
            )
          })}
        </ul>
        <p className="hint">Heller Balken = gestartet, kräftiger Balken = gefestigt (Wiederholung in 7+ Tagen).</p>
      </section>

      <section className="card">
        <h2 className="card-title">
          <Icon name="star" size={20} /> Lernziele
          <span className="muted small push">
            {reached} / {ach.length} erreicht
          </span>
        </h2>
        <div className="achievements">
          {ach.map((a) => {
            const done = a.current >= a.target
            return (
              <div key={a.id} className={`achievement ${done ? 'done' : ''}`}>
                <span className="module-icon">
                  <Icon name={done ? 'check' : a.icon} size={20} />
                </span>
                <div className="grow">
                  <strong>{a.title}</strong>
                  <span className="muted small">{a.desc}</span>
                  <span className="bar thin">
                    <span style={{ width: `${Math.min(100, (a.current / a.target) * 100)}%` }} />
                  </span>
                </div>
                <span className="small muted">
                  {Math.min(a.current, a.target)}/{a.target}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <button
        className="btn btn-ghost danger"
        onClick={() => {
          if (window.confirm(`Deinen gesamten Fortschritt in ${lang.name} zurücksetzen? Das kann nicht rückgängig gemacht werden.`)) resetLang(lang.id)
        }}
      >
        <Icon name="trash" size={16} /> Fortschritt in {lang.name} zurücksetzen
      </button>
    </div>
  )
}

function Stat({ icon, value, label, n }: { icon: string; value: string; label: string; n: number }) {
  return (
    <div className="card stat-card tinted" style={{ ['--mc' as string]: `var(--c${n})` }}>
      <span className="module-icon">
        <Icon name={icon} size={20} />
      </span>
      <span className="stat-value">{value}</span>
      <span className="muted small">{label}</span>
    </div>
  )
}
