import { useEffect, useState } from 'react'
import { Icon } from '../../components/Icon'
import { Sphere } from '../../components/Sphere'
import { openModes } from '../../components/ModeMenu'
import type { Exam, Grade, PraktikumEntry, PraktikumPhase, Subject, System } from '../../lib/noten'
import {
  SUBJECT_COLORS,
  SUBJECT_PRESETS,
  avgText,
  calcPeriod,
  calcSubject,
  dateText,
  daysUntil,
  finalText,
  gradesOf,
  label,
  newGrade,
  noten,
  overallTrend,
  periodProgress,
  subjectTimeline,
  comma,
  praktikumDays,
  praktikumFor,
  schoolLine,
  tone,
  dismissNotice,
  useNoten,
  useStorageState,
  word,
} from '../../lib/noten'
import { nhref } from '../../lib/router'
import { todayStr } from '../../lib/util'
import { Empty, EntrySheet, ExamSheet, GradeSheet, PhaseGradeSheet, PhaseSheet, Seg, SubjectSheet, newExam } from './Sheets'
import { Kalender } from './Kalender'
import { Stundenplan, TodayPlan } from './Stundenplan'
import { Bibliothek } from './Galaxy'
import { PraktikumPage } from './Praktikum'
import { Rechner, Statistik, Mehr, LineChart } from './NotenExtra'
import { ImportWelcome } from './Backup'
import { SCHOOL, currentFerien, fpaGroup } from '../../data/school'
import { FerienCard, FerienHint } from './SchoolInfo'
import { UntisToday } from './UntisTab'
import { startAutoSync } from '../../lib/untis'

export const NOTEN_DOCK = [
  { view: undefined, label: 'Übersicht', icon: 'grade' },
  { view: 'stundenplan', label: 'Stunden', icon: 'blocks' },
  { view: 'termine', label: 'Kalender', icon: 'calendar' },
  { view: 'praktikum', label: 'Praktikum', icon: 'briefcase' },
  { view: 'bibliothek', label: 'Galaxy', icon: 'galaxy' },
  { view: 'einstellungen', label: 'Mehr', icon: 'settings' },
] as const

/** Offene Formulare zentral verwalten */
export type Open =
  | { kind: 'grade'; grade: Grade; examId?: string }
  | { kind: 'subject'; subject: Subject }
  | { kind: 'exam'; exam: Exam }
  | { kind: 'phase'; phase: PraktikumPhase }
  | { kind: 'entry'; entry: PraktikumEntry }
  | { kind: 'phasegrade'; phase: PraktikumPhase }
  | null

export function Sheets({ open, setOpen, onSubjectDeleted }: { open: Open; setOpen: (o: Open) => void; onSubjectDeleted?: () => void }) {
  if (!open) return null
  const close = () => setOpen(null)
  switch (open.kind) {
    case 'grade':
      return <GradeSheet initial={open.grade} examId={open.examId} onClose={close} />
    case 'subject':
      return <SubjectSheet initial={open.subject} onClose={close} onDeleted={onSubjectDeleted} />
    case 'exam':
      return <ExamSheet initial={open.exam} onClose={close} />
    case 'phase':
      return <PhaseSheet initial={open.phase} onClose={close} />
    case 'entry':
      return <EntrySheet initial={open.entry} onClose={close} />
    case 'phasegrade':
      return <PhaseGradeSheet phase={open.phase} onClose={close} />
  }
}

/** Warnung, wenn Daten nicht gelesen oder nicht gespeichert werden konnten */
function StorageWarning() {
  const s = useStorageState()
  if (!s.failed && !s.broken) return null
  return (
    <div className="st-warn" role="alert">
      <strong>{s.failed ? 'Änderungen werden nicht gespeichert' : 'Deine alten Daten waren nicht lesbar'}</strong>
      <span>{s.failed ? 'Der Speicher ist voll. Erstelle eine Sicherung, bevor du Parlix schließt.' : 'Sie sind samt Fotos noch auf diesem Gerät. Lade eine Sicherung, falls du eine hast.'}</span>
      <a href={nhref('einstellungen', 'daten')}>Zu „Daten übertragen“</a>
    </div>
  )
}

export default function Noten(props: { view?: string; id?: string }) {
  return (
    <>
      <StorageWarning />
      <View {...props} />
    </>
  )
}

function View({ view, id }: { view?: string; id?: string }) {
  if (view === 'fach' && id) return <Fach id={id} />
  if (view === 'stundenplan') return <Stundenplan id={id} />
  if (view === 'bibliothek') return <Bibliothek />
  if (view === 'termine') return <Kalender />
  if (view === 'praktikum') return <PraktikumPage phaseId={id} />
  if (view === 'rechner') return <Rechner />
  if (view === 'statistik') return <Statistik />
  if (view === 'einstellungen') return <Mehr focus={id} />
  return <Overview />
}

/* ---------------- kleine Bausteine ---------------- */

export function Countdown({ date }: { date: string }) {
  const d = daysUntil(date)
  const text = d === 0 ? 'heute' : d === 1 ? 'morgen' : d < 0 ? `vor ${-d} T.` : `in ${d} T.`
  return <span className={`nf-count ${d <= 2 && d >= 0 ? 'soon' : ''} ${d < 0 ? 'past' : ''}`}>{text}</span>
}

export function ExamRow({ e, sub, onOpen, onGrade, result }: { e: Exam; sub: Subject; onOpen: () => void; onGrade?: () => void; result?: { text: string; color: string } }) {
  return (
    <div className="nf-exam" style={{ ['--sc' as string]: SUBJECT_COLORS[sub.color] }}>
      <button type="button" className="nf-exam-main" onClick={onOpen}>
        <span className="nf-exam-date">
          <b>{dateText(e.date, { day: '2-digit' })}</b>
          <span>{dateText(e.date, { month: 'short' }).replace('.', '')}</span>
        </span>
        <span className="nf-exam-text">
          <strong>{sub.name}</strong>
          <span>
            {e.kind}
            {e.title ? ` · ${e.title}` : ''}
          </span>
        </span>
        {result ? (
          <span className="nf-exam-res" style={{ color: result.color }}>
            {result.text}
          </span>
        ) : (
          !onGrade && <Countdown date={e.date} />
        )}
      </button>
      {onGrade && (
        <button type="button" className="btn btn-primary nf-exam-grade" onClick={onGrade}>
          Note
        </button>
      )}
    </div>
  )
}

export function gradeFromExam(e: Exam, sub: Subject): Open {
  const kind = (['Schulaufgabe', 'Kurzarbeit', 'Mündlich', 'Praktikum'] as const).find((k) => k === e.kind) ?? 'Mündlich'
  return { kind: 'grade', examId: e.id, grade: { ...newGrade(sub, kind), date: e.date, title: e.title } }
}

export function GradeRow({ g, sub, system, t, onOpen, showSubject }: { g: Grade; sub: Subject; system: System; t: number; onOpen: () => void; showSubject?: boolean }) {
  const w = useNoten().settings.weights[g.kind] ?? 1
  return (
    <button type="button" className="nf-grow" onClick={onOpen} style={{ ['--sc' as string]: SUBJECT_COLORS[sub.color] }}>
      <span className="nf-gval" style={{ color: tone(g.value, system) }}>
        {label(g.value, system, t)}
      </span>
      <span className="nf-gtext">
        <strong>{showSubject ? sub.name : g.title || g.kind}</strong>
        <span>{showSubject ? [g.kind, g.title].filter(Boolean).join(' · ') : g.title ? g.kind : ''}</span>
        {g.note && <em>{g.note}</em>}
      </span>
      {g.files?.length ? (
        <span className="nf-gpic" aria-label={`${g.files.length} Foto`}>
          <Icon name="image" size={14} />
          {g.files.length > 1 && g.files.length}
        </span>
      ) : null}
      {w !== 1 && <span className="nf-gw">×{String(w).replace('.', ',')}</span>}
      <span className="nf-gdate">{dateText(g.date)}</span>
    </button>
  )
}

/* ---------------- Übersicht ---------------- */

/** dünner Fortschrittsbalken: Woche x von y im Halbjahr */
function TermBar() {
  const st = useNoten()
  const p = st.periods.find((x) => x.id === st.activePeriod)!
  const pr = periodProgress(p)
  const text =
    pr.state === 'before'
      ? `Beginnt am ${dateText(pr.start, { day: 'numeric', month: 'long' })}`
      : pr.state === 'after'
        ? 'Halbjahr abgeschlossen'
        : `Woche ${pr.week} von ${pr.total} · noch ${pr.left} ${pr.left === 1 ? 'Woche' : 'Wochen'}`
  return (
    <a className="sch-term" href={nhref('einstellungen')} title="Zeitraum unter Mehr → Halbjahre anpassen">
      <span className="sch-term-bar">
        <i style={{ width: `${Math.round(pr.pct * 100)}%` }} />
      </span>
      <span className="sch-term-text">{text}</span>
    </a>
  )
}

/** heutiges Datum als Text – aktualisiert sich nach Mitternacht von selbst */
function useToday() {
  const fmt = () => new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const id = window.setInterval(() => setT(fmt()), 60_000)
    return () => window.clearInterval(id)
  }, [])
  return t
}

function Overview() {
  const st = useNoten()
  // WebUntis (falls verbunden) beim Öffnen der Übersicht aktualisieren
  useEffect(() => startAutoSync(), [])
  const storage = useStorageState()
  const pc = calcPeriod(st)
  const sys = pc.period.system
  const t = st.settings.tendency
  const [open, setOpen] = useState<Open>(null)
  const subs = pc.subjects
  const subIds = new Set(subs.map((x) => x.sub.id))
  const subOf = (id: string) => subs.find((x) => x.sub.id === id)!.sub
  const soon = st.exams.filter((e) => subIds.has(e.subjectId) && !e.gradeId && daysUntil(e.date) >= -14 && daysUntil(e.date) <= 21).sort((a, b) => a.date.localeCompare(b.date))
  const recent = st.grades.filter((g) => subIds.has(g.subjectId)).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 5)
  const pDays = praktikumDays(praktikumFor(st))
  const praktikumToday = pDays.has(todayStr())
  const graded = subs.filter((x) => x.calc.final != null).length
  const school = schoolLine(st.school)
  const trend = overallTrend(st)
  const today = useToday()
  const ferien = currentFerien(todayStr())

  const addGrade = (sub?: Subject) => {
    const s = sub ?? subs[0]?.sub
    if (s) setOpen({ kind: 'grade', grade: newGrade(s) })
  }

  return (
    <div className="page sch-page">
      {ferien && <FerienCard />}
      <section className="sch-hero">
        {/* Die Skulptur vor unserer Schule – Parlix ist für die RWF-FOS gemacht */}
        <div className="sch-hero-photo" aria-hidden="true">
          <img src={SCHOOL.photo} alt="" decoding="async" fetchPriority="high" />
        </div>
        <div className="sch-hero-text">
          <a className="sch-eyebrow sch-school-link" href={nhref('einstellungen', 'schule')} title="Infos zu deiner Schule">
            {school}
          </a>
          <p className="sch-date">{today}</p>
          <p className="sch-period">{pc.period.name}</p>
          <TermBar />
          {!ferien && <FerienHint />}
          {pc.overall != null ? (
            <a className="sch-avg" href={nhref('statistik')} title="Statistik öffnen">
              <span className="sch-avg-num" style={{ color: tone(pc.overall, sys) }}>
                {avgText(pc.overall, sys)}
              </span>
              <span className="sch-avg-label">
                Durchschnitt
                <br />
                <em>{word(pc.overall, sys)}</em>
              </span>
            </a>
          ) : (
            <h1 className="sch-title">{subs.length ? 'Bereit für deine erste Note.' : 'Willkommen.'}</h1>
          )}
          {trend && Math.abs(trend.delta) >= 0.01 && (
            <span className={`sch-trend ${trend.delta > 0 ? 'up' : 'down'}`}>
              <Icon name={trend.delta > 0 ? 'trend-up' : 'trend-down'} size={14} />
              {trend.delta > 0 ? 'besser' : 'schlechter'} um {comma(Math.abs(trend.delta), 2)} seit {dateText(trend.since)}
            </span>
          )}
          {subs.length > 0 && (
            <p className="sch-meta">
              {graded} von {subs.length} Fächern benotet · {pc.count} {pc.count === 1 ? 'Note' : 'Noten'}
              {praktikumToday && ' · heute Praktikum'}
            </p>
          )}
          {subs.length > 0 && (
            <div className="sch-actions">
              <button type="button" className="btn btn-primary" onClick={() => addGrade()}>
                <Icon name="plus" size={18} /> Note eintragen
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setOpen({ kind: 'subject', subject: noten.newSubject() })}>
                Fach
              </button>
            </div>
          )}
        </div>
        <button type="button" className="nf-hero-orb" aria-label="Bereich wählen" onClick={(e) => openModes(e.currentTarget)}>
          <Sphere detail="grades" label="Parlix Schule" />
        </button>
      </section>

      {storage.notice && (
        <section className="sch-card compact pt-notice">
          <strong>Deine Noten sind jetzt Punkte</strong>
          <p>Die FOS bewertet mit 0–15 Punkten. Parlix hat alles umgerechnet (2+ = 12, 2 = 11, 2− = 10) und rechnet den Schnitt jetzt wie die Schulordnung. Schau kurz, ob die Punkte zu deinen echten passen.</p>
          <button type="button" className="btn btn-primary" onClick={dismissNotice}>
            Verstanden
          </button>
        </section>
      )}
      {!st.school.student && subs.length === 0 && st.grades.length === 0 && <ImportWelcome />}
      {!st.school.student && <SchoolCard />}
      {subs.length === 0 && <QuickStart system={sys} onCustom={() => setOpen({ kind: 'subject', subject: noten.newSubject() })} />}

      <UntisToday />
      {!ferien && <TodayPlan />}

      {soon.length > 0 && (
        <section className="sch-section">
          <div className="sch-section-head">
            <h2>Demnächst</h2>
            <a className="nf-link" href={nhref('termine')}>
              Kalender <Icon name="next" size={14} />
            </a>
          </div>
          <div className="nf-exams">
            {soon.slice(0, 4).map((e) => {
              const sub = subOf(e.subjectId)
              return <ExamRow key={e.id} e={e} sub={sub} onOpen={() => setOpen({ kind: 'exam', exam: e })} onGrade={daysUntil(e.date) <= 0 && e.kind !== 'Sonstiges' ? () => setOpen(gradeFromExam(e, sub)) : undefined} />
            })}
          </div>
        </section>
      )}

      {subs.length > 0 && (
        <section className="sch-section">
          <div className="sch-section-head">
            <h2>Fächer</h2>
            <span className="sch-hint">{subs.length}</span>
          </div>
          <div className="sch-subjects">
            {subs.map(({ sub, calc }) => {
              const last = gradesOf(st, sub.id).slice(-5)
              return (
                <div key={sub.id} className="sch-subj" style={{ ['--sc' as string]: SUBJECT_COLORS[sub.color] }}>
                  <a className="sch-subject-link" href={nhref('fach', sub.id)} aria-label={`${sub.name} öffnen`} />
                  <div className="sch-subj-top">
                    <span className="sch-dot" />
                    <span className="sch-subj-name">
                      <strong>{sub.name}</strong>
                      {sub.teacher && <span>{sub.teacher}</span>}
                    </span>
                    <button type="button" className="sch-subject-add" aria-label={`Note in ${sub.name} eintragen`} onClick={() => addGrade(sub)}>
                      <Icon name="plus" size={16} />
                    </button>
                  </div>
                  <div className="sch-subj-mid">
                    <span className="sch-subj-avg" style={{ color: tone(calc.avg, sys) }}>
                      {avgText(calc.avg, sys)}
                    </span>
                    <span className="sch-subj-final">
                      <span>Zeugnis</span>
                      <b>{finalText(calc.final, sys)}</b>
                    </span>
                  </div>
                  <div className="sch-subj-grades">
                    {last.length ? (
                      last.map((g) => (
                        <i key={g.id} style={{ color: tone(g.value, sys) }} title={g.kind}>
                          {label(g.value, sys, t)}
                        </i>
                      ))
                    ) : (
                      <em>noch keine Note</em>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section className="sch-section">
          <div className="sch-section-head">
            <h2>Zuletzt</h2>
          </div>
          <div className="sch-list">
            {recent.map((g) => (
              <GradeRow key={g.id} g={g} sub={subOf(g.subjectId)} system={sys} t={t} onOpen={() => setOpen({ kind: 'grade', grade: g })} showSubject />
            ))}
          </div>
        </section>
      )}

      <Sheets open={open} setOpen={setOpen} />
    </div>
  )
}

export function SchoolCard({ compact }: { compact?: boolean }) {
  const st = useNoten()
  const [s, setS] = useState({ student: st.school.student, klasse: st.school.klasse })
  const [saved, setSaved] = useState(false)
  const changed = s.student !== st.school.student || s.klasse !== st.school.klasse
  const group = fpaGroup(s.klasse)
  return (
    <section className={`sch-card ${compact ? 'compact' : ''}`}>
      {!compact && (
        <div className="sch-card-head">
          <h2>Willkommen an der RWF-FOS</h2>
          <p>Sag Parlix, wie du heißt und in welche Klasse du gehst.</p>
        </div>
      )}
      <div className="nf-row2">
        <label className="nf-field">
          <span className="nf-label">Dein Name</span>
          <input className="nf-input" value={s.student} placeholder="Vor- und Nachname" autoComplete="name" onChange={(e) => setS({ ...s, student: e.target.value })} />
        </label>
        <label className="nf-field">
          <span className="nf-label">Klasse</span>
          <input className="nf-input" value={s.klasse} placeholder="z. B. 11E" autoCapitalize="characters" onChange={(e) => setS({ ...s, klasse: e.target.value.toUpperCase() })} />
        </label>
      </div>
      {group && <p className="sch-hint">Praktikum: Zeitgruppe {group} ({group === 'A' ? '11A–F' : '11G–L'})</p>}
      <div className="sch-actions">
        <button
          type="button"
          className="btn btn-primary"
          disabled={!s.student.trim() || !changed}
          onClick={() => {
            noten.setSchool({ student: s.student.trim(), klasse: s.klasse.trim() })
            setSaved(true)
          }}
        >
          Speichern
        </button>
        {saved && !changed && <span className="nf-msg">Gespeichert</span>}
      </div>
    </section>
  )
}

function QuickStart({ system, onCustom }: { system: System; onCustom: () => void }) {
  const st = useNoten()
  const [sel, setSel] = useState<string[]>(['Deutsch', 'Englisch', 'Mathematik'])
  const period = st.periods.find((p) => p.id === st.activePeriod)!
  const toggle = (n: string) => setSel((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n]))
  return (
    <section className="sch-card">
      <div className="sch-card-head">
        <h2>Deine Fächer</h2>
        <p>Tippe an, was du hast – du kannst später jederzeit ergänzen.</p>
      </div>
      <div className="nf-field">
        <span className="nf-label">Notensystem</span>
        <Seg<System>
          value={system}
          onChange={(s) => noten.savePeriod({ ...period, system: s })}
          items={[
            { value: 'punkte', label: 'Punkte 0–15' },
            { value: 'noten', label: 'Noten 1–6' },
            { value: 'komma', label: 'Kommanoten' },
          ]}
        />
      </div>
      <div className="nf-chips">
        {SUBJECT_PRESETS.map((n) => (
          <button key={n} type="button" className={`nf-pick ${sel.includes(n) ? 'on' : ''}`} onClick={() => toggle(n)}>
            {n}
          </button>
        ))}
      </div>
      <div className="sch-actions">
        <button type="button" className="btn btn-primary" disabled={!sel.length} onClick={() => noten.addSubjects(SUBJECT_PRESETS.filter((n) => sel.includes(n)))}>
          {sel.length} {sel.length === 1 ? 'Fach' : 'Fächer'} anlegen
        </button>
        <button type="button" className="btn btn-ghost" onClick={onCustom}>
          Eigenes Fach
        </button>
      </div>
    </section>
  )
}

/* ---------------- Fach ---------------- */

function Fach({ id }: { id: string }) {
  const st = useNoten()
  const [open, setOpen] = useState<Open>(null)
  const sub = st.subjects.find((s) => s.id === id)
  const period = st.periods.find((p) => p.id === sub?.periodId)
  if (!sub || !period) {
    return (
      <div className="page sch-page">
        <div className="sch-card center">
          <p>Dieses Fach gibt es nicht mehr.</p>
          <a className="btn btn-primary" href={nhref()}>
            Zur Übersicht
          </a>
        </div>
      </div>
    )
  }
  const sys = period.system
  const t = st.settings.tendency
  const grades = gradesOf(st, sub.id)
  const calc = calcSubject(sub, grades, st.settings, sys)
  const exams = st.exams.filter((e) => e.subjectId === sub.id && !e.gradeId).sort((a, b) => a.date.localeCompare(b.date))
  const verlauf = subjectTimeline(st, sub)

  return (
    <div className="page sch-page" style={{ ['--sc' as string]: SUBJECT_COLORS[sub.color] }}>
      <nav className="crumbs" aria-label="Brotkrümel">
        <a href={nhref()}>
          <Icon name="back" size={16} /> Übersicht
        </a>
      </nav>

      <section className="sch-fach">
        <div className="sch-fach-top">
          <div>
            <p className="sch-eyebrow">
              <span className="sch-dot" /> {sub.teacher || period.name}
            </p>
            <h1 className="sch-fach-title">{sub.name}</h1>
          </div>
          <button type="button" className="sch-icon" aria-label="Fach bearbeiten" onClick={() => setOpen({ kind: 'subject', subject: sub })}>
            <Icon name="edit" size={18} />
          </button>
        </div>

        <div className="sch-fach-nums">
          <div>
            <span className="sch-avg-num" style={{ color: tone(calc.avg, sys) }}>
              {avgText(calc.avg, sys)}
            </span>
            <span className="sch-num-label">Durchschnitt{calc.avg != null && ` · ${word(calc.avg, sys)}`}</span>
          </div>
          <div className="sch-fach-final">
            <span className="sch-final-num" style={{ color: tone(calc.final, sys) }}>
              {finalText(calc.final, sys)}
            </span>
            <span className="sch-num-label">Zeugnis{calc.fixed && ' · fest'}</span>
          </div>
        </div>

        <div className="sch-kinds">
          {calc.byKind.map((k) => (
            <div key={k.kind} className={`sch-kind ${k.count ? '' : 'empty'}`}>
              <span className="sch-kind-name">
                {k.kind}
                <small>×{String(k.weight).replace('.', ',')}</small>
              </span>
              <span className="sch-kind-avg" style={{ color: tone(k.avg, sys) }}>
                {avgText(k.avg, sys)}
              </span>
              <span className="sch-kind-n">{k.count} {k.count === 1 ? 'Note' : 'Noten'}</span>
            </div>
          ))}
        </div>

        <div className="sch-actions">
          <button type="button" className="btn btn-primary" onClick={() => setOpen({ kind: 'grade', grade: newGrade(sub) })}>
            <Icon name="plus" size={18} /> Note eintragen
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setOpen({ kind: 'exam', exam: newExam(sub) })}>
            <Icon name="calendar" size={16} /> Termin
          </button>
        </div>
      </section>

      {verlauf.length > 1 && (
        <section className="sch-section">
          <div className="sch-section-head">
            <h2>Verlauf</h2>
            <span className="sch-hint">Schnitt nach jeder Note</span>
          </div>
          <div className="sch-card compact">
            <LineChart points={verlauf} system={sys} />
          </div>
        </section>
      )}

      {exams.length > 0 && (
        <section className="sch-section">
          <div className="sch-section-head">
            <h2>Termine</h2>
          </div>
          <div className="nf-exams">
            {exams.map((e) => (
              <ExamRow key={e.id} e={e} sub={sub} onOpen={() => setOpen({ kind: 'exam', exam: e })} onGrade={daysUntil(e.date) <= 0 && e.kind !== 'Sonstiges' ? () => setOpen(gradeFromExam(e, sub)) : undefined} />
            ))}
          </div>
        </section>
      )}

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Noten</h2>
          <span className="sch-hint">{grades.length}</span>
        </div>
        {grades.length === 0 ? (
          <Empty icon="grade" title="Noch keine Noten" text={`Trag die erste Note in ${sub.name} ein – der Schnitt rechnet sich dann von selbst.`} action={{ label: 'Note eintragen', onClick: () => setOpen({ kind: 'grade', grade: newGrade(sub) }) }} />
        ) : (
          <div className="sch-list">
            {[...grades].reverse().map((g) => (
              <GradeRow key={g.id} g={{ ...g, title: g.title }} sub={sub} system={sys} t={t} onOpen={() => setOpen({ kind: 'grade', grade: g })} />
            ))}
          </div>
        )}
      </section>

      <Sheets open={open} setOpen={setOpen} onSubjectDeleted={() => (window.location.hash = nhref())} />
    </div>
  )
}
