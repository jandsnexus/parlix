import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Icon } from '../../components/Icon'
import { Sphere } from '../../components/Sphere'
import { openModes } from '../../components/ModeMenu'
import type { Exam, Grade, Subject, System } from '../../lib/noten'
import {
  SUBJECT_COLORS,
  SUBJECT_PRESETS,
  SYSTEM_LABEL,
  avgText,
  calcPeriod,
  calcSubject,
  dateText,
  daysUntil,
  finalText,
  gradesOf,
  label,
  needed,
  newGrade,
  noten,
  tone,
  useNoten,
  whatIf,
  word,
} from '../../lib/noten'
import { nhref } from '../../lib/router'
import { ExamSheet, GradeSheet, SubjectSheet, newExam } from './Sheets'
import { Rechner, Statistik, Termine, NotenEinstellungen } from './NotenExtra'

export const NOTEN_DOCK = [
  { view: undefined, label: 'Übersicht', icon: 'grade' },
  { view: 'termine', label: 'Termine', icon: 'calendar' },
  { view: 'rechner', label: 'Rechner', icon: 'calc' },
  { view: 'statistik', label: 'Statistik', icon: 'chart' },
  { view: 'einstellungen', label: 'Mehr', icon: 'settings' },
] as const

/** Offene Formulare (Note, Fach, Termin) zentral verwalten */
export type Open =
  | { kind: 'grade'; grade: Grade; examId?: string }
  | { kind: 'subject'; subject: Subject }
  | { kind: 'exam'; exam: Exam }
  | null

export function Sheets({ open, setOpen, onSubjectDeleted }: { open: Open; setOpen: (o: Open) => void; onSubjectDeleted?: () => void }) {
  if (!open) return null
  if (open.kind === 'grade') return <GradeSheet initial={open.grade} examId={open.examId} onClose={() => setOpen(null)} />
  if (open.kind === 'subject') return <SubjectSheet initial={open.subject} onClose={() => setOpen(null)} onDeleted={onSubjectDeleted} />
  return <ExamSheet initial={open.exam} onClose={() => setOpen(null)} />
}

export default function Noten({ view, id }: { view?: string; id?: string }) {
  if (view === 'fach' && id) return <Fach id={id} />
  if (view === 'termine') return <Termine />
  if (view === 'rechner') return <Rechner />
  if (view === 'statistik') return <Statistik />
  if (view === 'einstellungen') return <NotenEinstellungen />
  return <Overview />
}

/* ---------------- kleine Bausteine ---------------- */

export function Spark({ values, system, w = 92, h = 28 }: { values: number[]; system: System; w?: number; h?: number }) {
  if (values.length < 2) return <svg className="nf-spark" width={w} height={h} aria-hidden="true" />
  const lo = system === 'punkte' ? 0 : 1
  const hi = system === 'punkte' ? 15 : 6
  const y = (v: number) => {
    const q = (v - lo) / (hi - lo)
    return 3 + (system === 'punkte' ? 1 - q : q) * (h - 6)
  }
  const pts = values.map((v, i) => `${(3 + (i / (values.length - 1)) * (w - 6)).toFixed(1)},${y(v).toFixed(1)}`)
  const last = values[values.length - 1]
  return (
    <svg className="nf-spark" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <polyline points={pts.join(' ')} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" opacity="0.55" />
      <circle cx={pts[pts.length - 1].split(',')[0]} cy={y(last)} r="2.6" fill={tone(last, system)} />
    </svg>
  )
}

export function Ring({ value, system, size = 132, children }: { value: number | null; system: System; size?: number; children?: ReactNode }) {
  const q = value == null ? 0 : system === 'punkte' ? value / 15 : (6 - value) / 5
  const r = size / 2 - 7
  const c = 2 * Math.PI * r
  return (
    <div className="nf-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} className="nf-ring-track" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          className="nf-ring-fill"
          style={{ stroke: tone(value, system), strokeDasharray: `${Math.max(0, Math.min(1, q)) * c} ${c}` }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="nf-ring-in">{children}</div>
    </div>
  )
}

function Countdown({ date }: { date: string }) {
  const d = daysUntil(date)
  const text = d === 0 ? 'heute' : d === 1 ? 'morgen' : d < 0 ? `vor ${-d} T.` : `in ${d} T.`
  return <span className={`nf-count ${d <= 2 && d >= 0 ? 'soon' : ''} ${d < 0 ? 'past' : ''}`}>{text}</span>
}

export function ExamRow({ e, sub, onOpen, onGrade }: { e: Exam; sub: Subject; onOpen: () => void; onGrade?: () => void }) {
  return (
    <div className="nf-exam" style={{ ['--sc' as string]: SUBJECT_COLORS[sub.color] }}>
      <button type="button" className="nf-exam-main" onClick={onOpen}>
        <span className="nf-exam-date">
          <b>{dateText(e.date, { day: '2-digit' })}</b>
          <span>{dateText(e.date, { month: 'short' })}</span>
        </span>
        <span className="nf-exam-text">
          <strong>{sub.name}</strong>
          <span>
            {e.kind}
            {e.title ? ` · ${e.title}` : ''}
          </span>
        </span>
        <Countdown date={e.date} />
      </button>
      {onGrade && (
        <button type="button" className="btn btn-primary nf-exam-grade" onClick={onGrade}>
          <Icon name="plus" size={16} /> Note
        </button>
      )}
    </div>
  )
}

/* ---------------- Übersicht ---------------- */

function Overview() {
  const st = useNoten()
  const pc = calcPeriod(st)
  const sys = pc.period.system
  const [open, setOpen] = useState<Open>(null)
  const subs = pc.subjects
  const withAvg = subs.filter((x) => x.calc.final != null)
  const best = [...withAvg].sort((a, b) => (sys === 'punkte' ? (b.calc.avg ?? 0) - (a.calc.avg ?? 0) : (a.calc.avg ?? 9) - (b.calc.avg ?? 9)))[0]
  const targets = subs.filter((x) => x.sub.target != null && x.calc.final != null)
  const reached = targets.filter((x) => (sys === 'punkte' ? (x.calc.final as number) >= (x.sub.target as number) : (x.calc.final as number) <= (x.sub.target as number) + 1e-9))
  const subIds = new Set(subs.map((x) => x.sub.id))
  const upcoming = st.exams.filter((e) => subIds.has(e.subjectId) && !e.gradeId && daysUntil(e.date) >= -14).sort((a, b) => a.date.localeCompare(b.date))
  const recent = st.grades.filter((g) => subIds.has(g.subjectId)).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 6)
  const subOf = (id: string) => subs.find((x) => x.sub.id === id)!.sub

  const addGrade = (sub?: Subject) => {
    const s = sub ?? subs[0]?.sub
    if (s) setOpen({ kind: 'grade', grade: newGrade(s) })
  }

  return (
    <div className="page noten-page">
      <section className="card nf-hero">
        <button type="button" className="nf-hero-orb" aria-label="Bereich wählen" onClick={(e) => openModes(e.currentTarget)}>
          <Sphere detail="grades" label="Parlix Noten" />
        </button>
        <div className="nf-hero-main">
          <p className="eyebrow">{pc.period.name}</p>
          {pc.overall != null ? (
            <>
              <div className="nf-big">
                <span className="nf-big-label">Ø</span>
                <span className="nf-big-num" style={{ color: tone(pc.overall, sys) }}>
                  {avgText(pc.overall, sys)}
                </span>
                <span className="nf-big-word">{word(pc.overall, sys)}</span>
              </div>
              <p className="muted small">
                {withAvg.length} von {subs.length} Fächern benotet · {pc.count} Noten · {st.settings.overall === 'rounded' ? 'aus Zeugnisnoten' : 'genauer Schnitt'}
              </p>
            </>
          ) : (
            <>
              <h1 className="nf-hero-title">Noten</h1>
              <p className="muted small">{subs.length ? 'Trag deine erste Note ein – der Schnitt rechnet sich automatisch.' : SYSTEM_LABEL[sys]}</p>
            </>
          )}
          <div className="nf-hero-chips">
            {best && (
              <span className="chip">
                <Icon name="star" size={14} /> Bestes Fach: {best.sub.name}
              </span>
            )}
            {targets.length > 0 && (
              <span className="chip">
                <Icon name="target" size={14} /> Ziele: {reached.length}/{targets.length}
              </span>
            )}
            {upcoming.length > 0 && (
              <span className="chip">
                <Icon name="calendar" size={14} /> {upcoming.length} {upcoming.length === 1 ? 'Termin' : 'Termine'}
              </span>
            )}
          </div>
          {subs.length > 0 && (
            <div className="row-gap wrap">
              <button type="button" className="btn btn-primary" onClick={() => addGrade()}>
                <Icon name="plus" size={18} /> Note eintragen
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setOpen({ kind: 'subject', subject: noten.newSubject() })}>
                Fach hinzufügen
              </button>
            </div>
          )}
        </div>
      </section>

      {subs.length === 0 && <QuickStart system={sys} onCustom={() => setOpen({ kind: 'subject', subject: noten.newSubject() })} />}

      {upcoming.length > 0 && (
        <section>
          <div className="row-between">
            <h2 className="section-title">Nächste Termine</h2>
            <a className="nf-link" href={nhref('termine')}>
              Alle <Icon name="next" size={14} />
            </a>
          </div>
          <div className="nf-exams">
            {upcoming.slice(0, 3).map((e) => (
              <ExamRow
                key={e.id}
                e={e}
                sub={subOf(e.subjectId)}
                onOpen={() => setOpen({ kind: 'exam', exam: e })}
                onGrade={daysUntil(e.date) <= 0 ? () => setOpen({ kind: 'grade', examId: e.id, grade: { ...newGrade(subOf(e.subjectId), e.kind), categoryId: e.categoryId, date: e.date, title: e.title } }) : undefined}
              />
            ))}
          </div>
        </section>
      )}

      {subs.length > 0 && (
        <section>
          <h2 className="section-title">Fächer</h2>
          <div className="nf-subjects">
            {subs.map(({ sub, calc }) => {
              const vals = calc.cats.flatMap((c) => c.grades).sort((a, b) => a.date.localeCompare(b.date)).map((g) => g.value)
              const ok = sub.target != null && calc.final != null ? (sys === 'punkte' ? calc.final >= sub.target : calc.final <= sub.target + 1e-9) : null
              return (
                <div key={sub.id} className="nf-subject" style={{ ['--sc' as string]: SUBJECT_COLORS[sub.color] }}>
                  <a className="nf-subject-link" href={nhref('fach', sub.id)} aria-label={`${sub.name} öffnen`} />
                  <div className="nf-subject-top">
                    <span className="nf-subject-name">{sub.name}</span>
                    {sub.weight !== 1 && <span className="nf-badge">×{String(sub.weight).replace('.', ',')}</span>}
                  </div>
                  <div className="nf-subject-mid">
                    <span className="nf-subject-avg" style={{ color: tone(calc.avg, sys) }}>
                      {avgText(calc.avg, sys)}
                    </span>
                    <Spark values={vals} system={sys} />
                  </div>
                  <div className="nf-subject-foot">
                    <span>
                      {calc.final != null ? (
                        <>
                          Zeugnis <b>{finalText(calc.final, sys)}</b>
                          {calc.fixed && ' (fest)'}
                        </>
                      ) : (
                        'noch keine Note'
                      )}
                    </span>
                    {ok != null && (
                      <span className={`nf-target ${ok ? 'ok' : 'no'}`}>
                        <Icon name={ok ? 'check' : 'target'} size={13} /> Ziel {finalText(sub.target, sys)}
                      </span>
                    )}
                  </div>
                  <button type="button" className="nf-subject-add" aria-label={`Note in ${sub.name} eintragen`} onClick={() => addGrade(sub)}>
                    <Icon name="plus" size={18} />
                  </button>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section>
          <h2 className="section-title">Zuletzt eingetragen</h2>
          <div className="card nf-list">
            {recent.map((g) => (
              <GradeRow key={g.id} g={g} sub={subOf(g.subjectId)} system={sys} t={st.settings.tendency} onOpen={() => setOpen({ kind: 'grade', grade: g })} showSubject />
            ))}
          </div>
        </section>
      )}

      <Sheets open={open} setOpen={setOpen} />
    </div>
  )
}

function QuickStart({ system, onCustom }: { system: System; onCustom: () => void }) {
  const st = useNoten()
  const [sel, setSel] = useState<string[]>(['Deutsch', 'Mathematik', 'Englisch'])
  const period = st.periods.find((p) => p.id === st.activePeriod)!
  const toggle = (n: string) => setSel((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n]))
  return (
    <section className="card nf-quick">
      <h2 className="card-title">
        <Icon name="sparkle" size={20} /> Schnellstart
      </h2>
      <div className="nf-field">
        <span className="nf-label">Notensystem für {period.name}</span>
        <div className="tabs nf-tabs">
          {(['noten', 'punkte', 'komma'] as const).map((s) => (
            <button key={s} type="button" className={`tab ${system === s ? 'active' : ''}`} onClick={() => noten.savePeriod({ ...period, system: s })}>
              {s === 'noten' ? 'Noten 1–6' : s === 'punkte' ? 'Punkte 0–15' : 'Kommanoten'}
            </button>
          ))}
        </div>
      </div>
      <div className="nf-field">
        <span className="nf-label">Deine Fächer ({sel.length})</span>
        <div className="nf-chips">
          {SUBJECT_PRESETS.map((n) => (
            <button key={n} type="button" className={`chip-btn ${sel.includes(n) ? 'active' : ''}`} onClick={() => toggle(n)}>
              {n}
            </button>
          ))}
        </div>
      </div>
      <div className="row-gap wrap">
        <button type="button" className="btn btn-primary" disabled={!sel.length} onClick={() => noten.addSubjects(SUBJECT_PRESETS.filter((n) => sel.includes(n)))}>
          <Icon name="check" size={18} /> {sel.length} Fächer anlegen
        </button>
        <button type="button" className="btn btn-ghost" onClick={onCustom}>
          Eigenes Fach
        </button>
      </div>
    </section>
  )
}

export function GradeRow({ g, sub, system, t, onOpen, showSubject }: { g: Grade; sub: Subject; system: System; t: number; onOpen: () => void; showSubject?: boolean }) {
  const cat = sub.categories.find((c) => c.id === g.categoryId)
  return (
    <button type="button" className="nf-grow" onClick={onOpen} style={{ ['--sc' as string]: SUBJECT_COLORS[sub.color] }}>
      <span className="nf-gval" style={{ color: tone(g.value, system), borderColor: tone(g.value, system) }}>
        {label(g.value, system, t)}
      </span>
      <span className="nf-gtext">
        <strong>{showSubject ? sub.name : g.title || g.kind}</strong>
        <span>
          {showSubject ? `${g.kind}${g.title ? ` · ${g.title}` : ''}` : [g.title ? g.kind : null, cat?.name].filter(Boolean).join(' · ')}
          {g.weight !== 1 && ` · ×${String(g.weight).replace('.', ',')}`}
        </span>
        {g.note && <em>{g.note}</em>}
      </span>
      <span className="nf-gdate">{dateText(g.date)}</span>
    </button>
  )
}

/* ---------------- Fach ---------------- */

function Fach({ id }: { id: string }) {
  const st = useNoten()
  const sub = st.subjects.find((s) => s.id === id)
  const [open, setOpen] = useState<Open>(null)
  const period = st.periods.find((p) => p.id === sub?.periodId)
  const sys = period?.system ?? 'noten'
  const t = st.settings.tendency
  const [nextCat, setNextCat] = useState<string | null>(null)
  const [nextWeight, setNextWeight] = useState(1)

  const grades = useMemo(() => (sub ? gradesOf(st, sub.id) : []), [st, sub])
  if (!sub || !period) {
    return (
      <div className="page">
        <div className="card center-card">
          <p>Dieses Fach gibt es nicht mehr.</p>
          <a className="btn btn-primary" href={nhref()}>
            Zur Übersicht
          </a>
        </div>
      </div>
    )
  }
  const calc = calcSubject(sub, grades, st.settings.half, sys)
  const catId = nextCat && sub.categories.some((c) => c.id === nextCat) ? nextCat : (sub.categories[0]?.id ?? '')
  const rows = whatIf(st, sub, sys, catId, nextWeight)
  const need = needed(rows)
  const exams = st.exams.filter((e) => e.subjectId === sub.id).sort((a, b) => a.date.localeCompare(b.date))
  const shareSum = sub.categories.reduce((s, c) => s + c.share, 0) || 1
  const targetOpts = rows.map((r) => r.option).filter((o) => sys !== 'noten' || Number.isInteger(o.value))

  return (
    <div className="page noten-page" style={{ ['--sc' as string]: SUBJECT_COLORS[sub.color] }}>
      <nav className="crumbs" aria-label="Brotkrümel">
        <a href={nhref()}>
          <Icon name="back" size={16} /> Noten
        </a>
        <span aria-hidden="true">/</span>
        <span>{sub.name}</span>
      </nav>

      <section className="card nf-fach-hero">
        <Ring value={calc.avg} system={sys}>
          <span className="nf-ring-num" style={{ color: tone(calc.avg, sys) }}>
            {avgText(calc.avg, sys)}
          </span>
          <span className="nf-ring-sub">{calc.avg != null ? word(calc.avg, sys) : 'Ø'}</span>
        </Ring>
        <div className="nf-fach-main">
          <div className="row-between">
            <h1 className="nf-fach-title">
              <i className="nf-dot" /> {sub.name}
            </h1>
            <button type="button" className="icon-btn" aria-label="Fach bearbeiten" onClick={() => setOpen({ kind: 'subject', subject: sub })}>
              <Icon name="edit" size={18} />
            </button>
          </div>
          <p className="muted small">
            {calc.count} {calc.count === 1 ? 'Note' : 'Noten'} · zählt ×{String(sub.weight).replace('.', ',')} im Gesamtschnitt
          </p>
          <div className="nf-final">
            <span>Zeugnis</span>
            <b style={{ color: tone(calc.final, sys) }}>{finalText(calc.final, sys)}</b>
            {calc.fixed && <span className="nf-pill">fest eingetragen</span>}
            {sub.target != null && <span className="nf-pill">Ziel {finalText(sub.target, sys)}</span>}
          </div>
          <div className="nf-catbars">
            {calc.cats.map((c) => (
              <div key={c.cat.id} className="nf-catbar">
                <div className="row-between small">
                  <span>
                    {c.cat.name} <span className="muted">· {Math.round((c.cat.share / shareSum) * 100)} %</span>
                  </span>
                  <b style={{ color: tone(c.avg, sys) }}>{avgText(c.avg, sys)}</b>
                </div>
                <div className="nf-bar">
                  <span style={{ width: `${(c.cat.share / shareSum) * 100}%`, background: c.avg == null ? 'var(--line-strong)' : tone(c.avg, sys) }} />
                </div>
              </div>
            ))}
          </div>
          <div className="row-gap wrap">
            <button type="button" className="btn btn-primary" onClick={() => setOpen({ kind: 'grade', grade: newGrade(sub) })}>
              <Icon name="plus" size={18} /> Note eintragen
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setOpen({ kind: 'exam', exam: newExam(sub) })}>
              <Icon name="calendar" size={16} /> Termin planen
            </button>
          </div>
        </div>
      </section>

      <section className="card nf-goal">
        <h2 className="card-title">
          <Icon name="target" size={20} /> Zielrechner
        </h2>
        <div className="nf-goal-controls">
          <label className="nf-field">
            <span className="nf-label">Ziel im Zeugnis</span>
            <select className="nf-input" value={sub.target ?? ''} onChange={(e) => noten.saveSubject({ ...sub, target: e.target.value === '' ? null : Number(e.target.value) })}>
              <option value="">wählen …</option>
              {targetOpts.map((o) => (
                <option key={o.label} value={o.value}>
                  {sys === 'punkte' ? `${o.label} Punkte` : o.label}
                </option>
              ))}
            </select>
          </label>
          {sub.categories.length > 1 && (
            <label className="nf-field">
              <span className="nf-label">Nächste Note zählt zu</span>
              <select className="nf-input" value={catId} onChange={(e) => setNextCat(e.target.value)}>
                {sub.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="nf-field">
            <span className="nf-label">Gewicht</span>
            <select className="nf-input" value={nextWeight} onChange={(e) => setNextWeight(Number(e.target.value))}>
              {[0.5, 1, 2, 3].map((w) => (
                <option key={w} value={w}>
                  ×{String(w).replace('.', ',')}
                </option>
              ))}
            </select>
          </label>
        </div>

        {sub.target != null && (
          <p className={`nf-need ${need === null ? 'bad' : need === 'safe' ? 'good' : ''}`}>
            {need === 'safe' ? (
              <>Dein Ziel {finalText(sub.target, sys)} ist mit jeder Note sicher.</>
            ) : need === null ? (
              <>Mit einer einzelnen Note ist {finalText(sub.target, sys)} gerade nicht mehr erreichbar – es braucht mehrere gute Noten.</>
            ) : (
              <>
                Du brauchst mindestens <b style={{ color: tone(need.value, sys) }}>{sys === 'punkte' ? `${need.label} Punkte` : `eine ${need.label}`}</b> in der nächsten Note für {sys === 'punkte' ? `${sub.target} Punkte` : `eine ${finalText(sub.target, sys)}`} im Zeugnis.
              </>
            )}
          </p>
        )}

        <p className="nf-label">Was wäre, wenn die nächste Note … ist?</p>
        <div className="nf-whatif">
          {rows.map((r) => (
            <div key={r.option.label} className={`nf-wi ${r.ok === true ? 'ok' : r.ok === false ? 'no' : ''}`}>
              <span className="nf-wi-g" style={{ color: tone(r.option.value, sys) }}>
                {r.option.label}
              </span>
              <span className="nf-wi-a">Ø {avgText(r.avg, sys)}</span>
              <span className="nf-wi-f">→ {finalText(r.final, sys)}</span>
            </div>
          ))}
        </div>
      </section>

      {exams.length > 0 && (
        <section>
          <h2 className="section-title">Termine</h2>
          <div className="nf-exams">
            {exams.map((e) => (
              <ExamRow
                key={e.id}
                e={e}
                sub={sub}
                onOpen={() => setOpen({ kind: 'exam', exam: e })}
                onGrade={!e.gradeId && daysUntil(e.date) <= 0 ? () => setOpen({ kind: 'grade', examId: e.id, grade: { ...newGrade(sub, e.kind), categoryId: e.categoryId, date: e.date, title: e.title } }) : undefined}
              />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="section-title">Alle Noten</h2>
        {grades.length === 0 ? (
          <div className="card center-card">
            <p className="muted">Noch keine Noten in {sub.name}.</p>
          </div>
        ) : (
          <div className="nf-catlists">
            {calc.cats.map((c) => (
              <div key={c.cat.id} className="card nf-list">
                <div className="row-between nf-list-head">
                  <h3>{c.cat.name}</h3>
                  <span className="muted small">
                    Ø <b style={{ color: tone(c.avg, sys) }}>{avgText(c.avg, sys)}</b> · {c.count}
                  </span>
                </div>
                {c.grades.length === 0 && <p className="muted small">Keine Noten</p>}
                {[...c.grades].reverse().map((g) => (
                  <GradeRow key={g.id} g={g} sub={sub} system={sys} t={t} onOpen={() => setOpen({ kind: 'grade', grade: g })} />
                ))}
              </div>
            ))}
          </div>
        )}
      </section>

      <Sheets open={open} setOpen={setOpen} onSubjectDeleted={() => (window.location.hash = nhref())} />
    </div>
  )
}
