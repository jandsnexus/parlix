import { useMemo, useState } from 'react'
import { Icon } from '../../components/Icon'
import { SUBJECT_COLORS, blockDays, dateText, daysUntil, label, parseDate, phaseName, praktikumFor, tone, useNoten } from '../../lib/noten'
import { todayStr } from '../../lib/util'
import type { Open } from './Noten'
import { ExamRow, GradeRow, Sheets, gradeFromExam } from './Noten'
import { Empty, newExam } from './Sheets'
import { nhref } from '../../lib/router'
import { FERIEN, feiertagOn, feiertage, ferienOn } from '../../data/school'
import { FerienHint } from './SchoolInfo'

const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

export function Kalender() {
  const st = useNoten()
  const today = todayStr()
  const [open, setOpen] = useState<Open>(null)
  const [month, setMonth] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const [sel, setSel] = useState(today)
  const period = st.periods.find((p) => p.id === st.activePeriod)!
  const sys = period.system
  const subs = st.subjects.filter((s) => s.periodId === st.activePeriod)
  const subIds = new Set(subs.map((s) => s.id))
  const subOf = (id: string) => subs.find((s) => s.id === id)!
  const exams = st.exams.filter((e) => subIds.has(e.subjectId))
  const grades = st.grades.filter((g) => subIds.has(g.subjectId))

  const prak = praktikumFor(st)
  const pDays = useMemo(() => {
    const m = new Map<string, { id: string; label: string }>()
    for (const b of prak.phases) for (const d of blockDays(b)) m.set(d, { id: b.id, label: `Praktikum · ${phaseName(b)}` })
    return m
  }, [prak.phases])

  const cells = useMemo(() => {
    const first = new Date(month)
    const offset = (first.getDay() + 6) % 7
    const start = new Date(first)
    start.setDate(1 - offset)
    const n = Math.ceil((offset + new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()) / 7) * 7
    return Array.from({ length: n }, (_, i) => {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      return { iso: todayStr(d), day: d.getDate(), inMonth: d.getMonth() === month.getMonth(), weekend: d.getDay() === 0 || d.getDay() === 6 }
    })
  }, [month])

  const examsOn = (iso: string) => exams.filter((e) => e.date === iso)
  const gradesOn = (iso: string) => grades.filter((g) => g.date === iso)
  const entryOn = (iso: string) => prak.entries.find((e) => e.date === iso)

  const shift = (k: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + k, 1))
  const goToday = () => {
    const d = new Date()
    setMonth(new Date(d.getFullYear(), d.getMonth(), 1))
    setSel(today)
  }

  const selExams = examsOn(sel)
  const selGrades = gradesOn(sel)
  const selP = pDays.get(sel)
  const selEntry = entryOn(sel)
  const selFree = (() => {
    const fer = ferienOn(sel)
    const fei = feiertagOn(sel)
    if (fer && fer.kind === 'ferien') return { kind: 'ferien', name: fer.name, text: `${dateText(fer.start, { day: 'numeric', month: 'long' })} – ${dateText(fer.end, { day: 'numeric', month: 'long', year: 'numeric' })}${fei ? ` · ${fei}` : ''}` }
    if (fer) return { kind: 'frei', name: fer.name, text: 'Schulfreier Tag in Bayern' }
    if (fei) return { kind: 'frei', name: fei, text: 'Gesetzlicher Feiertag – schulfrei' }
    return null
  })()
  // Ferien und Feiertage, die in den angezeigten Monat fallen
  const monthFree = (() => {
    const first = todayStr(new Date(month.getFullYear(), month.getMonth(), 1))
    const last = todayStr(new Date(month.getFullYear(), month.getMonth() + 1, 0))
    const out: { key: string; kind: string; name: string; range: string; date: string }[] = []
    const fmt = (d: string) => dateText(d, { day: 'numeric', month: 'numeric' })
    for (const f of FERIEN) if (f.end >= first && f.start <= last) out.push({ key: f.name + f.start, kind: f.kind === 'ferien' ? 'ferien' : 'frei', name: f.name, range: f.start === f.end ? fmt(f.start) : `${fmt(f.start)} – ${fmt(f.end)}`, date: f.start < first ? first : f.start })
    for (const [d, name] of feiertage(month.getFullYear())) if (d >= first && d <= last && parseDate(d).getDay() % 6 !== 0) out.push({ key: d, kind: 'frei', name, range: fmt(d), date: d })
    return out.sort((a, b) => a.date.localeCompare(b.date))
  })()
  const upcoming = exams.filter((e) => !e.gradeId && daysUntil(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8)
  const past = exams.filter((e) => daysUntil(e.date) < 0 || !!e.gradeId).sort((a, b) => b.date.localeCompare(a.date))
  const missingCount = past.filter((e) => !e.gradeId && e.kind !== 'Sonstiges').length
  const [allPast, setAllPast] = useState(false)
  const pastShown = allPast ? past : past.slice(0, 6)
  const resultOf = (gradeId: string | null) => {
    const g = gradeId ? grades.find((x) => x.id === gradeId) : undefined
    return g ? { text: label(g.value, sys, st.settings.tendency), color: tone(g.value, sys) } : undefined
  }

  return (
    <div className="page sch-page">
      <header className="sch-head">
        <p className="sch-eyebrow">Kalender</p>
        <h1 className="sch-title">{month.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</h1>
        <FerienHint />
      </header>

      <section className="sch-cal">
        <div className="sch-cal-nav">
          <button type="button" className="sch-icon" aria-label="Voriger Monat" onClick={() => shift(-1)}>
            <Icon name="back" size={18} />
          </button>
          <button type="button" className="sch-cal-today" onClick={goToday}>
            Heute
          </button>
          <button type="button" className="sch-icon" aria-label="Nächster Monat" onClick={() => shift(1)}>
            <Icon name="next" size={18} />
          </button>
        </div>
        <div className="sch-cal-grid" role="grid" aria-label="Monatsansicht">
          {WD.map((d) => (
            <span key={d} className="sch-cal-wd" role="columnheader">
              {d}
            </span>
          ))}
          {cells.map((c) => {
            const ex = examsOn(c.iso)
            const gr = gradesOn(c.iso)
            const p = pDays.has(c.iso)
            const fer = ferienOn(c.iso)
            const fei = feiertagOn(c.iso)
            // Ferienband: Anfang/Ende abrunden, Wochenzeilen sauber umbrechen
            const wd = parseDate(c.iso).getDay()
            const ferCls = fer ? `fer ${fer.kind === 'frei' ? 'frei' : ''} ${fer.start === c.iso || wd === 1 ? 'f-s' : ''} ${fer.end === c.iso || wd === 0 ? 'f-e' : ''}` : ''
            return (
              <button
                key={c.iso}
                type="button"
                role="gridcell"
                aria-selected={sel === c.iso}
                aria-label={`${parseDate(c.iso).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}${ex.length ? `, ${ex.length} Termin${ex.length > 1 ? 'e' : ''}` : ''}${p ? ', Praktikum' : ''}${fer ? `, ${fer.name}` : ''}${fei ? `, Feiertag: ${fei}` : ''}`}
                title={fer?.name ?? fei}
                className={`sch-day ${c.inMonth ? '' : 'out'} ${c.weekend ? 'we' : ''} ${c.iso === today ? 'today' : ''} ${sel === c.iso ? 'sel' : ''} ${p ? 'prak' : ''} ${ferCls} ${fei ? 'feiertag' : ''}`}
                onClick={() => setSel(c.iso)}
              >
                <span className="sch-day-n">{c.day}</span>
                <span className="sch-day-dots">
                  {ex.slice(0, 3).map((e) => (
                    <i key={e.id} className={e.kind === 'Schulaufgabe' ? 'big' : ''} style={{ background: SUBJECT_COLORS[subOf(e.subjectId).color] }} />
                  ))}
                  {!ex.length && gr.length > 0 && <i className="ring" />}
                </span>
              </button>
            )
          })}
        </div>
        {monthFree.length > 0 && (
          <div className="sch-cal-free">
            {monthFree.map((f) => (
              <button key={f.key} type="button" className={`sch-free-chip ${f.kind}`} onClick={() => setSel(f.date)}>
                <i />
                <strong>{f.name}</strong>
                <span>{f.range}</span>
              </button>
            ))}
          </div>
        )}
        <div className="sch-cal-legend">
          <span>
            <i className="lg-fer" /> Ferien
          </span>
          <span>
            <i className="lg-fei" /> Feiertag
          </span>
          <span>
            <i className="lg-exam" /> Termin
          </span>
          <span>
            <i className="lg-big" /> Schulaufgabe
          </span>
          <span>
            <i className="lg-prak" /> Praktikum
          </span>
          <span>
            <i className="lg-grade" /> Note erhalten
          </span>
        </div>
      </section>

      {upcoming.length > 0 && (
        <section className="sch-section">
          <div className="sch-section-head">
            <h2>Kommende Termine</h2>
          </div>
          <div className="nf-exams">
            {upcoming.map((e) => (
              <ExamRow key={e.id} e={e} sub={subOf(e.subjectId)} onOpen={() => setOpen({ kind: 'exam', exam: e })} />
            ))}
          </div>
        </section>
      )}

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>{parseDate(sel).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
          {subs.length > 0 && (
            <button type="button" className="nf-link" onClick={() => setOpen({ kind: 'exam', exam: newExam(subs[0], sel) })}>
              <Icon name="plus" size={14} /> Termin
            </button>
          )}
        </div>
        <div className="sch-agenda">
          {selFree && (
            <div className={`sch-agenda-free ${selFree.kind}`}>
              <Icon name="sparkle" size={18} />
              <span>
                <strong>{selFree.name}</strong>
                <span>{selFree.text}</span>
              </span>
            </div>
          )}
          {selP && (
            <a className="sch-agenda-prak" href={nhref('praktikum', selP.id)}>
              <Icon name="briefcase" size={18} />
              <span>
                <strong>{selP.label}</strong>
                <span>{selEntry?.absent ? `Fehltag${selEntry.text ? ` · ${selEntry.text}` : ''}` : 'Praktikumstag'}</span>
              </span>
              <Icon name="next" size={16} />
            </a>
          )}
          {selExams.map((e) => (
            <ExamRow key={e.id} e={e} sub={subOf(e.subjectId)} onOpen={() => setOpen({ kind: 'exam', exam: e })} onGrade={!e.gradeId && daysUntil(e.date) <= 0 && e.kind !== 'Sonstiges' ? () => setOpen(gradeFromExam(e, subOf(e.subjectId))) : undefined} />
          ))}
          {selGrades.length > 0 && (
            <div className="sch-list">
              {selGrades.map((g) => (
                <GradeRow key={g.id} g={g} sub={subOf(g.subjectId)} system={sys} t={st.settings.tendency} onOpen={() => setOpen({ kind: 'grade', grade: g })} showSubject />
              ))}
            </div>
          )}
          {!selP && !selExams.length && !selGrades.length && !selFree && (
            <Empty compact icon="calendar" title="Nichts eingetragen" text="Kein Termin und keine Note an diesem Tag." action={subs.length ? { label: 'Termin', onClick: () => setOpen({ kind: 'exam', exam: newExam(subs[0], sel) }) } : undefined} />
          )}
        </div>
      </section>

      {past.length > 0 && (
        <section className="sch-section">
          <div className="sch-section-head">
            <h2>Vergangene Termine</h2>
            {missingCount > 0 && <span className="nf-count soon">{missingCount} ohne Note</span>}
          </div>
          <div className="nf-exams">
            {pastShown.map((e) => {
              const needs = !e.gradeId && e.kind !== 'Sonstiges'
              return (
                <ExamRow
                  key={e.id}
                  e={e}
                  sub={subOf(e.subjectId)}
                  onOpen={() => setOpen({ kind: 'exam', exam: e })}
                  onGrade={needs ? () => setOpen(gradeFromExam(e, subOf(e.subjectId))) : undefined}
                  result={resultOf(e.gradeId)}
                />
              )
            })}
          </div>
          {past.length > 6 && (
            <button type="button" className="nf-link nf-more" onClick={() => setAllPast(!allPast)}>
              {allPast ? 'Weniger anzeigen' : `Alle ${past.length} anzeigen`}
            </button>
          )}
        </section>
      )}

      {!subs.length && <Empty icon="grade" title="Noch keine Fächer" text="Lege zuerst deine Fächer an, dann kannst du Termine eintragen." action={{ label: 'Zur Übersicht', href: nhref() }} />}

      <Sheets open={open} setOpen={setOpen} />
    </div>
  )
}


