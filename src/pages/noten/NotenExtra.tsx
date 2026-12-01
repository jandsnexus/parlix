import { useRef, useState } from 'react'
import { Icon } from '../../components/Icon'
import type { Kind, System } from '../../lib/noten'
import {
  DEFAULT_WEIGHTS,
  IHK_KEY,
  KINDS,
  KMK_KEY,
  SUBJECT_COLORS,
  SYSTEM_LABEL,
  abiNote,
  asNote,
  avgText,
  calcPeriod,
  comma,
  dateText,
  label,
  noten,
  overallTimeline,
  percentToIhk,
  finalText,
  daysUntil,
  praktikumDays,
  praktikumFor,
  phaseName,
  percentToPoints,
  pointsLabel,
  pointsToNote,
  periodRange,
  tone,
  useNoten,
  word,
} from '../../lib/noten'
import { nhref } from '../../lib/router'
import { todayStr } from '../../lib/util'
import { isUnlocked } from '../../lib/lock'
import { Empty, GradePicker, Seg } from './Sheets'
import { blobToDataUrl, clearBlobs, dataUrlToBlob, getBlob, putBlob } from '../../lib/files'
import { SchoolCard } from './Noten'

function Head({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <header className="sch-head">
      <p className="sch-eyebrow">{eyebrow}</p>
      <h1 className="sch-title">{title}</h1>
    </header>
  )
}

/* ================= Rechner ================= */

type Tool = 'schnitt' | 'klausur' | 'abi'

export function Rechner() {
  const [tool, setTool] = useState<Tool>('schnitt')
  return (
    <div className="page sch-page">
      <Head eyebrow="Rechner" title="Schnell ausrechnen" />
      <Seg<Tool>
        value={tool}
        onChange={setTool}
        items={[
          { value: 'schnitt', label: 'Schnitt' },
          { value: 'klausur', label: 'Punkte → Note' },
          { value: 'abi', label: 'Abi' },
        ]}
      />
      {tool === 'schnitt' && <Schnitt />}
      {tool === 'klausur' && <Klausur />}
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
    <div className="sch-two">
      <section className="sch-card">
        <Seg<System>
          value={sys}
          onChange={(s) => {
            setSys(s)
            setRows([])
            setPick(NaN)
          }}
          items={[
            { value: 'noten', label: '1–6' },
            { value: 'punkte', label: '0–15' },
            { value: 'komma', label: 'Komma' },
          ]}
        />
        <GradePicker system={sys} t={t} value={pick} onChange={setPick} />
        <Seg<number>
          label="Gewicht"
          value={w}
          onChange={setW}
          items={[
            { value: 1, label: 'einfach' },
            { value: 2, label: 'doppelt' },
          ]}
        />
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
      </section>
      <section className="sch-card">
        {avg == null ? (
          <div className="calc-empty">
            <Icon name="calc" size={26} />
            <p>Tippe links Noten an und füge sie hinzu – der Schnitt erscheint hier sofort.</p>
          </div>
        ) : (
          <div className="sch-avg">
            <span className="sch-avg-num" style={{ color: tone(avg, sys) }}>
              {avgText(avg, sys)}
            </span>
            <span className="sch-avg-label">
              Durchschnitt
              <br />
              <em>{word(avg, sys)}</em>
            </span>
          </div>
        )}
        {sys === 'punkte' && avg != null && <p className="sch-meta">entspricht etwa Note {comma(pointsToNote(avg), 1)}</p>}
        <div className="nf-chips">
          {rows.map((r, i) => (
            <button key={i} type="button" className="nf-token" title="Entfernen" onClick={() => setRows(rows.filter((_, j) => j !== i))} style={{ ['--gc' as string]: tone(r.v, sys) }}>
              {label(r.v, sys, t)}
              {r.w !== 1 && <small>×{r.w}</small>}
              <Icon name="x" size={12} />
            </button>
          ))}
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
  const [key, setKey] = useState<'kmk' | 'ihk'>('ihk')
  const g = parseFloat(got.replace(',', '.'))
  const m = parseFloat(max.replace(',', '.'))
  const ok = Number.isFinite(g) && Number.isFinite(m) && m > 0 && g >= 0 && g <= m
  const pct = ok ? (g / m) * 100 : null
  const pts = pct != null ? percentToPoints(pct) : null
  const ihk = pct != null ? percentToIhk(pct) : null
  const need = (minPct: number) => (Number.isFinite(m) && m > 0 ? Math.ceil(((minPct / 100) * m - 1e-9) * 2) / 2 : null)

  return (
    <div className="sch-two">
      <section className="sch-card">
        <div className="nf-row2">
          <label className="nf-field">
            <span className="nf-label">Erreicht</span>
            <input className="nf-input nf-input-lg" inputMode="decimal" value={got} placeholder="42,5" onChange={(e) => setGot(e.target.value)} />
          </label>
          <label className="nf-field">
            <span className="nf-label">Maximal</span>
            <input className="nf-input nf-input-lg" inputMode="decimal" value={max} onChange={(e) => setMax(e.target.value)} />
          </label>
        </div>
        <Seg<'kmk' | 'ihk'>
          value={key}
          onChange={setKey}
          items={[
            { value: 'ihk', label: 'Noten 1–6' },
            { value: 'kmk', label: 'Punkte 0–15' },
          ]}
        />
        {pct != null && (
          <div className="sch-avg">
            <span className="sch-avg-num" style={{ color: key === 'kmk' ? tone(pts, 'punkte') : tone(ihk, 'noten') }}>
              {key === 'kmk' ? pts : ihk}
            </span>
            <span className="sch-avg-label">
              {comma(pct, 1)} %
              <br />
              <em>{key === 'kmk' ? `${pointsLabel(pts as number)} · ${word(pts as number, 'punkte')}` : word(ihk as number, 'noten')}</em>
            </span>
          </div>
        )}
        {got && !ok && <p className="nf-warn">Bitte gültige Punkte eingeben.</p>}
      </section>
      <section className="sch-card">
        <h3 className="sch-card-title">Schlüssel für {Number.isFinite(m) && m > 0 ? comma(m, Number.isInteger(m) ? 0 : 1) : '–'} Punkte</h3>
        <div className="nf-key">
          {key === 'kmk'
            ? KMK_KEY.map((minPct, i) => (
                <div key={i} className={`nf-key-row ${pts === 15 - i ? 'on' : ''}`}>
                  <b style={{ color: tone(15 - i, 'punkte') }}>{15 - i}</b>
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
        <p className="sch-hint">Schlüssel können je nach Schule abweichen.</p>
      </section>
    </div>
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
    <div className="sch-two">
      <section className="sch-card">
        <label className="nf-field">
          <span className="nf-label">Gesamtpunktzahl (300–900)</span>
          <input className="nf-input nf-input-lg" inputMode="numeric" value={p} placeholder="612" onChange={(e) => setP(e.target.value.replace(/\D/g, '').slice(0, 3))} />
        </label>
        {p &&
          (n != null ? (
            <div className="sch-avg">
              <span className="sch-avg-num" style={{ color: tone(n, 'komma') }}>
                {comma(n, 1)}
              </span>
              <span className="sch-avg-label">
                Abiturnote
                <br />
                <em>bestanden</em>
              </span>
            </div>
          ) : (
            <p className="nf-warn">{pts < 300 ? 'Unter 300 Punkten ist das Abitur nicht bestanden.' : 'Maximal 900 Punkte möglich.'}</p>
          ))}
        <p className="sch-hint">KMK-Formel: 17/3 − Punkte/180, auf eine Nachkommastelle abgeschnitten. Ab 823 Punkten gibt es die 1,0.</p>
      </section>
      <section className="sch-card">
        <h3 className="sch-card-title">So viele Punkte brauchst du</h3>
        <div className="nf-key two">
          {steps.map((s) => (
            <div key={s.goal} className="nf-key-row">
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
  const ranked = pc.subjects
    .filter((x) => x.calc.avg != null)
    .sort((a, b) => (sys === 'punkte' ? (b.calc.avg as number) - (a.calc.avg as number) : (a.calc.avg as number) - (b.calc.avg as number)))
  const dist = [1, 2, 3, 4, 5, 6].map((n) => ({ n, c: grades.filter((g) => Math.min(6, Math.max(1, Math.round(asNote(g.value, sys)))) === n).length }))
  const maxD = Math.max(1, ...dist.map((d) => d.c))
  const kinds = KINDS.map((k) => {
    const gs = grades.filter((g) => g.kind === k)
    return { k, n: gs.length, avg: gs.length ? gs.reduce((s, g) => s + g.value, 0) / gs.length : null }
  }).filter((x) => x.n)
  const periods = st.periods.map((p) => ({ p, v: calcPeriod(st, p.id).overall })).filter((x) => x.v != null)
  const range = (v: number) => (sys === 'punkte' ? v / 15 : (6 - v) / 5)
  const t = st.settings.tendency
  const today = todayStr()

  // Beste / schwächste Einzelnote
  const byNote = [...grades].sort((a, b) => asNote(a.value, sys) - asNote(b.value, sys))
  const best = byNote[0]
  const worst = byNote[byNote.length - 1]
  const subName = (id: string) => pc.subjects.find((x) => x.sub.id === id)?.sub.name ?? ''

  // Termine
  const exams = st.exams.filter((e) => subIds.has(e.subjectId) && e.kind !== 'Sonstiges')
  const written = exams.filter((e) => e.date < today).length
  const planned = exams.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date))
  const nextIn = planned.length ? daysUntil(planned[0].date) : null

  // Zeugnis-Vorschau
  const finals = pc.subjects.filter((x) => x.calc.final != null).sort((a, b) => asNote(a.calc.final as number, sys) - asNote(b.calc.final as number, sys))
  const good = finals.filter((x) => asNote(x.calc.final as number, sys) <= 2.5).length
  const risk = finals.filter((x) => asNote(x.calc.final as number, sys) >= 4.5).length

  // Noten pro Monat
  const months = new Map<string, number[]>()
  for (const g of grades) {
    const k = g.date.slice(0, 7)
    months.set(k, [...(months.get(k) ?? []), g.value])
  }
  const monthList = [...months.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-8).map(([k, v]) => ({ k, n: v.length, avg: v.reduce((s, x) => s + x, 0) / v.length }))
  const maxM = Math.max(1, ...monthList.map((m) => m.n))
  const thisMonth = months.get(today.slice(0, 7))?.length ?? 0

  // Praktikum
  const prak = praktikumFor(st)
  const pDays = [...praktikumDays(prak)]
  const pDone = pDays.filter((d) => d <= today).length
  const absent = prak.entries.filter((e) => e.absent)
  const excused = absent.filter((e) => e.excused !== false).length
  const reports = prak.phases.filter((ph) => ph.files.some((f) => f.kind === 'deckblatt' || f.kind === 'seite')).length

  if (!grades.length)
    return (
      <div className="page sch-page">
        <Head eyebrow="Statistik" title="Noch leer" />
        <Empty icon="chart" title="Noch keine Statistik" text="Sobald du Noten einträgst, siehst du hier Verlauf, Verteilung und Fächervergleich." action={{ label: 'Note eintragen', href: nhref() }} />
      </div>
    )

  return (
    <div className="page sch-page">
      <Head eyebrow="Statistik" title={pc.period.name} />
      <section className="sch-stats">
        <div>
          <span className="sch-stat-num" style={{ color: tone(pc.overall, sys) }}>
            {avgText(pc.overall, sys)}
          </span>
          <span className="sch-num-label">Durchschnitt</span>
        </div>
        <div>
          <span className="sch-stat-num">{grades.length}</span>
          <span className="sch-num-label">Noten</span>
        </div>
        <div>
          <span className="sch-stat-num sch-stat-text">{ranked[0]?.sub.name ?? '–'}</span>
          <span className="sch-num-label">Stärkstes Fach</span>
        </div>
        <div>
          <span className="sch-stat-num sch-stat-text">{ranked.length > 1 ? ranked[ranked.length - 1].sub.name : '–'}</span>
          <span className="sch-num-label">Aufpassen bei</span>
        </div>
      </section>

      <section className="sch-stats sch-stats-sm">
        <div>
          <span className="sch-stat-num" style={{ color: tone(best.value, sys) }}>
            {label(best.value, sys, t)}
          </span>
          <span className="sch-num-label">Beste Note · {subName(best.subjectId)}</span>
        </div>
        <div>
          <span className="sch-stat-num" style={{ color: tone(worst.value, sys) }}>
            {label(worst.value, sys, t)}
          </span>
          <span className="sch-num-label">Schwächste · {subName(worst.subjectId)}</span>
        </div>
        <div>
          <span className="sch-stat-num">
            {written}
            <small> / {written + planned.length}</small>
          </span>
          <span className="sch-num-label">Prüfungen geschrieben</span>
        </div>
        <div>
          <span className="sch-stat-num">{nextIn == null ? '–' : nextIn === 0 ? 'heute' : nextIn}</span>
          <span className="sch-num-label">{nextIn == null ? 'Keine Prüfung geplant' : nextIn === 0 ? 'Nächste Prüfung' : `Tage bis ${subName(planned[0].subjectId)}`}</span>
        </div>
      </section>

      {timeline.length > 1 && (
        <section className="sch-card">
          <h3 className="sch-card-title">Verlauf</h3>
          <LineChart points={timeline} system={sys} />
        </section>
      )}

      <div className="sch-two">
        <section className="sch-card">
          <h3 className="sch-card-title">Fächer</h3>
          <div className="nf-hbars">
            {ranked.map(({ sub, calc }) => (
              <a key={sub.id} className="nf-hbar" href={nhref('fach', sub.id)}>
                <span className="nf-hbar-name">{sub.name}</span>
                <span className="sch-bar">
                  <span style={{ width: `${Math.max(4, range(calc.avg as number) * 100)}%`, background: SUBJECT_COLORS[sub.color] }} />
                </span>
                <b style={{ color: tone(calc.avg, sys) }}>{avgText(calc.avg, sys)}</b>
              </a>
            ))}
          </div>
        </section>
        <section className="sch-card">
          <h3 className="sch-card-title">Verteilung</h3>
          <div className="nf-dist">
            {dist.map((d) => (
              <div key={d.n} className="nf-dist-col">
                <span className="nf-dist-n">{d.c || ''}</span>
                <span className="nf-dist-bar" style={{ height: `${(d.c / maxD) * 100}%`, background: tone(d.n, 'noten') }} />
                <span className="nf-dist-l">{sys === 'punkte' ? ['15–13', '12–10', '9–7', '6–4', '3–1', '0'][d.n - 1] : d.n}</span>
              </div>
            ))}
          </div>
          {kinds.length > 0 && (
            <div className="sch-kinds">
              {kinds.map((k) => (
                <div key={k.k} className="sch-kind">
                  <span className="sch-kind-name">{k.k}</span>
                  <span className="sch-kind-avg" style={{ color: tone(k.avg, sys) }}>
                    {avgText(k.avg, sys)}
                  </span>
                  <span className="sch-kind-n">{k.n} {k.n === 1 ? 'Note' : 'Noten'}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="sch-two">
        {finals.length > 0 && (
          <section className="sch-card">
            <h3 className="sch-card-title">Zeugnis-Vorschau</h3>
            <p className="st-sub">
              {good} {good === 1 ? 'Fach' : 'Fächer'} sehr gut oder gut{risk > 0 ? ` · ${risk} gefährdet` : ' · nichts gefährdet'}
            </p>
            <div className="st-zeugnis">
              {finals.map(({ sub, calc }) => (
                <a key={sub.id} href={nhref('fach', sub.id)} className={`st-z ${asNote(calc.final as number, sys) >= 4.5 ? 'risk' : ''}`} style={{ ['--sc' as string]: SUBJECT_COLORS[sub.color] }}>
                  <span className="st-z-name">{sub.name}</span>
                  <b style={{ color: tone(calc.final, sys) }}>{finalText(calc.final, sys)}</b>
                </a>
              ))}
            </div>
          </section>
        )}
        <section className="sch-card">
          <h3 className="sch-card-title">Noten pro Monat</h3>
          <p className="st-sub">
            {thisMonth} {thisMonth === 1 ? 'Note' : 'Noten'} in diesem Monat
          </p>
          <div className="nf-dist st-months">
            {monthList.map((m) => (
              <div key={m.k} className="nf-dist-col" title={`Ø ${avgText(m.avg, sys)}`}>
                <span className="nf-dist-n">{m.n}</span>
                <span className="nf-dist-bar" style={{ height: `${(m.n / maxM) * 100}%`, background: tone(m.avg, sys) }} />
                <span className="nf-dist-l">{dateText(`${m.k}-01`, { month: 'short' }).replace('.', '')}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {pDays.length > 0 && (
        <section className="sch-card">
          <div className="st-head">
            <h3 className="sch-card-title">Praktikum</h3>
            <a className="nf-link" href={nhref('praktikum')}>
              Öffnen <Icon name="next" size={14} />
            </a>
          </div>
          <div className="st-prak">
            <div>
              <b>
                {pDone}
                <small> / {pDays.length}</small>
              </b>
              <span>Tage absolviert</span>
              <span className="sch-bar">
                <span style={{ width: `${Math.max(3, (pDone / pDays.length) * 100)}%`, background: 'var(--accent)' }} />
              </span>
            </div>
            <div>
              <b>{absent.length}</b>
              <span>
                Fehltage{absent.length > 0 ? ` · ${excused} entsch.${absent.length - excused ? `, ${absent.length - excused} unentsch.` : ''}` : ''}
              </span>
            </div>
            <div>
              <b>
                {reports}
                <small> / {prak.phases.length}</small>
              </b>
              <span>Berichte hochgeladen</span>
            </div>
            <div>
              <b style={{ color: tone(pc.praktikum, sys) }}>{avgText(pc.praktikum, sys)}</b>
              <span>
                Schnitt aus {prak.phases.filter((ph) => ph.grade != null).length} {prak.phases.filter((ph) => ph.grade != null).length === 1 ? 'Phase' : 'Phasen'}
              </span>
            </div>
          </div>
          <div className="st-phases">
            {prak.phases.map((ph) => (
              <a key={ph.id} href={nhref('praktikum', ph.id)} className="st-phase">
                <span>{phaseName(ph)}</span>
                <b style={{ color: ph.grade != null ? tone(ph.grade, sys) : undefined }}>{ph.grade != null ? label(ph.grade, sys, t) : '–'}</b>
              </a>
            ))}
          </div>
        </section>
      )}

      {periods.length > 1 && (
        <section className="sch-card">
          <h3 className="sch-card-title">Halbjahre</h3>
          <div className="nf-hbars">
            {periods.map(({ p, v }) => (
              <div key={p.id} className="nf-hbar">
                <span className="nf-hbar-name">{p.name}</span>
                <span className="sch-bar">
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

export function LineChart({ points, system }: { points: { date: string; value: number }[]; system: System }) {
  const W = 640
  const H = 200
  const P = { l: 36, r: 12, t: 14, b: 28 }
  const vals = points.map((p) => p.value)
  let lo = Math.min(...vals)
  let hi = Math.max(...vals)
  const pad = Math.max(0.3, (hi - lo) * 0.25)
  lo = Math.max(system === 'punkte' ? 0 : 0.7, lo - pad)
  hi = Math.min(system === 'punkte' ? 15 : 6, hi + pad)
  const x = (i: number) => P.l + (i / Math.max(1, points.length - 1)) * (W - P.l - P.r)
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
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.18" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((tv) => (
        <g key={tv}>
          <line x1={P.l} x2={W - P.r} y1={y(tv)} y2={y(tv)} className="nf-grid" />
          <text x={P.l - 8} y={y(tv) + 4} className="nf-axis" textAnchor="end">
            {comma(tv, 1)}
          </text>
        </g>
      ))}
      <path d={area} fill="url(#nf-area)" />
      <path d={d} fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.value)} r={i === points.length - 1 ? 4 : 2} fill={i === points.length - 1 ? tone(p.value, system) : 'var(--accent)'} />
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

/* ================= Mehr / Einstellungen ================= */

export function Mehr() {
  const st = useNoten()
  const fileRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [sys, setSys] = useState<System>('noten')
  const [copy, setCopy] = useState(true)
  const [msg, setMsg] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const [delPeriod, setDelPeriod] = useState<string | null>(null)
  const w = st.settings.weights

  const setWeight = (k: Kind, v: number) => noten.setSettings({ weights: { ...w, [k]: Math.max(0.5, Math.min(5, v)) } })

  const exportFile = async () => {
    setMsg('Sicherung wird erstellt …')
    const files: Record<string, string> = {}
    for (const pr of st.praktika)
      for (const ph of pr.phases)
        for (const f of ph.files) {
          const b = await getBlob(f.id).catch(() => undefined)
          if (b) files[f.id] = await blobToDataUrl(b)
        }
    for (const it of st.library.items)
      if (it.file) {
        const b = await getBlob(it.file.id).catch(() => undefined)
        if (b) files[it.file.id] = await blobToDataUrl(b)
      }
    for (const g of st.grades)
      for (const f of g.files ?? []) {
        const b = await getBlob(f.id).catch(() => undefined)
        if (b) files[f.id] = await blobToDataUrl(b)
      }
    const blob = new Blob([noten.exportJson(files)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `parlix-schule-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 5000)
    setMsg(`Sicherung gespeichert${Object.keys(files).length ? ` – mit ${Object.keys(files).length} Dateien und Fotos` : ''}.`)
  }

  const importFile = async (f: File) => {
    const text = await f.text()
    let files: Record<string, string> = {}
    try {
      files = JSON.parse(text)?.files ?? {}
    } catch {
      /* wird unten gemeldet */
    }
    const ok = noten.importJson(text)
    if (ok) for (const [id, u] of Object.entries(files)) await putBlob(id, await dataUrlToBlob(u)).catch(() => undefined)
    setMsg(ok ? 'Sicherung geladen.' : 'Diese Datei ist keine gültige Parlix-Sicherung.')
  }

  return (
    <div className="page sch-page">
      <Head eyebrow="Mehr" title="Einstellungen" />

      <div className="mehr-tools">
        <a className="mehr-tool" href={nhref('statistik')}>
          <span className="mehr-tool-ico">
            <Icon name="chart" size={20} />
          </span>
          <span>
            <strong>Statistik</strong>
            <span>Verlauf, Zeugnis-Vorschau, Praktikum</span>
          </span>
          <Icon name="next" size={16} />
        </a>
        <a className="mehr-tool" href={nhref('rechner')}>
          <span className="mehr-tool-ico">
            <Icon name="calc" size={20} />
          </span>
          <span>
            <strong>Notenrechner</strong>
            <span>Schnitt, Klausur, Abitur</span>
          </span>
          <Icon name="next" size={16} />
        </a>
        <a className="mehr-tool" href={nhref('stundenplan')}>
          <span className="mehr-tool-ico">
            <Icon name="blocks" size={20} />
          </span>
          <span>
            <strong>Stundenplan</strong>
            <span>Bearbeiten, teilen, einfügen</span>
          </span>
          <Icon name="next" size={16} />
        </a>
      </div>

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Du &amp; deine Schule</h2>
        </div>
        <SchoolCard compact />
      </section>

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Gewichtung</h2>
        </div>
        <div className="sch-card compact">
          {KINDS.map((k) => (
            <div key={k} className="sch-weight">
              <span>{k}</span>
              <div className="sch-stepper">
                <button type="button" aria-label={`${k} weniger`} onClick={() => setWeight(k, w[k] - 0.5)}>
                  −
                </button>
                <b>×{String(w[k]).replace('.', ',')}</b>
                <button type="button" aria-label={`${k} mehr`} onClick={() => setWeight(k, w[k] + 0.5)}>
                  +
                </button>
              </div>
            </div>
          ))}
          {KINDS.some((k) => w[k] !== DEFAULT_WEIGHTS[k]) && (
            <button type="button" className="nf-link" onClick={() => noten.setSettings({ weights: { ...DEFAULT_WEIGHTS } })}>
              Zurücksetzen (Schulaufgabe ×2, Rest ×1)
            </button>
          )}
        </div>
      </section>

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Halbjahre</h2>
        </div>
        <div className="sch-card compact">
          {st.periods.map((p) => {
            const hasGrades = st.grades.some((g) => st.subjects.some((s) => s.id === g.subjectId && s.periodId === p.id))
            return (
              <div key={p.id} className={`nf-period ${p.id === st.activePeriod ? 'on' : ''}`}>
                <input className="nf-input" value={p.name} aria-label="Name des Halbjahrs" onChange={(e) => noten.savePeriod({ ...p, name: e.target.value })} />
                <select className="nf-input" value={p.system} disabled={hasGrades} title={hasGrades ? 'Fest, weil schon Noten eingetragen sind' : undefined} onChange={(e) => noten.savePeriod({ ...p, system: e.target.value as System })}>
                  {(['noten', 'punkte', 'komma'] as const).map((s) => (
                    <option key={s} value={s}>
                      {SYSTEM_LABEL[s]}
                    </option>
                  ))}
                </select>
                <div className="nf-row2 nf-dates">
                  <label className="nf-field">
                    <span className="nf-label">Beginn</span>
                    <input className="nf-input" type="date" value={periodRange(p).start} onChange={(e) => noten.savePeriod({ ...p, start: e.target.value || undefined, end: p.end ?? periodRange(p).end })} />
                  </label>
                  <label className="nf-field">
                    <span className="nf-label">Ende</span>
                    <input className="nf-input" type="date" value={periodRange(p).end} onChange={(e) => noten.savePeriod({ ...p, end: e.target.value || undefined, start: p.start ?? periodRange(p).start })} />
                  </label>
                </div>
                <div className="sch-actions">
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
                        Mit Noten löschen?
                      </button>
                    ) : (
                      <button type="button" className="sch-icon" aria-label={`${p.name} löschen`} onClick={() => setDelPeriod(p.id)}>
                        <Icon name="trash" size={16} />
                      </button>
                    ))}
                </div>
              </div>
            )
          })}
          <div className="nf-newperiod">
            <span className="nf-label">Neues Halbjahr</span>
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
            <label className="sch-toggle">
              <span>Fächer übernehmen</span>
              <input type="checkbox" checked={copy} onChange={(e) => setCopy(e.target.checked)} />
            </label>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                noten.addPeriod(name, sys, copy ? st.activePeriod : null)
                setName('')
                setMsg('Neues Halbjahr angelegt.')
              }}
            >
              <Icon name="plus" size={16} /> Anlegen
            </button>
          </div>
        </div>
      </section>

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Berechnung</h2>
        </div>
        <div className="sch-card compact">
          <div className="nf-field">
            <span className="nf-label">Plus und Minus</span>
            <Seg<number>
              value={st.settings.tendency}
              onChange={(v) => noten.setSettings({ tendency: v })}
              items={[
                { value: 0.25, label: '2+ = 1,75' },
                { value: 0.33, label: '2+ = 1,67' },
              ]}
            />
          </div>
          <div className="nf-field">
            <span className="nf-label">Genau x,5 im Zeugnis</span>
            <Seg<'worse' | 'better'>
              value={st.settings.half}
              onChange={(v) => noten.setSettings({ half: v })}
              items={[
                { value: 'worse', label: '2,5 → 3' },
                { value: 'better', label: '2,5 → 2' },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Daten</h2>
        </div>
        <div className="sch-card compact">
          <p className="sch-hint">Alles bleibt nur auf diesem Gerät. Die Sicherung enthält auch Praktikumsdateien und Fotos – damit nimmst du alles auf ein anderes Gerät mit.</p>
          <div className="sch-actions">
            <button type="button" className="btn btn-ghost" onClick={exportFile}>
              <Icon name="download" size={16} /> Sichern
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
              <Icon name="upload" size={16} /> Laden
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                await importFile(f)
                e.target.value = ''
              }}
            />
            {confirmReset ? (
              <button
                type="button"
                className="btn btn-ghost nf-danger"
                onClick={() => {
                  noten.reset()
                  void clearBlobs().catch(() => undefined)
                  setConfirmReset(false)
                  setMsg('Alles gelöscht.')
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
        </div>
      </section>

      {isUnlocked() && (
        <button type="button" className="btn btn-ghost sch-lock" onClick={() => window.dispatchEvent(new Event('parlix:lock'))}>
          <Icon name="lock" size={16} /> Sprachen sperren
        </button>
      )}
    </div>
  )
}
