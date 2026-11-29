import type { Language } from '../data'
import { MODULE_COLOR, PACKS, ROOTS, modulesFor } from '../data'
import { Icon } from '../components/Icon'
import { href } from '../lib/router'
import { langProgress, streak, todayLog, totals, useStore, wordStats } from '../lib/store'

const HELLO = {
  fusha: { t: 'أَهْلًا وَسَهْلًا', tr: 'ahlan wa-sahlan', de: 'Herzlich willkommen' },
  fr: { t: 'Bienvenue !', tr: '', de: 'Willkommen' },
  darija: { t: 'مرحبا بيك', tr: 'merḥba bik', de: 'Willkommen' },
}

export function GoalRing({ value, goal, size = 120 }: { value: number; goal: number; size?: number }) {
  const p = Math.min(1, value / goal)
  const r = 44
  const c = 2 * Math.PI * r
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`${value} von ${goal} XP`} className="goal-ring">
      <circle cx="50" cy="50" r={r} className="goal-track" />
      {p > 0 && <circle cx="50" cy="50" r={r} className="goal-fill" strokeDasharray={`${c * p} ${c}`} transform="rotate(-90 50 50)" />}
      <text x="50" y="49" textAnchor="middle" className="goal-num">
        {value}
      </text>
      <text x="50" y="64" textAnchor="middle" className="goal-sub">
        / {goal} XP
      </text>
    </svg>
  )
}

export default function Dashboard({ lang }: { lang: Language }) {
  const { state } = useStore()
  const s = state.langs[lang.id]
  const ws = wordStats(lang.id, s)
  const today = todayLog(s)
  const st = streak(s)
  const tot = totals(s)
  const g = PACKS[lang.id].grammar
  const gDone = g.filter((t) => s.grammar[t.id]?.done).length
  const hello = HELLO[lang.id]

  const stat: Record<string, string> = {
    vocab: ws.due > 0 ? `${ws.due} Karten fällig` : `${ws.seen}/${ws.total} Wörter gestartet`,
    grammar: `${gDone}/${g.length} Themen geschafft`,
    builder: `${tot.sentences} Sätze gebaut`,
    progress: `${langProgress(lang.id, s)} % Gesamtfortschritt`,
    coach: `${PACKS[lang.id].dialogues.length} Gesprächsszenen · Tagesplan`,
    roots: `${Object.keys(s.roots ?? {}).filter((k) => ROOTS.some((r) => r.id === k)).length}/${ROOTS.length} Wurzeln entdeckt`,
  }
  const mods = modulesFor(lang.id)

  return (
    <div className="page">
      <section className="dash-hero card">
        <div>
          <p className="eyebrow">{lang.name}</p>
          <h1 className="dash-hello">
            <span className={lang.rtl ? 'ar' : undefined} dir={lang.rtl ? 'rtl' : 'ltr'}>
              {hello.t}
            </span>
          </h1>
          <p className="muted">
            {hello.tr && <span className="translit-inline">{hello.tr} · </span>}
            {hello.de}
          </p>
          <div className="chip-row">
            <span className="chip">
              <Icon name="fire" size={16} /> {st} {st === 1 ? 'Tag' : 'Tage'} Serie
            </span>
            <span className="chip">
              <Icon name="cards" size={16} /> {ws.due} fällig
            </span>
            <span className="chip">
              <Icon name="mic" size={16} /> {today.speaking} × gesprochen heute
            </span>
          </div>
          <div className="row-gap wrap">
            <a className="btn btn-primary" href={href({ lang: lang.id, module: 'coach' })}>
              <Icon name="play" size={18} />
              Heute weiterlernen
            </a>
            {ws.due > 0 && (
              <a className="btn btn-ghost" href={href({ lang: lang.id, module: 'vocab' })}>
                {ws.due} Karten wiederholen
              </a>
            )}
          </div>
        </div>
        <GoalRing value={today.xp} goal={state.settings.dailyGoal} size={140} />
      </section>

      <div className="module-grid">
        {mods.map((m, i) => (
          <a
            key={m.id}
            className={`module-card ${mods.length === 6 || i < 3 ? 'is-core' : ''}`}
            href={href({ lang: lang.id, module: m.id })}
            style={{ ['--mc' as string]: `var(--c${MODULE_COLOR[m.id]})` }}
          >
            <span className="module-icon big">
              <Icon name={m.icon} size={26} />
            </span>
            <h2>{m.name}</h2>
            <p className="muted">{m.desc}</p>
            <span className="module-stat">{stat[m.id]}</span>
          </a>
        ))}
      </div>
    </div>
  )
}
