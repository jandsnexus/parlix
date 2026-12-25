import { Fragment, useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { Icon } from '../../components/Icon'
import type { Exam, Subject, TTCourse, TTSlot, Timetable } from '../../lib/noten'
import { SUBJECT_PRESETS, TT_COLORS, TT_DAYS, TT_DAYS_SHORT, courseSubject, decodeTimetable, encodeTimetable, minutes, mondayOf, noten, useNoten, weekday } from '../../lib/noten'
import { nhref } from '../../lib/router'
import { todayStr, uid } from '../../lib/util'
import { DeleteButton, Empty, Field, Sheet } from './Sheets'
import { markSystemDialog } from '../../lib/sysdialog'
import { toast } from '../../lib/toast'
import { currentFerien, freeReason } from '../../data/school'
import { FerienCard } from './SchoolInfo'
import type { BlockInfo, UntisData } from '../../lib/untis'
import { blockInfo, useUntis } from '../../lib/untis'

/* ================= Hilfen ================= */

function useNow(ms = 30000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), ms)
    return () => window.clearInterval(id)
  }, [ms])
  return now
}

const minOf = (d: Date) => d.getHours() * 60 + d.getMinutes()
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const isoWeek = (d: Date) => {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const day = t.getUTCDay() || 7
  t.setUTCDate(t.getUTCDate() + 4 - day)
  const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1))
  return Math.ceil(((t.getTime() - y.getTime()) / 86400000 + 1) / 7)
}
const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('de-DE', o)

function lessonAt(tt: Timetable, day: number, slot: number) {
  const l = tt.lessons.find((x) => x.day === day && x.slot === slot)
  if (!l) return null
  const c = tt.courses.find((x) => x.id === l.courseId)
  return c ? { l, c, room: l.room || c.room } : null
}

/** Was in einem Feld steht: eigener Plan, ergänzt/überschrieben durch WebUntis */
interface Cell {
  c: TTCourse
  room: string
  info: BlockInfo | null
  fromUntis: boolean
}
const colorFor = (name: string) => TT_COLORS[[...name].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7) % TT_COLORS.length]
function cellAt(tt: Timetable, data: UntisData | null, monday: Date, day: number, slot: number): Cell | null {
  const sl = tt.slots[slot]
  if (!sl) return null
  const iso = todayStr(addDays(monday, day))
  const info = blockInfo(data, iso, sl.start, sl.end)
  const live = info?.periods.find((p) => p.code !== 'cancelled') ?? info?.periods[0]
  const manual = lessonAt(tt, day, slot)
  if (manual) return { c: manual.c, room: info?.state === 'changed' && live?.room ? live.room : manual.room, info, fromUntis: false }
  if (!info || !live) return null
  const key = live.subject || live.subjectLong
  const known = tt.courses.find((c) => c.short === key || c.name === live.subjectLong)
  const c: TTCourse = known ?? { id: `u-${key}`, short: live.subject.slice(0, 6), name: live.subjectLong || live.subject, teacher: live.teacher, room: live.room, color: colorFor(key), subjectId: null }
  return { c, room: live.room, info, fromUntis: true }
}

function lastEnd(tt: Timetable, day: number): number | null {
  const ends = tt.lessons.filter((l) => l.day === day && tt.slots[l.slot]).map((l) => minutes(tt.slots[l.slot].end))
  return ends.length ? Math.max(...ends) : null
}

/** Welcher Tag gezeigt wird: heute – nach Schulschluss oder am Wochenende der nächste Schultag */
function focusDate(tt: Timetable, now: Date): Date {
  const wd = weekday(now)
  if (wd >= 0 && !freeReason(todayStr(now))) {
    const le = lastEnd(tt, wd)
    if (le == null ? !tt.lessons.length : minOf(now) < le) return now
  }
  // Ferien und Feiertage überspringen
  for (let k = 1; k <= 60; k++) {
    const d = addDays(now, k)
    const w = weekday(d)
    if (w >= 0 && !freeReason(todayStr(d)) && (lastEnd(tt, w) != null || !tt.lessons.length)) return d
  }
  return now
}

function examsOn(exams: Exam[], iso: string, sub: Subject | undefined) {
  return sub ? exams.filter((e) => e.date === iso && e.subjectId === sub.id) : []
}

function cc(color: string): CSSProperties {
  return { ['--cc' as string]: color }
}

/* ================= Übersicht: heutiger Plan ================= */

export function TodayPlan() {
  const st = useNoten()
  const tt = st.timetable
  const untis = useUntis().data
  const hasUntis = !!untis?.periods.length
  const now = useNow()
  const subs = st.subjects.filter((s) => s.periodId === st.activePeriod)
  const focus = focusDate(tt, now)
  const monday = mondayOf(focus)
  const focusIso = todayStr(focus)
  const [pick, setPick] = useState<{ for: string; day: number } | null>(null)
  const sel = pick && pick.for === focusIso ? pick.day : Math.max(0, weekday(focus))
  const setSel = (day: number) => setPick({ for: focusIso, day })
  const date = addDays(monday, sel)
  const iso = todayStr(date)
  const isToday = iso === todayStr(now)
  const nm = minOf(now)

  const at = (day: number, slot: number) => cellAt(tt, untis, monday, day, slot)
  const [detail, setDetail] = useState<number | null>(null)

  if (!tt.lessons.length && !hasUntis)
    return (
      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Stundenplan</h2>
        </div>
        <a className="tt-empty" href={nhref('stundenplan')}>
          <span className="tt-empty-ico">
            <Icon name="blocks" size={20} />
          </span>
          <span>
            <strong>Stundenplan anlegen</strong>
            <span>Einmal eintragen – dann siehst du hier jeden Morgen deinen Tag.</span>
          </span>
          <Icon name="next" size={16} />
        </a>
      </section>
    )

  const used = tt.slots.map((_, i) => (at(sel, i) ? i : -1)).filter((i) => i >= 0)
  const from = used.length ? Math.min(...used) : 0
  const to = used.length ? Math.max(...used) : -1
  const rows = tt.slots.map((sl, i) => ({ sl, i })).filter((r) => r.i >= from && r.i <= to)
  const nextIdx = isToday ? rows.find((r) => at(sel, r.i)?.info?.state !== 'cancelled' && at(sel, r.i) && minutes(r.sl.start) > nm)?.i : undefined
  const label = isToday ? 'Heute' : todayStr(addDays(now, 1)) === iso ? 'Morgen' : TT_DAYS[sel]

  return (
    <section className="sch-section">
      <div className="sch-section-head">
        <h2>
          Stundenplan <span className="tt-when">· {label}</span>
        </h2>
        <a className="nf-link" href={nhref('stundenplan')}>
          Woche <Icon name="next" size={14} />
        </a>
      </div>
      <div className="tt-card">
        <div className="tt-days" role="tablist" aria-label="Tag wählen">
          {TT_DAYS_SHORT.map((d, i) => {
            const di = addDays(monday, i)
            const today = todayStr(di) === todayStr(now)
            return (
              <button key={d} type="button" role="tab" aria-selected={sel === i} className={`${sel === i ? 'on' : ''} ${today ? 'today' : ''}`} onClick={() => setSel(i)}>
                <span>{d}</span>
                <b>{di.getDate()}</b>
              </button>
            )
          })}
        </div>

        {rows.length === 0 ? (
          <Empty compact icon="sun" title="Freier Tag" text="An diesem Tag ist kein Unterricht eingetragen." />
        ) : (
          <ol className="tt-list">
            {rows.map(({ sl, i }, k) => {
              const prev = k > 0 ? rows[k - 1].sl : null
              const gap = prev ? minutes(sl.start) - minutes(prev.end) : 0
              const pause =
                gap > 0 && prev ? (
                  <Pause key={`p${i}`} from={prev.end} to={sl.start} min={gap} live={isToday && nm >= minutes(prev.end) && nm < minutes(sl.start)} past={isToday && nm >= minutes(sl.start)} left={minutes(sl.start) - nm} />
                ) : null
              return (
                <Fragment key={i}>
                  {pause}
                  {renderRow(sl, i)}
                </Fragment>
              )
            })}
          </ol>
        )}
      </div>
      {detail != null && <LessonDetail monday={monday} day={sel} slot={detail} onClose={() => setDetail(null)} onEdit={() => (window.location.hash = nhref('stundenplan'))} />}
    </section>
  )

  function renderRow(sl: TTSlot, i: number) {
              const x = at(sel, i)
              const s = minutes(sl.start)
              const e = minutes(sl.end)
              const live = isToday && nm >= s && nm < e
              const past = isToday && nm >= e
              if (!x)
                return (
                  <li key={i} className={`tt-row free ${past ? 'past' : ''}`}>
                    <span className="tt-t">
                      <b>{sl.start}</b>
                      <span>{sl.end}</span>
                    </span>
                    <span className="tt-free">Frei</span>
                  </li>
                )
              const sub = courseSubject(x.c, subs)
              const ex = examsOn(st.exams, iso, sub)
              const state = x.info?.state
              return (
                <li key={i} className={`tt-row ${live ? 'live' : ''} ${past ? 'past' : ''} ${state === 'cancelled' ? 'cut' : state === 'changed' ? 'chg' : ''}`}>
                  <span className="tt-t">
                    <b>{sl.start}</b>
                    <span>{sl.end}</span>
                  </span>
                  <button type="button" className="tt-lesson" style={cc(x.c.color)} onClick={() => setDetail(i)}>
                    <span className="tt-main">
                      <strong>{x.c.name || x.c.short}</strong>
                      <span>{state && state !== 'normal' ? x.info!.note : [x.c.teacher, x.room].filter(Boolean).join(' · ')}</span>
                    </span>
                    {state === 'cancelled' ? (
                      <span className="tt-tag cut">Entfall</span>
                    ) : state === 'changed' ? (
                      <span className="tt-tag chg">Änderung</span>
                    ) : ex.length > 0 ? (
                      <span className="tt-tag exam">{ex[0].kind}</span>
                    ) : live ? (
                      <span className="tt-tag live">noch {e - nm} Min</span>
                    ) : i === nextIdx ? (
                      <span className="tt-tag">als Nächstes</span>
                    ) : (
                      <span className="tt-short">{x.c.short}</span>
                    )}
                    {live && <span className="tt-progress" style={{ width: `${((nm - s) / (e - s)) * 100}%` }} />}
                  </button>
                </li>
              )
  }
}

/** Pause zwischen zwei Blöcken (grau, läuft sie gerade: mit Restzeit) */
function Pause({ from, to, min, live, past, left }: { from: string; to: string; min: number; live: boolean; past: boolean; left: number }) {
  const total = min
  return (
    <li className={`tt-break ${live ? 'live' : ''} ${past ? 'past' : ''}`}>
      <span className="tt-t">
        <b>{from}</b>
        <span>{to}</span>
      </span>
      <span className="tt-break-bar">
        <Icon name="cup" size={14} />
        <span>{live ? `Pause · noch ${left} Min` : `${min} Min Pause`}</span>
        {live && <span className="tt-break-prog" style={{ width: `${((total - left) / total) * 100}%` }} />}
      </span>
    </li>
  )
}

/* ================= Wochenansicht ================= */

type Sheets = { kind: 'lesson'; day: number; slot: number } | { kind: 'detail'; day: number; slot: number } | { kind: 'course'; course: TTCourse } | { kind: 'slots' } | { kind: 'share' } | null

export function Stundenplan({ id }: { id?: string }) {
  const st = useNoten()
  const tt = st.timetable
  const now = useNow()
  const [week, setWeek] = useState(0)
  const [open, setOpen] = useState<Sheets>(null)
  const untisOn = !!useUntis().data?.periods.length
  // Ansehen ist Standard – Bearbeiten nur auf Wunsch (oder solange noch gar nichts drin ist)
  const [editPick, setEdit] = useState<boolean | null>(null)
  const ferien = currentFerien(todayStr(now))
  const monday = addDays(ferien ? mondayOf(now) : mondayOf(focusDate(tt, now)), week * 7)
  // Ferienwoche: großer Ferien-Hinweis statt Stundenplan (Bearbeiten geht trotzdem)
  const offDay = ferien && week === 0 ? todayStr(now) : todayStr(monday)
  const off = !!currentFerien(offDay) && ((!!ferien && week === 0) || TT_DAYS.every((_, d) => freeReason(todayStr(addDays(monday, d)))))
  const edit = editPick ?? (!off && !tt.lessons.length && !untisOn)
  const hide = off && !edit
  const subs = st.subjects.filter((s) => s.periodId === st.activePeriod)

  const incoming = id?.startsWith('i.') ? decodeTimetable(id.slice(2)) : null
  if (id?.startsWith('i.')) return <ImportView t={incoming} />

  const friday = addDays(monday, 4)

  return (
    <div className="page sch-page">
      <header className="sch-head tt-head">
        <div>
          <p className="sch-eyebrow">Stundenplan</p>
          <h1 className="sch-title">KW {isoWeek(monday)}</h1>
          <p className="tt-range">
            {fmt(monday, { day: 'numeric', month: 'long' })} – {fmt(friday, { day: 'numeric', month: 'long' })}
          </p>
        </div>
        <div className="tt-nav">
          <button type="button" className={`tt-edit ${edit ? 'on' : ''}`} aria-pressed={edit} onClick={() => setEdit(!edit)}>
            <Icon name={edit ? 'check' : 'edit'} size={15} /> {edit ? 'Fertig' : 'Bearbeiten'}
          </button>
          <button type="button" className="icon-btn" aria-label="Woche zurück" onClick={() => setWeek(week - 1)}>
            <Icon name="back" size={18} />
          </button>
          <button type="button" className="tt-nav-today" disabled={week === 0} onClick={() => setWeek(0)}>
            Aktuell
          </button>
          <button type="button" className="icon-btn" aria-label="Woche vor" onClick={() => setWeek(week + 1)}>
            <Icon name="next" size={18} />
          </button>
        </div>
      </header>

      {hide ? <FerienCard on={offDay} /> : <WeekGrid tt={tt} subs={subs} exams={st.exams} monday={monday} now={now} edit={edit} onCell={(day, slot) => setOpen({ kind: edit ? 'lesson' : 'detail', day, slot })} />}
      {edit && <p className="tt-hint edit">Bearbeiten: Tippe auf ein Feld, um eine Stunde einzutragen oder zu ändern.</p>}
      {hide ? null : untisOn ? (
        <p className="tt-hint untis">
          <i /> Live aus WebUntis – Ausfälle und Änderungen sind markiert.
        </p>
      ) : (
        !tt.lessons.length && <p className="tt-hint">Tippe auf ein Feld, um eine Stunde einzutragen. Oder füge einen geteilten Stundenplan ein.</p>
      )}

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Fächer im Plan</h2>
          <button type="button" className="nf-link" onClick={() => setOpen({ kind: 'course', course: newCourse(tt) })}>
            <Icon name="plus" size={14} /> Fach
          </button>
        </div>
        {tt.courses.length === 0 ? (
          <Empty compact icon="blocks" title="Noch keine Fächer im Plan" text="Sie entstehen, wenn du die erste Stunde einträgst." />
        ) : (
          <div className="tt-courses">
            {tt.courses.map((c) => {
              const n = tt.lessons.filter((l) => l.courseId === c.id).length
              const sub = courseSubject(c, subs)
              return (
                <button key={c.id} type="button" className="tt-course" style={cc(c.color)} onClick={() => setOpen({ kind: 'course', course: c })}>
                  <span className="tt-course-short">{c.short || '?'}</span>
                  <span className="tt-course-text">
                    <strong>{c.name || c.short}</strong>
                    <span>{[c.teacher, c.room, `${n} ${n === 1 ? 'Block' : 'Blöcke'}`].filter(Boolean).join(' · ')}</span>
                  </span>
                  {sub && <Icon name="grade" size={15} className="tt-linked" />}
                </button>
              )
            })}
          </div>
        )}
      </section>

      <div className="tt-tools">
        <button type="button" className="btn btn-ghost" onClick={() => setOpen({ kind: 'slots' })}>
          <Icon name="clock" size={16} /> Zeiten
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setOpen({ kind: 'share' })}>
          <Icon name="upload" size={16} /> Teilen &amp; Einfügen
        </button>
      </div>

      {open?.kind === 'lesson' && <LessonSheet day={open.day} slot={open.slot} onClose={() => setOpen(null)} />}
      {open?.kind === 'detail' && <LessonDetail monday={monday} day={open.day} slot={open.slot} onClose={() => setOpen(null)} onEdit={() => setOpen({ kind: 'lesson', day: open.day, slot: open.slot })} />}
      {open?.kind === 'course' && <CourseSheet initial={open.course} onClose={() => setOpen(null)} />}
      {open?.kind === 'slots' && <SlotsSheet onClose={() => setOpen(null)} />}
      {open?.kind === 'share' && <ShareSheet onClose={() => setOpen(null)} />}
    </div>
  )
}

function WeekGrid({ tt, subs, exams, monday, now, edit = false, onCell }: { tt: Timetable; subs: Subject[]; exams: Exam[]; monday: Date; now: Date; edit?: boolean; onCell?: (day: number, slot: number) => void }) {
  const untis = useUntis().data
  const todayIso = todayStr(now)
  const nm = minOf(now)
  return (
    <div
      className={`tt-grid ${edit ? 'editing' : ''}`}
      style={{
        gridTemplateRows: ['auto', ...tt.slots.flatMap((_, i) => (gapAfter(tt.slots, i) > 0 ? ['minmax(84px, auto)', 'auto'] : ['minmax(84px, auto)']))].join(' '),
      }}
    >
      <span className="tt-corner" />
      {TT_DAYS_SHORT.map((d, i) => {
        const di = addDays(monday, i)
        return (
          <span key={d} className={`tt-dh ${todayStr(di) === todayIso ? 'today' : ''} ${freeReason(todayStr(di)) ? 'frei' : ''}`} title={freeReason(todayStr(di))}>
            <span>{d}</span>
            <b>{di.getDate()}</b>
          </span>
        )
      })}
      {tt.slots.map((sl, si) => (
        <Fragment key={si}>
          <span className="tt-time">
            <b>{sl.start}</b>
            <span>{sl.end}</span>
          </span>
          {TT_DAYS_SHORT.map((_, d) => {
            const iso = todayStr(addDays(monday, d))
            // an freien Tagen kein Unterricht (beim Bearbeiten und in der Vorschau schon)
            const x = onCell && !edit && freeReason(iso) ? null : cellAt(tt, untis, monday, d, si)
            const state = x?.info?.state
            const mark = state === 'cancelled' ? 'cut' : state === 'changed' ? 'chg' : ''
            const live = iso === todayIso && nm >= minutes(sl.start) && nm < minutes(sl.end)
            if (!x)
              return onCell && edit ? (
                <button key={d} type="button" className="tt-cell empty" aria-label={`${TT_DAYS[d]}, ${sl.start} – Stunde eintragen`} onClick={() => onCell(d, si)}>
                  <Icon name="plus" size={16} />
                </button>
              ) : (
                <span key={d} className="tt-cell empty" />
              )
            const ex = examsOn(exams, iso, courseSubject(x.c, subs))
            const body = (
              <>
                <b>{x.c.short || x.c.name}</b>
                <span className="tt-cell-name">{x.c.name}</span>
                {state === 'cancelled' ? (
                  <span className="tt-flag cut">Entfall</span>
                ) : state === 'changed' ? (
                  <span className="tt-flag chg" title={x.info!.note}>
                    {x.info!.short || 'Änderung'}
                  </span>
                ) : (
                  <>
                    <span>{x.c.teacher}</span>
                    <span>{x.room}</span>
                  </>
                )}
                {ex.length > 0 && <i className="tt-exam" title={ex[0].kind} />}
              </>
            )
            return onCell ? (
              <button key={d} type="button" className={`tt-cell ${live ? 'live' : ''} ${mark}`} style={cc(x.c.color)} onClick={() => onCell(d, si)} aria-label={`${TT_DAYS[d]}, ${sl.start}: ${x.c.name || x.c.short}${state === 'cancelled' ? ', entfällt' : state === 'changed' ? `, ${x.info!.note}` : ''}`}>
                {body}
              </button>
            ) : (
              <span key={d} className={`tt-cell ${mark}`} style={cc(x.c.color)}>
                {body}
              </span>
            )
          })}
          {gapAfter(tt.slots, si) > 0 && (
            <>
              <span className="tt-gap-time" aria-hidden="true" />
              <span
                className={`tt-gap ${todayIso >= todayStr(monday) && todayIso <= todayStr(addDays(monday, 4)) && nm >= minutes(sl.end) && nm < minutes(tt.slots[si + 1].start) ? 'live' : ''}`}
              >
                <Icon name="cup" size={12} />
                {gapAfter(tt.slots, si)} Min Pause
              </span>
            </>
          )}
        </Fragment>
      ))}
    </div>
  )
}

function gapAfter(slots: TTSlot[], i: number) {
  return i < slots.length - 1 ? minutes(slots[i + 1].start) - minutes(slots[i].end) : 0
}

/* ================= Formulare ================= */

function newCourse(tt: Timetable): TTCourse {
  const usedColors = new Set(tt.courses.map((c) => c.color))
  return { id: uid('c'), short: '', name: '', teacher: '', room: '', color: TT_COLORS.find((c) => !usedColors.has(c)) ?? TT_COLORS[tt.courses.length % TT_COLORS.length], subjectId: null }
}

/** Kürzel aus dem Fachnamen vorschlagen */
function suggestShort(name: string): string {
  const n = name.trim()
  if (!n) return ''
  const known: Record<string, string> = { deutsch: 'D', englisch: 'E', mathematik: 'M', geschichte: 'G', chemie: 'C', biologie: 'B', physik: 'Ph', französisch: 'F', spanisch: 'Sp', sport: 'Sp', religion: 'Rel', ethik: 'Eth', informatik: 'Inf', pädagogik: 'Paed', psychologie: 'Psy', sozialkunde: 'Sk', wirtschaft: 'W', kunst: 'Ku', musik: 'Mu' }
  const k = n.toLowerCase().split(/[\s/&-]+/)[0]
  if (known[k]) return known[k]
  const words = n.split(/\s+/).filter((w) => !/^(und|&)$/i.test(w))
  return words.length > 1 ? words.map((w) => w[0]).join('') : n.slice(0, 3)
}

function CourseFields({ c, setC }: { c: TTCourse; setC: (c: TTCourse) => void }) {
  const st = useNoten()
  const subs = st.subjects.filter((s) => s.periodId === st.activePeriod)
  const auto = courseSubject({ ...c, subjectId: null }, subs)
  const names = [...new Set([...subs.map((s) => s.name), ...SUBJECT_PRESETS])]
  return (
    <>
      <div className="tt-row2">
        <Field label="Fach">
          <input
            className="nf-input"
            list="tt-names"
            value={c.name}
            placeholder="z. B. Deutsch"
            onChange={(e) => {
              const name = e.target.value
              const wasAuto = !c.short || c.short === suggestShort(c.name)
              setC({ ...c, name, short: wasAuto ? suggestShort(name) : c.short })
            }}
          />
          <datalist id="tt-names">
            {names.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
        </Field>
        <Field label="Kürzel">
          <input className="nf-input" value={c.short} maxLength={6} placeholder="D" onChange={(e) => setC({ ...c, short: e.target.value })} />
        </Field>
      </div>
      <div className="tt-row2">
        <Field label="Lehrkraft">
          <input className="nf-input" value={c.teacher} placeholder="z. B. CRA" onChange={(e) => setC({ ...c, teacher: e.target.value })} />
        </Field>
        <Field label="Raum">
          <input className="nf-input" value={c.room} placeholder="z. B. E74" onChange={(e) => setC({ ...c, room: e.target.value })} />
        </Field>
      </div>
      <Field label="Farbe">
        <div className="nf-swatches">
          {TT_COLORS.map((col, i) => (
            <button key={col} type="button" aria-label={`Farbe ${i + 1}`} className={`nf-swatch ${c.color === col ? 'on' : ''}`} style={{ background: col }} onClick={() => setC({ ...c, color: col })} />
          ))}
        </div>
      </Field>
      {subs.length > 0 && (
        <Field label="Noten aus" hint="Tippst du in der Übersicht auf die Stunde, öffnet sich dieses Fach.">
          <select className="nf-input" value={c.subjectId ?? ''} onChange={(e) => setC({ ...c, subjectId: e.target.value || null })}>
            <option value="">{auto ? `automatisch: ${auto.name}` : 'kein Notenfach'}</option>
            {subs.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
      )}
    </>
  )
}

function LessonSheet({ day, slot, onClose }: { day: number; slot: number; onClose: () => void }) {
  const st = useNoten()
  const tt = st.timetable
  const cur = lessonAt(tt, day, slot)
  const sl = tt.slots[slot]
  const [courseId, setCourseId] = useState<string | 'new'>(cur?.c.id ?? (tt.courses[0]?.id || 'new'))
  const [draft, setDraft] = useState<TTCourse>(() => newCourse(tt))
  const [room, setRoom] = useState(cur?.l.room ?? '')
  const chosen = tt.courses.find((c) => c.id === courseId)
  const canSave = courseId === 'new' ? Boolean(draft.name.trim() || draft.short.trim()) : Boolean(chosen)

  const save = () => {
    let id = courseId
    if (courseId === 'new') {
      const c = { ...draft, name: draft.name.trim(), short: draft.short.trim() || suggestShort(draft.name), teacher: draft.teacher.trim(), room: draft.room.trim() }
      noten.saveCourse(c)
      id = c.id
    }
    noten.setLesson(day, slot, id, room.trim())
    toast('Stunde gespeichert', { icon: 'check', sub: `${TT_DAYS[day]} · ${sl.start}–${sl.end}` })
    onClose()
  }

  return (
    <Sheet
      title={`${TT_DAYS[day]} · ${sl.start}–${sl.end}`}
      onClose={onClose}
      footer={
        <>
          {cur && (
            <DeleteButton
              label="Entfernen"
              done="Stunde entfernt"
              onDelete={() => {
                noten.clearLesson(day, slot)
                onClose()
              }}
            />
          )}
          <button type="button" className="btn btn-primary grow" disabled={!canSave} onClick={save}>
            Speichern
          </button>
        </>
      }
    >
      <Field label="Fach">
        <div className="nf-chips">
          {tt.courses.map((c) => (
            <button key={c.id} type="button" className={`nf-subchip ${courseId === c.id ? 'on' : ''}`} style={{ ['--sc' as string]: c.color }} onClick={() => setCourseId(c.id)}>
              <i />
              {c.short ? `${c.short} · ${c.name || c.short}` : c.name}
            </button>
          ))}
          <button type="button" className={`nf-subchip ${courseId === 'new' ? 'on' : ''}`} onClick={() => setCourseId('new')}>
            <Icon name="plus" size={14} /> Neues Fach
          </button>
        </div>
      </Field>
      {courseId === 'new' && <CourseFields c={draft} setC={setDraft} />}
      {courseId !== 'new' && chosen && (
        <Field label="Raum" hint={chosen.room ? `Leer lassen für den üblichen Raum (${chosen.room}).` : undefined}>
          <input className="nf-input" value={room} placeholder={chosen.room || 'z. B. E74'} onChange={(e) => setRoom(e.target.value)} />
        </Field>
      )}
    </Sheet>
  )
}

function CourseSheet({ initial, onClose }: { initial: TTCourse; onClose: () => void }) {
  const st = useNoten()
  const [c, setC] = useState(initial)
  const isEdit = st.timetable.courses.some((x) => x.id === initial.id)
  return (
    <Sheet
      title={isEdit ? 'Fach im Plan' : 'Neues Fach'}
      onClose={onClose}
      footer={
        <>
          {isEdit && (
            <DeleteButton
              done={`${c.name || c.short || 'Fach'} aus dem Plan gelöscht`}
              onDelete={() => {
                noten.removeCourse(c.id)
                onClose()
              }}
            />
          )}
          <button
            type="button"
            className="btn btn-primary grow"
            disabled={!c.name.trim() && !c.short.trim()}
            onClick={() => {
              noten.saveCourse({ ...c, name: c.name.trim(), short: c.short.trim() || suggestShort(c.name), teacher: c.teacher.trim(), room: c.room.trim() })
              onClose()
            }}
          >
            Speichern
          </button>
        </>
      }
    >
      <CourseFields c={c} setC={setC} />
    </Sheet>
  )
}

function addMin(hhmm: string, m: number) {
  const t = Math.min(23 * 60 + 59, minutes(hhmm) + m)
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

function SlotsSheet({ onClose }: { onClose: () => void }) {
  const st = useNoten()
  const [slots, setSlots] = useState<TTSlot[]>(st.timetable.slots)
  const upd = (i: number, k: keyof TTSlot, v: string) => setSlots(slots.map((s, j) => (j === i ? { ...s, [k]: v } : s)))
  const valid = slots.length > 0 && slots.every((s) => s.start && s.end && minutes(s.end) > minutes(s.start))
  const lost = st.timetable.lessons.filter((l) => l.slot >= slots.length).length
  return (
    <Sheet
      title="Unterrichtszeiten"
      onClose={onClose}
      footer={
        <button
          type="button"
          className="btn btn-primary grow"
          disabled={!valid}
          onClick={() => {
            noten.saveSlots([...slots].sort((a, b) => minutes(a.start) - minutes(b.start)))
            onClose()
          }}
        >
          Speichern
        </button>
      }
    >
      <p className="nf-hint">Ein Feld pro Block – zum Beispiel eine Doppelstunde.</p>
      <div className="tt-slots">
        {slots.map((s, i) => (
          <div key={i} className="tt-slot">
            <span className="tt-slot-n">{i + 1}</span>
            <input className="nf-input" type="time" value={s.start} aria-label={`Block ${i + 1} Beginn`} onChange={(e) => upd(i, 'start', e.target.value)} />
            <span className="tt-slot-dash">–</span>
            <input className="nf-input" type="time" value={s.end} aria-label={`Block ${i + 1} Ende`} onChange={(e) => upd(i, 'end', e.target.value)} />
            <button type="button" className="icon-btn" aria-label={`Block ${i + 1} entfernen`} disabled={slots.length <= 1} onClick={() => setSlots(slots.filter((_, j) => j !== i))}>
              <Icon name="x" size={16} />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="nf-link"
        onClick={() => {
          const last = slots[slots.length - 1]
          const start = last ? addMin(last.end, 15) : '08:00'
          setSlots([...slots, { start, end: addMin(start, 90) }])
        }}
      >
        <Icon name="plus" size={14} /> Block hinzufügen
      </button>
      {lost > 0 && <p className="nf-msg warn">{lost} eingetragene Stunden liegen in entfernten Blöcken und werden gelöscht.</p>}
    </Sheet>
  )
}

function ShareSheet({ onClose }: { onClose: () => void }) {
  const st = useNoten()
  const [paste, setPaste] = useState('')
  const [msg, setMsg] = useState('')
  const has = st.timetable.lessons.length > 0
  const link = `${location.origin}${location.pathname}#/noten/stundenplan/i.${encodeTimetable(st.timetable)}`
  const parsed = paste.trim() ? decodeTimetable(paste) : null

  const share = async () => {
    markSystemDialog()
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Stundenplan', text: 'Mein Stundenplan für Parlix', url: link })
        return
      }
      await navigator.clipboard.writeText(link)
      setMsg('Link kopiert.')
    } catch {
      /* abgebrochen */
    }
  }

  return (
    <Sheet title="Teilen & Einfügen" onClose={onClose}>
      {has && (
        <Field label="Deinen Plan teilen" hint="Wer den Link öffnet, kann den Plan bei sich übernehmen – Noten bleiben privat.">
          <div className="tt-share">
            <input className="nf-input" readOnly value={link} onFocus={(e) => e.currentTarget.select()} />
            <button type="button" className="btn btn-primary" onClick={() => void share()}>
              Teilen
            </button>
          </div>
          {msg && <span className="nf-msg">{msg}</span>}
        </Field>
      )}
      <Field label="Geteilten Plan einfügen" hint="Link oder Code hier einfügen.">
        <textarea className="nf-input" rows={3} value={paste} placeholder="https://…/stundenplan/i.…" onChange={(e) => setPaste(e.target.value)} />
      </Field>
      {paste.trim() && !parsed && <p className="nf-msg warn">Das ist kein gültiger Stundenplan-Code.</p>}
      {parsed && (
        <>
          <p className="nf-hint">
            {parsed.courses.length} Fächer, {parsed.lessons.length} Blöcke{has ? ' – ersetzt deinen jetzigen Plan.' : '.'}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              noten.setTimetable(parsed)
              onClose()
            }}
          >
            Übernehmen
          </button>
        </>
      )}
    </Sheet>
  )
}

function ImportView({ t }: { t: Timetable | null }) {
  const st = useNoten()
  const now = useNow()
  const subs = st.subjects.filter((s) => s.periodId === st.activePeriod)
  if (!t)
    return (
      <div className="page sch-page">
        <header className="sch-head">
          <p className="sch-eyebrow">Stundenplan</p>
          <h1 className="sch-title">Link ungültig</h1>
        </header>
        <a className="btn btn-primary" href={nhref('stundenplan')}>
          Zum Stundenplan
        </a>
      </div>
    )
  return (
    <div className="page sch-page">
      <header className="sch-head">
        <p className="sch-eyebrow">Geteilter Stundenplan</p>
        <h1 className="sch-title">Übernehmen?</h1>
        <p className="tt-range">
          {t.courses.length} Fächer · {t.lessons.length} Blöcke{st.timetable.lessons.length ? ' · ersetzt deinen jetzigen Plan' : ''}
        </p>
      </header>
      <WeekGrid tt={t} subs={subs} exams={[]} monday={mondayOf(now)} now={now} />
      <div className="sch-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            noten.setTimetable(t)
            location.hash = nhref('stundenplan')
          }}
        >
          Übernehmen
        </button>
        <a className="btn btn-ghost" href={nhref('stundenplan')}>
          Abbrechen
        </a>
      </div>
    </div>
  )
}

/* ================= Stunde ansehen (nicht bearbeiten) ================= */

function LessonDetail({ monday, day, slot, onClose, onEdit }: { monday: Date; day: number; slot: number; onClose: () => void; onEdit: () => void }) {
  const st = useNoten()
  const untis = useUntis().data
  const tt = st.timetable
  const subs = st.subjects.filter((s) => s.periodId === st.activePeriod)
  const x = cellAt(tt, untis, monday, day, slot)
  const sl = tt.slots[slot]
  const date = addDays(monday, day)
  const iso = todayStr(date)
  if (!x || !sl) return null
  const sub = courseSubject(x.c, subs)
  const ex = examsOn(st.exams, iso, sub)
  const info = x.info
  const ps = info?.periods ?? []
  const cancelled = info?.state === 'cancelled'
  const live = ps.filter((p) => p.code !== 'cancelled')
  const roomFrom = ps.find((p) => p.roomOrig)?.roomOrig
  const roomTo = ps.find((p) => p.roomOrig)?.room
  const teacherFrom = ps.find((p) => p.teacherOrig)?.teacherOrig
  const teacherTo = ps.find((p) => p.teacherOrig)?.teacher
  const notes = [...new Set(ps.map((p) => p.text).filter(Boolean))]
  const partly = !cancelled && ps.some((p) => p.code === 'cancelled')
  const status = cancelled ? 'Entfall' : partly ? 'Teilweise Entfall' : roomFrom ? 'Raumwechsel' : teacherFrom ? 'Vertretung' : info?.state === 'changed' ? 'Änderung' : info ? 'Findet statt' : 'Laut deinem Plan'
  const tone = cancelled || partly ? 'cut' : info?.state === 'changed' ? 'chg' : 'ok'
  const teacher = live[0]?.teacher || x.c.teacher
  const room = live[0]?.room || x.room

  return (
    <Sheet title={TT_DAYS[day]} onClose={onClose}>
      <div className={`ld ${tone}`} style={cc(x.c.color)}>
        <div className="ld-head">
          <span className="ld-short">{x.c.short || '?'}</span>
          <div>
            <h3 className={cancelled ? 'cut' : ''}>{x.c.name || x.c.short}</h3>
            <p>
              {fmt(date, { weekday: 'long', day: 'numeric', month: 'long' })} · {sl.start} – {sl.end}
            </p>
          </div>
        </div>
        <span className={`ld-status ${tone}`}>
          {tone === 'cut' ? <Icon name="x" size={14} /> : tone === 'chg' ? <Icon name="refresh" size={14} /> : <Icon name="check" size={14} />}
          {status}
        </span>

        <dl className="ld-rows">
          {roomFrom ? (
            <div className="chg">
              <dt>Raum</dt>
              <dd>
                <s>{roomFrom}</s> <Icon name="next" size={13} /> <b>{roomTo}</b>
              </dd>
            </div>
          ) : (
            room && !cancelled && (
              <div>
                <dt>Raum</dt>
                <dd>{room}</dd>
              </div>
            )
          )}
          {teacherFrom ? (
            <div className="chg">
              <dt>Lehrkraft</dt>
              <dd>
                <s>{teacherFrom}</s> <Icon name="next" size={13} /> <b>{teacherTo}</b>
              </dd>
            </div>
          ) : (
            teacher && (
              <div>
                <dt>Lehrkraft</dt>
                <dd>{teacher}</dd>
              </div>
            )
          )}
          {notes.map((n) => (
            <div key={n} className="note">
              <dt>Info</dt>
              <dd>{n}</dd>
            </div>
          ))}
        </dl>

        {ps.length > 1 && new Set(ps.map((p) => `${p.code}|${p.room}|${p.teacher}|${p.subject}`)).size > 1 && (
          <ol className="ld-periods">
            {ps.map((p) => (
              <li key={p.id} className={p.code === 'cancelled' ? 'cut' : p.code === 'irregular' || p.roomOrig || p.teacherOrig ? 'chg' : ''}>
                <span>
                  {p.start} – {p.end}
                </span>
                <strong>{p.subjectLong || p.subject}</strong>
                <em>{p.code === 'cancelled' ? 'Entfall' : p.roomOrig ? `Raum ${p.room}` : p.teacherOrig ? `Vertr. ${p.teacher}` : p.code === 'irregular' ? 'Geändert' : p.room}</em>
              </li>
            ))}
          </ol>
        )}

        {ex.length > 0 && (
          <div className="ld-exam">
            <Icon name="calendar" size={16} />
            <span>
              <strong>{ex[0].kind}</strong>
              {ex[0].title && <span>{ex[0].title}</span>}
            </span>
          </div>
        )}

        {info && <p className="ld-src">Aus WebUntis</p>}

        <div className="ld-actions">
          {sub && (
            <a className="btn btn-primary" href={nhref('fach', sub.id)} onClick={onClose}>
              Noten in {sub.name}
            </a>
          )}
          {!x.fromUntis && (
            <button type="button" className="btn btn-ghost" onClick={onEdit}>
              <Icon name="edit" size={15} /> Bearbeiten
            </button>
          )}
        </div>
      </div>
    </Sheet>
  )
}
