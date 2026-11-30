import { useRef, useState } from 'react'
import { Icon } from '../../components/Icon'
import type { System } from '../../lib/noten'
import {
  IHK_KEY,
  KMK_KEY,
  SUBJECT_COLORS,
  SYSTEM_LABEL,
  abiNote,
  asNote,
  avgText,
  calcPeriod,
  comma,
  daysUntil,
  label,
  newGrade,
  noten,
  percentToIhk,
  percentToPoints,
  pointsLabel,
  pointsToNote,
  tone,
  useNoten,
  word,
  overallTimeline,
  dateText,
} from '../../lib/noten'
import { nhref } from '../../lib/router'
import type { Open } from './Noten'
import { ExamRow, Sheets } from './Noten'
import { GradePicker, newExam } from './Sheets'

function Head({ title, sub }: { title: string; sub?: string }) {
  return (
    <header className="page-head">
      <h1>{title}</h1>
      {sub && <p className="muted">{sub}</p>}
    </header>
  )
}

/* ================= Termine ================= */

export function Termine() {
  const st = useNoten()
  const [open, setOpen] = useState<Open>(null)
  const subs = st.subjects.filter((s) => s.periodId === st.activePeriod)
  const subIds = new Set(subs.map((s) => s.id))
  const exams = st.exams.filter((e) => subIds.has(e.subjectId)).sort((a, b) => a.date.localeCompare(b.date))
  const missing = exams.filter((e) => !e.gradeId && daysUntil(e.date) <= 0)
  const week = exams.filter((e) => daysUntil(e.date) > 0 && daysUntil(e.date) <= 7)
  const later = exams.filter((e) => daysUntil(e.date) > 7)
  const done = exams.filter((e) => e.gradeId).reverse()
  const subOf = (id: string) => subs.find((s) => s.id === id)!

  const group = (title: string, list: typeof exams, withGrade = false) =>
    list.length > 0 && (
      <section>
        <h2 className="section-title">{title}</h2>
        <div className="nf-exams">
          {list.map((e) => (
            <ExamRow
              key={e.id}
              e={e}
              sub={subOf(e.subjectId)}
              onOpen={() => setOpen({ kind: 'exam', exam: e })}
              onGrade={withGrade ? () => setOpen({ kind: 'grade', examId: e.id, grade: { ...newGrade(subOf(e.subjectId), e.kind), categoryId: e.categoryId, date: e.date, title: e.title } }) : undefined}
            />
          ))}
        </div>
      </section>
    )

  return (
    <div className="page noten-page">
      <div className="row-between wrap">
        <Head title="Termine" sub="Klassenarbeiten, Tests und Referate im Blick – nach dem Termin trägst du die Note mit einem Tipp ein." />
        <button type="button" className="btn btn-primary" disabled={!subs.length} onClick={() => setOpen({ kind: 'exam', exam: newExam(subs[0]) })}>
          <Icon name="plus" size={18} /> Termin
        </button>
      </div>
      {!subs.length && (
        <div className="card center-card">
          <p className="muted">Lege zuerst deine Fächer an.</p>
          <a className="btn btn-primary" href={nhref()}>
            Zur Übersicht
          </a>
        </div>
      )}
      {subs.length > 0 && !exams.length && (
        <div className="card center-card">
          <Icon name="calendar" size={28} />
          <p className="muted">Noch keine Termine geplant.</p>
        </div>
      )}
      {group('Note fehlt noch', missing, true)}
      {group('Nächste 7 Tage', week)}
      {group('Später', later)}
      {group('Erledigt', done)}
      <Sheets open={open} setOpen={setOpen} />
    </div>
  )
}

/* ================= Rechner ================= */

type Tool = 'schnitt' | 'klausur' | 'tabelle' | 'abi'

export function Rechner() {
  const [tool, setTool] = useState<Tool>('schnitt')
  return (
    <div className="page noten-page">
      <Head title="Rechner" sub="Schnell etwas ausrechnen – ohne dass es in deinen Noten gespeichert wird." />
      <div className="tabs nf-tabs">
        {(
          [
            ['schnitt', 'Durchschnitt'],
            ['klausur', 'Punkte → Note'],
            ['tabelle', 'Punkte-Tabelle'],
            ['abi', 'Abi-Schnitt'],
          ] as const
        ).map(([k, l]) => (
          <button key={k} type="button" className={`tab ${tool === k ? 'active' : ''}`} onClick={() => setTool(k)}>
            {l}
          </button>
        ))}
      </div>
      {tool === 'schnitt' && <Schnitt />}
      {tool === 'klausur' && <Klausur />}
      {tool === 'tabelle' && <Tabelle />}
      {tool === 'abi' && <Abi />}
    </div>
  )
}

function Schnitt() {
  const st = useNoten()
  const t = st.settings.tendency
  const [sys, setSys] = useState<System>(st.periods.find((p) => p.id === st.activePeriod)?.system ?? 'noten')
  const [rows, setRows] = useState<{ v: number; w: number }[]>([])
  const [pick, setPick] = useState(NaN)
  const [w, setW] = useState(1)
  const sum = rows.reduce((s, r) => s + r.w, 0)
  const avg = sum ? rows.reduce((s, r) => s + r.v * r.w, 0) / sum : null
  return (
    <div className="two-col">
      <section className="card">
        <div className="tabs nf-tabs">
          {(['noten', 'punkte', 'komma'] as const).map((s) => (
            <button
              key={s}
              type="button"
              className={`tab ${sys === s ? 'active' : ''}`}
              onClick={() => {
                setSys(s)
                setRows([])
                setPick(NaN)
              }}
            >
              {s === 'noten' ? '1–6' : s === 'punkte' ? '0–15' : 'Komma'}
            </button>
          ))}
        </div>
        <GradePicker system={sys} t={t} value={pick} onChange={setPick} />
        <div className="nf-add-row">
        <div className="nf-chips">
          {[0.5, 1, 2, 3].map((x) => (
            <button key={x} type="button" className={`chip-btn ${w === x ? 'active' : ''}`} onClick={() => setW(x)}>
              ×{String(x).replace('.', ',')}
            </button>
          ))}
        </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!Number.isFinite(pick)}
            onClick={() => {
              setRows([...rows, { v: pick, w }])
              setPick(NaN)
            }}
          >
            <Icon name="plus" size={18} /> Hinzufügen
          </button>
        </div>
      </section>
      <section className="card nf-calc-out">
        <div className="nf-big">
          <span className="nf-big-label">Ø</span>
          <span className="nf-big-num" style={{ color: tone(avg, sys) }}>
            {avgText(avg, sys)}
          </span>
          {avg != null && <span className="nf-big-word">{word(avg, sys)}</span>}
        </div>
        {sys === 'punkte' && avg != null && <p className="muted small">entspricht etwa Note {comma(pointsToNote(avg), 1)}</p>}
        <div className="nf-chips">
          {rows.map((r, i) => (
            <button key={i} type="button" className="nf-token" title="Entfernen" onClick={() => setRows(rows.filter((_, j) => j !== i))} style={{ ['--gc' as string]: tone(r.v, sys) }}>
              {label(r.v, sys, t)}
              {r.w !== 1 && <small>×{String(r.w).replace('.', ',')}</small>}
              <Icon name="x" size={12} />
            </button>
          ))}
          {!rows.length && <p className="muted small">Noten antippen und hinzufügen.</p>}
        </div>
        {rows.length > 0 && (
          <button type="button" className="btn btn-ghost" onClick={() => setRows([])}>
            Leeren
          </button>
        )}
      </section>
    </div>
  )
}

function Klausur() {
  const [got, setGot] = useState('')
  const [max, setMax] = useState('60')
  const [key, setKey] = useState<'kmk' | 'ihk'>('kmk')
  const g = parseFloat(got.replace(',', '.'))
  const m = parseFloat(max.replace(',', '.'))
  const ok = Number.isFinite(g) && Number.isFinite(m) && m > 0 && g >= 0 && g <= m
  const pct = ok ? (g / m) * 100 : null
  const pts = pct != null ? percentToPoints(pct) : null
  const ihk = pct != null ? percentToIhk(pct) : null
  const need = (minPct: number) => (Number.isFinite(m) && m > 0 ? Math.ceil(((minPct / 100) * m - 1e-9) * 2) / 2 : null)

  return (
    <div className="two-col">
      <section className="card">
        <div className="nf-row2">
          <label className="nf-field">
            <span className="nf-label">Erreichte Punkte</span>
            <input className="nf-input nf-input-lg" inputMode="decimal" value={got} placeholder="z. B. 42,5" onChange={(e) => setGot(e.target.value)} />
          </label>
          <label className="nf-field">
            <span className="nf-label">Maximal</span>
            <input className="nf-input nf-input-lg" inputMode="decimal" value={max} onChange={(e) => setMax(e.target.value)} />
          </label>
        </div>
        <div className="tabs nf-tabs">
          <button type="button" className={`tab ${key === 'kmk' ? 'active' : ''}`} onClick={() => setKey('kmk')}>
            Oberstufe (KMK)
          </button>
          <button type="button" className={`tab ${key === 'ihk' ? 'active' : ''}`} onClick={() => setKey('ihk')}>
            Noten 1–6 (IHK)
          </button>
        </div>
        {pct != null && (
          <div className="nf-big">
            <span className="nf-big-num" style={{ color: key === 'kmk' ? tone(pts, 'punkte') : tone(ihk, 'noten') }}>
              {key === 'kmk' ? `${pts} P` : ihk}
            </span>
            <span className="nf-big-word">
              {comma(pct, 1)} % · {key === 'kmk' ? `Note ${pointsLabel(pts as number)} · ${word(pts as number, 'punkte')}` : word(ihk as number, 'noten')}
            </span>
          </div>
        )}
        {got && !ok && <p className="nf-warn small">Bitte gültige Punkte eingeben (0 bis Maximum).</p>}
      </section>
      <section className="card">
        <h3>Notenschlüssel für {Number.isFinite(m) && m > 0 ? comma(m, Number.isInteger(m) ? 0 : 1) : '–'} Punkte</h3>
        <div className="nf-key">
          {key === 'kmk'
            ? KMK_KEY.map((minPct, i) => (
                <div key={i} className={`nf-key-row ${pts === 15 - i ? 'on' : ''}`}>
                  <b style={{ color: tone(15 - i, 'punkte') }}>{15 - i} P</b>
                  <span>{pointsLabel(15 - i)}</span>
                  <span>ab {minPct} %</span>
                  <span>ab {need(minPct) != null ? comma(need(minPct) as number, 1) : '–'}</span>
                </div>
              ))
            : IHK_KEY.map(([minPct, n]) => (
                <div key={n} className={`nf-key-row ${ihk === n ? 'on' : ''}`}>
                  <b style={{ color: tone(n, 'noten') }}>{n}</b>
                  <span>{word(n, 'noten')}</span>
                  <span>ab {minPct} %</span>
                  <span>ab {need(minPct) != null ? comma(need(minPct) as number, 1) : '–'}</span>
                </div>
              ))}
        </div>
        <p className="muted small">Schlüssel können je nach Schule abweichen – im Zweifel gilt der deiner Lehrkraft.</p>
      </section>
    </div>
  )
}

function Tabelle() {
  return (
    <section className="card">
      <div className="nf-table" role="table" aria-label="Punkte in Noten">
        <div className="nf-tr nf-th" role="row">
          <span role="columnheader">Punkte</span>
          <span role="columnheader">Note</span>
          <span role="columnheader">Dezimal</span>
          <span role="columnheader">Bewertung</span>
          <span role="columnheader">ab %</span>
        </div>
        {Array.from({ length: 16 }, (_, i) => 15 - i).map((p) => (
          <div key={p} className="nf-tr" role="row">
            <b style={{ color: tone(p, 'punkte') }}>{p}</b>
            <span>{pointsLabel(p)}</span>
            <span>{p === 0 ? '6,0' : comma(Math.max(0.7, pointsToNote(p)), 1)}</span>
            <span>{word(p, 'punkte')}</span>
            <span>{p === 0 ? '< 20' : KMK_KEY[15 - p]}</span>
          </div>
        ))}
      </div>
      <p className="muted small">Umrechnung: Note = (17 − Punkte) ÷ 3. 0 Punkte entsprechen der 6.</p>
    </section>
  )
}

function Abi() {
  const [p, setP] = useState('')
  const pts = parseInt(p, 10)
  const n = abiNote(pts)
  const steps = [1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0].map((goal) => {
    let min: number | null = null
    for (let x = 300; x <= 900; x++) {
      const v = abiNote(x)
      if (v != null && v <= goal + 1e-9) {
        min = x
        break
      }
    }
    return { goal, min }
  })
  return (
    <div className="two-col">
      <section className="card">
        <label className="nf-field">
          <span className="nf-label">Gesamtpunktzahl (300–900)</span>
          <input className="nf-input nf-input-lg" inputMode="numeric" value={p} placeholder="z. B. 612" onChange={(e) => setP(e.target.value.replace(/\D/g, '').slice(0, 3))} />
        </label>
        {p &&
          (n != null ? (
            <div className="nf-big">
              <span className="nf-big-label">Abi</span>
              <span className="nf-big-num" style={{ color: tone(n, 'komma') }}>
                {comma(n, 1)}
              </span>
              <span className="nf-big-word">bestanden</span>
            </div>
          ) : (
            <p className="nf-warn">{pts < 300 ? 'Unter 300 Punkten ist das Abitur nicht bestanden.' : 'Maximal 900 Punkte möglich.'}</p>
          ))}
        <p className="muted small">Formel der KMK: Note = 17/3 − Punkte/180, auf eine Nachkommastelle abgeschnitten. Ab 823 Punkten gibt es die 1,0. Zum Bestehen gelten zusätzlich Mindestbedingungen deines Bundeslandes.</p>
      </section>
      <section className="card">
        <h3>So viele Punkte brauchst du</h3>
        <div className="nf-key two">
          {steps.map((s) => (
            <div key={s.goal} className={`nf-key-row ${n != null && n <= s.goal && (s.goal === 1 || n > s.goal - 0.5) ? 'on' : ''}`}>
              <b style={{ color: tone(s.goal, 'komma') }}>{comma(s.goal, 1)}</b>
              <span>ab {s.min ?? '–'} Punkten</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

/* ================= Statistik ================= */

export function Statistik() {
  const st = useNoten()
  const pc = calcPeriod(st)
  const sys = pc.period.system
  const subIds = new Set(pc.subjects.map((x) => x.sub.id))
  const grades = st.grades.filter((g) => subIds.has(g.subjectId))
  const timeline = overallTimeline(st)
  const ranked = pc.subjects.filter((x) => x.calc.avg != null).sort((a, b) => (sys === 'punkte' ? (b.calc.avg as number) - (a.calc.avg as number) : (a.calc.avg as number) - (b.calc.avg as number)))
  const dist = [1, 2, 3, 4, 5, 6].map((n) => ({ n, c: grades.filter((g) => Math.min(6, Math.max(1, Math.round(asNote(g.value, sys)))) === n).length }))
  const maxD = Math.max(1, ...dist.map((d) => d.c))
  const byCat = new Map<string, { sum: number; n: number }>()
  for (const x of pc.subjects)
    for (const c of x.calc.cats)
      if (c.avg != null) {
        const k = c.cat.name
        const e = byCat.get(k) ?? { sum: 0, n: 0 }
        byCat.set(k, { sum: e.sum + c.avg, n: e.n + 1 })
      }
  const periods = st.periods.map((p) => ({ p, v: calcPeriod(st, p.id).overall })).filter((x) => x.v != null)
  const bestGrade = grades.length ? grades.reduce((a, b) => ((sys === 'punkte' ? b.value > a.value : b.value < a.value) ? b : a)) : null
  const range = (v: number) => (sys === 'punkte' ? v / 15 : (6 - v) / 5)

  if (!grades.length)
    return (
      <div className="page noten-page">
        <Head title="Statistik" />
        <div className="card center-card">
          <Icon name="chart" size={28} />
          <p className="muted">Sobald du Noten einträgst, siehst du hier Verlauf, Verteilung und Fächervergleich.</p>
        </div>
      </div>
    )

  return (
    <div className="page noten-page">
      <Head title="Statistik" sub={pc.period.name} />
      <section className="nf-kpis">
        <div className="card nf-kpi">
          <span className="muted small">Gesamtschnitt</span>
          <b style={{ color: tone(pc.overall, sys) }}>{avgText(pc.overall, sys)}</b>
        </div>
        <div className="card nf-kpi">
          <span className="muted small">Noten</span>
          <b>{grades.length}</b>
        </div>
        <div className="card nf-kpi">
          <span className="muted small">Beste Note</span>
          <b style={{ color: tone(bestGrade?.value ?? null, sys) }}>{bestGrade ? label(bestGrade.value, sys, st.settings.tendency) : '–'}</b>
        </div>
        <div className="card nf-kpi">
          <span className="muted small">Sorgenfach</span>
          <b className="nf-kpi-text">{ranked.length > 1 ? ranked[ranked.length - 1].sub.name : '–'}</b>
        </div>
      </section>

      {timeline.length > 1 && (
        <section className="card">
          <h3 className="card-title">
            <Icon name="chart" size={18} /> Verlauf des Schnitts
          </h3>
          <LineChart points={timeline} system={sys} />
        </section>
      )}

      <div className="two-col">
        <section className="card">
          <h3 className="card-title">Fächer im Vergleich</h3>
          <div className="nf-hbars">
            {ranked.map(({ sub, calc }) => (
              <a key={sub.id} className="nf-hbar" href={nhref('fach', sub.id)}>
                <span className="nf-hbar-name">{sub.name}</span>
                <span className="nf-bar">
                  <span style={{ width: `${Math.max(4, range(calc.avg as number) * 100)}%`, background: SUBJECT_COLORS[sub.color] }} />
                </span>
                <b style={{ color: tone(calc.avg, sys) }}>{avgText(calc.avg, sys)}</b>
              </a>
            ))}
          </div>
        </section>
        <section className="card">
          <h3 className="card-title">Verteilung</h3>
          <div className="nf-dist">
            {dist.map((d) => (
              <div key={d.n} className="nf-dist-col">
                <span className="nf-dist-n">{d.c || ''}</span>
                <span className="nf-dist-bar" style={{ height: `${(d.c / maxD) * 100}%`, background: tone(d.n, 'noten') }} />
                <span className="nf-dist-l">{sys === 'punkte' ? ['15–13', '12–10', '9–7', '6–4', '3–1', '0'][d.n - 1] : d.n}</span>
              </div>
            ))}
          </div>
          {byCat.size > 1 && (
            <div className="nf-catcmp">
              {[...byCat.entries()].map(([k, v]) => (
                <span key={k} className="chip">
                  {k}: <b style={{ color: tone(v.sum / v.n, sys) }}>Ø {avgText(v.sum / v.n, sys)}</b>
                </span>
              ))}
            </div>
          )}
        </section>
      </div>

      {periods.length > 1 && (
        <section className="card">
          <h3 className="card-title">Halbjahre</h3>
          <div className="nf-hbars">
            {periods.map(({ p, v }) => (
              <div key={p.id} className="nf-hbar">
                <span className="nf-hbar-name">{p.name}</span>
                <span className="nf-bar">
                  <span style={{ width: `${Math.max(4, (p.system === 'punkte' ? (v as number) / 15 : (6 - (v as number)) / 5) * 100)}%`, background: tone(v, p.system) }} />
                </span>
                <b>{avgText(v, p.system)}</b>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function LineChart({ points, system }: { points: { date: string; value: number }[]; system: System }) {
  const W = 640
  const H = 200
  const P = { l: 34, r: 12, t: 12, b: 26 }
  const vals = points.map((p) => p.value)
  let lo = Math.min(...vals)
  let hi = Math.max(...vals)
  const pad = Math.max(0.3, (hi - lo) * 0.25)
  lo = Math.max(system === 'punkte' ? 0 : 0.7, lo - pad)
  hi = Math.min(system === 'punkte' ? 15 : 6, hi + pad)
  const x = (i: number) => P.l + (i / Math.max(1, points.length - 1)) * (W - P.l - P.r)
  // bessere Werte oben
  const y = (v: number) => {
    const q = (v - lo) / (hi - lo || 1)
    return P.t + (system === 'punkte' ? 1 - q : q) * (H - P.t - P.b)
  }
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
  const area = `${d} L${x(points.length - 1).toFixed(1)},${H - P.b} L${x(0).toFixed(1)},${H - P.b} Z`
  const ticks = Array.from({ length: 4 }, (_, i) => lo + ((hi - lo) * i) / 3)
  const last = points[points.length - 1]
  return (
    <svg className="nf-line" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Verlauf von ${avgText(points[0].value, system)} auf ${avgText(last.value, system)}`}>
      <defs>
        <linearGradient id="nf-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.28" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((tv) => (
        <g key={tv}>
          <line x1={P.l} x2={W - P.r} y1={y(tv)} y2={y(tv)} className="nf-grid" />
          <text x={P.l - 6} y={y(tv) + 4} className="nf-axis" textAnchor="end">
            {comma(tv, 1)}
          </text>
        </g>
      ))}
      <path d={area} fill="url(#nf-area)" />
      <path d={d} fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.value)} r={i === points.length - 1 ? 4.5 : 2.4} fill={i === points.length - 1 ? tone(p.value, system) : 'var(--accent)'} />
      ))}
      <text x={P.l} y={H - 6} className="nf-axis">
        {dateText(points[0].date)}
      </text>
      <text x={W - P.r} y={H - 6} className="nf-axis" textAnchor="end">
        {dateText(last.date)}
      </text>
    </svg>
  )
}

/* ================= Einstellungen ================= */

export function NotenEinstellungen() {
  const st = useNoten()
  const fileRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [sys, setSys] = useState<System>('noten')
  const [copy, setCopy] = useState(true)
  const [msg, setMsg] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const [delPeriod, setDelPeriod] = useState<string | null>(null)

  const exportFile = () => {
    const blob = new Blob([noten.exportJson()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `parlix-noten-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 2000)
    setMsg('Sicherung wurde heruntergeladen.')
  }

  return (
    <div className="page noten-page">
      <Head title="Einstellungen" sub="Halbjahre, Notensystem, Rundung und Datensicherung." />

      <section className="card">
        <h2 className="card-title">
          <Icon name="layers" size={20} /> Halbjahre
        </h2>
        <div className="nf-periods">
          {st.periods.map((p) => {
            const hasGrades = st.grades.some((g) => st.subjects.some((s) => s.id === g.subjectId && s.periodId === p.id))
            const n = st.subjects.filter((s) => s.periodId === p.id).length
            return (
              <div key={p.id} className={`nf-period ${p.id === st.activePeriod ? 'on' : ''}`}>
                <input className="nf-input" value={p.name} aria-label="Name des Halbjahrs" onChange={(e) => noten.savePeriod({ ...p, name: e.target.value })} />
                <select
                  className="nf-input"
                  value={p.system}
                  disabled={hasGrades}
                  title={hasGrades ? 'Das Notensystem ist fest, sobald Noten eingetragen sind.' : undefined}
                  onChange={(e) => noten.savePeriod({ ...p, system: e.target.value as System })}
                >
                  {(['noten', 'punkte', 'komma'] as const).map((s) => (
                    <option key={s} value={s}>
                      {SYSTEM_LABEL[s]}
                    </option>
                  ))}
                </select>
                <span className="muted small">{n} Fächer</span>
                <div className="row-gap">
                  {p.id === st.activePeriod ? (
                    <span className="nf-pill">aktiv</span>
                  ) : (
                    <button type="button" className="btn btn-ghost" onClick={() => noten.setActive(p.id)}>
                      Öffnen
                    </button>
                  )}
                  {st.periods.length > 1 &&
                    (delPeriod === p.id ? (
                      <button
                        type="button"
                        className="btn btn-ghost nf-danger"
                        onClick={() => {
                          noten.removePeriod(p.id)
                          setDelPeriod(null)
                        }}
                      >
                        Mit allen Noten löschen?
                      </button>
                    ) : (
                      <button type="button" className="icon-btn" aria-label={`${p.name} löschen`} onClick={() => setDelPeriod(p.id)}>
                        <Icon name="trash" size={16} />
                      </button>
                    ))}
                </div>
              </div>
            )
          })}
        </div>
        <div className="nf-newperiod">
          <h3>Neues Halbjahr</h3>
          <div className="nf-row2">
            <input className="nf-input" value={name} placeholder="z. B. 2. Halbjahr 2026/27" onChange={(e) => setName(e.target.value)} />
            <select className="nf-input" value={sys} onChange={(e) => setSys(e.target.value as System)}>
              {(['noten', 'punkte', 'komma'] as const).map((s) => (
                <option key={s} value={s}>
                  {SYSTEM_LABEL[s]}
                </option>
              ))}
            </select>
          </div>
          <label className="setting">
            <span>Fächer und Gewichtung vom aktuellen Halbjahr übernehmen</span>
            <input type="checkbox" checked={copy} onChange={(e) => setCopy(e.target.checked)} />
          </label>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              noten.addPeriod(name, sys, copy ? st.activePeriod : null)
              setName('')
              setMsg('Neues Halbjahr angelegt und geöffnet.')
            }}
          >
            <Icon name="plus" size={18} /> Halbjahr anlegen
          </button>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">
          <Icon name="calc" size={20} /> Berechnung
        </h2>
        <div className="nf-field">
          <span className="nf-label">Wert von + und − (Noten 1–6)</span>
          <div className="tabs nf-tabs">
            <button type="button" className={`tab ${st.settings.tendency === 0.25 ? 'active' : ''}`} onClick={() => noten.setSettings({ tendency: 0.25 })}>
              ± 0,25 (2+ = 1,75)
            </button>
            <button type="button" className={`tab ${st.settings.tendency === 0.33 ? 'active' : ''}`} onClick={() => noten.setSettings({ tendency: 0.33 })}>
              ± 0,33 (2+ = 1,67)
            </button>
          </div>
          <span className="nf-hint">Gilt für neue Noten; bereits eingetragene behalten ihren Wert.</span>
        </div>
        <div className="nf-field">
          <span className="nf-label">Genau x,5 im Zeugnis (Noten 1–6)</span>
          <div className="tabs nf-tabs">
            <button type="button" className={`tab ${st.settings.half === 'worse' ? 'active' : ''}`} onClick={() => noten.setSettings({ half: 'worse' })}>
              2,5 → 3
            </button>
            <button type="button" className={`tab ${st.settings.half === 'better' ? 'active' : ''}`} onClick={() => noten.setSettings({ half: 'better' })}>
              2,5 → 2 (für dich)
            </button>
          </div>
          <span className="nf-hint">Punkte werden immer ab x,5 aufgerundet.</span>
        </div>
        <div className="nf-field">
          <span className="nf-label">Gesamtschnitt</span>
          <div className="tabs nf-tabs">
            <button type="button" className={`tab ${st.settings.overall === 'rounded' ? 'active' : ''}`} onClick={() => noten.setSettings({ overall: 'rounded' })}>
              aus Zeugnisnoten
            </button>
            <button type="button" className={`tab ${st.settings.overall === 'exact' ? 'active' : ''}`} onClick={() => noten.setSettings({ overall: 'exact' })}>
              genaue Fachschnitte
            </button>
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">
          <Icon name="download" size={20} /> Daten
        </h2>
        <p className="muted small">Deine Noten bleiben nur auf diesem Gerät. Mit einer Sicherung kannst du sie auf ein anderes Gerät mitnehmen.</p>
        <div className="row-gap wrap">
          <button type="button" className="btn btn-ghost" onClick={exportFile}>
            <Icon name="download" size={16} /> Sicherung speichern
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
            <Icon name="upload" size={16} /> Sicherung laden
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0]
              if (!f) return
              const ok = noten.importJson(await f.text())
              setMsg(ok ? 'Sicherung geladen.' : 'Diese Datei ist keine gültige Parlix-Notensicherung.')
              e.target.value = ''
            }}
          />
          {confirmReset ? (
            <button
              type="button"
              className="btn btn-ghost nf-danger"
              onClick={() => {
                noten.reset()
                setConfirmReset(false)
                setMsg('Alle Noten wurden gelöscht.')
              }}
            >
              Wirklich alles löschen?
            </button>
          ) : (
            <button type="button" className="btn btn-ghost nf-danger" onClick={() => setConfirmReset(true)}>
              <Icon name="trash" size={16} /> Alles löschen
            </button>
          )}
        </div>
        {msg && (
          <p className="nf-msg" role="status">
            {msg}
          </p>
        )}
      </section>

      <section className="card">
        <button type="button" className="btn btn-ghost" onClick={() => window.dispatchEvent(new Event('parlix:lock'))}>
          <Icon name="lock" size={16} /> App sperren
        </button>
      </section>
    </div>
  )
}


