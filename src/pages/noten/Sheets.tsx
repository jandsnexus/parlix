import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode, TouchEvent as RTouchEvent } from 'react'
import { Icon } from '../../components/Icon'
import type { Exam, Grade, Kind, PraktikumEntry, PraktikumPhase, Subject, System } from '../../lib/noten'
import { gcFiles } from '../../lib/noten'
import { toast } from '../../lib/toast'
import { EXAM_KINDS, KINDS, parseDate, SUBJECT_COLORS, SUBJECT_PRESETS, avgText, calcSubject, finalText, gradesOf, noten, options, phaseName, praktikumFor, tone, useNoten } from '../../lib/noten'
import { todayStr, uid } from '../../lib/util'
import { PhotoField, usePhotoDraft } from './photos'

/* ---------------- Grundgerüst: Bottom-Sheet / Dialog ---------------- */

export function Sheet({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [out, setOut] = useState(false)
  const close = () => {
    setOut(true)
    window.setTimeout(onClose, 220)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', key)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ref.current?.focus({ preventScroll: true })
    return () => {
      window.removeEventListener('keydown', key)
      document.body.style.overflow = prev
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // Handy: am Griff oder Kopf nach unten wischen schließt das Fenster
  const drag = useRef<{ y: number; t: number; dy: number } | null>(null)
  const onStart = (e: RTouchEvent) => {
    if (window.innerWidth > 760) return
    drag.current = { y: e.touches[0].clientY, t: Date.now(), dy: 0 }
    if (ref.current) ref.current.style.transition = 'none'
  }
  const onMove = (e: RTouchEvent) => {
    const d = drag.current
    if (!d || !ref.current) return
    d.dy = Math.max(0, e.touches[0].clientY - d.y)
    ref.current.style.transform = `translateY(${d.dy}px)`
  }
  const onEnd = () => {
    const d = drag.current
    drag.current = null
    const el = ref.current
    if (!d || !el) return
    const v = d.dy / Math.max(1, Date.now() - d.t)
    el.style.transition = 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)'
    if (d.dy > 120 || (d.dy > 40 && v > 0.6)) {
      el.style.transform = 'translateY(100%)'
      window.setTimeout(onClose, 220)
    } else el.style.transform = ''
  }
  const dragProps = { onTouchStart: onStart, onTouchMove: onMove, onTouchEnd: onEnd, onTouchCancel: onEnd }

  return (
    <div className={`sheet-layer ${out ? 'out' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div ref={ref} tabIndex={-1} className="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div className="sheet-grip" aria-hidden="true" {...dragProps} />
        <header className="sheet-head" {...dragProps}>
          <h2>{title}</h2>
          <button type="button" className="sheet-x" aria-label="Schließen" onClick={close}>
            <Icon name="x" size={18} />
          </button>
        </header>
        <div className="sheet-body">{children}</div>
        {footer && <footer className="sheet-foot">{footer}</footer>}
      </div>
    </div>
  )
}

export function Field({ label: l, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="nf-field">
      <span className="nf-label">{l}</span>
      {children}
      {hint && <span className="nf-hint">{hint}</span>}
    </div>
  )
}

export function Seg<T extends string | number>({ value, items, onChange, label: aria, grid }: { value: T; items: { value: T; label: ReactNode }[]; onChange: (v: T) => void; label?: string; grid?: boolean }) {
  return (
    <div className={`nf-seg ${grid ? 'grid' : ''}`} role="radiogroup" aria-label={aria}>
      {items.map((it) => (
        <button key={String(it.value)} type="button" role="radio" aria-checked={value === it.value} className={value === it.value ? 'on' : ''} onClick={() => onChange(it.value)}>
          {it.label}
        </button>
      ))}
    </div>
  )
}

/** Notenauswahl als Raster */
export function GradePicker({ system, t, value, onChange }: { system: System; t: number; value: number; onChange: (v: number) => void }) {
  const opts = options(system, t)
  const known = opts.some((o) => Math.abs(o.value - value) < 0.01)
  return (
    <div className="nf-grades-wrap">
      <div className="nf-grades" role="radiogroup" aria-label="Note">
        {opts.map((o) => {
          const on = Math.abs(o.value - value) < 0.01
          return (
            <button key={o.label} type="button" role="radio" aria-checked={on} className={`nf-grade ${on ? 'on' : ''}`} style={{ ['--gc' as string]: tone(o.value, system) }} onClick={() => onChange(o.value)}>
              {o.label}
            </button>
          )
        })}
      </div>
      {system === 'komma' && (
        <label className="nf-inline">
          <span>Andere Kommanote</span>
          <input
            type="number"
            inputMode="decimal"
            min={1}
            max={6}
            step={0.1}
            value={Number.isFinite(value) && !known ? value : ''}
            placeholder="z. B. 2,4"
            onChange={(e) => {
              const v = parseFloat(e.target.value.replace(',', '.'))
              if (v >= 1 && v <= 6) onChange(Math.round(v * 100) / 100)
            }}
          />
        </label>
      )}
    </div>
  )
}

function SubjectChips({ subs, value, onChange }: { subs: Subject[]; value: string; onChange: (s: Subject) => void }) {
  return (
    <div className="nf-chips nf-scroll">
      {subs.map((s) => (
        <button key={s.id} type="button" className={`nf-subchip ${s.id === value ? 'on' : ''}`} style={{ ['--sc' as string]: SUBJECT_COLORS[s.color] }} onClick={() => onChange(s)}>
          <i />
          {s.name}
        </button>
      ))}
    </div>
  )
}

/** Löschen ohne Rückfrage – stattdessen kurz „Rückgängig“ anbieten */
export function DeleteButton({ onDelete, label = 'Löschen', done = 'Gelöscht' }: { onDelete: () => void; label?: string; done?: string }) {
  return (
    <button
      type="button"
      className="btn btn-ghost nf-danger"
      onClick={() => {
        const snap = noten.snapshot()
        onDelete()
        toast(done, { undo: () => noten.restore(snap) })
        window.setTimeout(() => void gcFiles(), 9000)
      }}
    >
      <Icon name="trash" size={16} /> {label}
    </button>
  )
}

/** Leerer Zustand: Symbol, kurzer Text und direkter nächster Schritt */
export function Empty({ icon, title, text, action, compact }: { icon: string; title: string; text?: string; action?: { label: string; onClick?: () => void; href?: string }; compact?: boolean }) {
  return (
    <div className={`empty ${compact ? 'compact' : ''}`}>
      <span className="empty-ico" aria-hidden="true">
        <Icon name={icon} size={compact ? 18 : 22} />
      </span>
      <span className="empty-text">
        <strong>{title}</strong>
        {text && <span>{text}</span>}
      </span>
      {action &&
        (action.href ? (
          <a className="btn btn-ghost empty-btn" href={action.href}>
            {action.label}
          </a>
        ) : (
          <button type="button" className="btn btn-ghost empty-btn" onClick={action.onClick}>
            {action.label}
          </button>
        ))}
    </div>
  )
}

/* ---------------- Note eintragen ---------------- */

export function GradeSheet({ initial, examId, onClose }: { initial: Grade; examId?: string; onClose: () => void }) {
  const st = useNoten()
  const period = st.periods.find((p) => p.id === st.activePeriod)!
  const subs = st.subjects.filter((s) => s.periodId === period.id)
  const [g, setG] = useState<Grade>(initial)
  const sub = subs.find((s) => s.id === g.subjectId) ?? subs[0]
  const isEdit = st.grades.some((x) => x.id === initial.id)
  const w = st.settings.weights
  const photos = usePhotoDraft(initial.files ?? [])
  const done = useRef(false)
  const finishRef = useRef(photos.finish)
  useEffect(() => {
    finishRef.current = photos.finish
  })
  // ohne Speichern geschlossen: neu aufgenommene Fotos wieder entfernen
  useEffect(() => () => {
    if (!done.current) finishRef.current(false)
  }, [])

  const preview = useMemo(() => {
    if (!sub) return null
    const others = gradesOf(st, sub.id).filter((x) => x.id !== g.id)
    const plain = { ...sub, final: null }
    const before = calcSubject(plain, others, st.settings, period.system)
    const after = Number.isFinite(g.value) ? calcSubject(plain, [...others, g], st.settings, period.system) : null
    return { before, after }
  }, [st, sub, g, period.system])

  if (!sub) return null

  const save = () => {
    if (!Number.isFinite(g.value)) return
    done.current = true
    photos.finish(true)
    const { files: _old, ...rest } = g
    void _old
    const snap = noten.snapshot()
    noten.saveGrade({ ...rest, subjectId: sub.id, title: g.title.trim(), note: g.note.trim(), ...(photos.files.length ? { files: photos.files } : {}) }, examId)
    toast(isEdit ? 'Note geändert' : 'Note gespeichert', {
      icon: 'check',
      sub: preview?.after?.avg != null ? `Schnitt ${sub.name} jetzt ${avgText(preview.after.avg, period.system)}` : undefined,
      undo: () => noten.restore(snap),
    })
    onClose()
  }

  return (
    <Sheet
      title={isEdit ? 'Note bearbeiten' : 'Note eintragen'}
      onClose={onClose}
      footer={
        <>
          {isEdit && (
            <DeleteButton
              done="Note gelöscht"
              onDelete={() => {
                done.current = true
                noten.removeGrade(g.id)
                onClose()
              }}
            />
          )}
          <button type="button" className="btn btn-primary grow" disabled={!Number.isFinite(g.value) || photos.busy} onClick={save}>
            Speichern
          </button>
        </>
      }
    >
      {subs.length > 1 && (
        <Field label="Fach">
          <SubjectChips subs={subs} value={sub.id} onChange={(s) => setG({ ...g, subjectId: s.id })} />
        </Field>
      )}

      <Field label="Art">
        <Seg<Kind>
          grid
          label="Art der Note"
          value={g.kind}
          onChange={(kind) => setG({ ...g, kind })}
          items={KINDS.map((k) => ({
            value: k,
            label: (
              <>
                {k}
                {w[k] !== 1 && <small> ×{String(w[k]).replace('.', ',')}</small>}
              </>
            ),
          }))}
        />
      </Field>

      <Field label="Note">
        <GradePicker system={period.system} t={st.settings.tendency} value={g.value} onChange={(value) => setG({ ...g, value })} />
      </Field>

      {preview && (
        <div className="nf-preview">
          <span>Schnitt {sub.name}</span>
          <span className="nf-preview-nums">
            <b style={{ color: tone(preview.before.avg, period.system) }}>{avgText(preview.before.avg, period.system)}</b>
            <Icon name="next" size={14} />
            <b style={{ color: tone(preview.after?.avg ?? null, period.system) }}>{preview.after ? avgText(preview.after.avg, period.system) : '…'}</b>
          </span>
          {preview.after?.final != null && <span className="nf-pill">Zeugnis {finalText(preview.after.final, period.system)}</span>}
        </div>
      )}

      <div className="nf-row2">
        <Field label="Datum">
          <input className="nf-input" type="date" value={g.date} onChange={(e) => setG({ ...g, date: e.target.value || todayStr() })} />
        </Field>
        <Field label="Thema">
          <input className="nf-input" value={g.title} placeholder="optional" onChange={(e) => setG({ ...g, title: e.target.value })} />
        </Field>
      </div>
      <Field label="Notiz">
        <textarea className="nf-input" rows={2} value={g.note} placeholder="optional" onChange={(e) => setG({ ...g, note: e.target.value })} />
      </Field>
      <Field label="Foto" hint="Optional – zum Beispiel die korrigierte Arbeit.">
        <PhotoField files={photos.files} busy={photos.busy} onAdd={(l) => void photos.add(l)} onRemove={photos.remove} />
      </Field>
    </Sheet>
  )
}

/* ---------------- Fach anlegen / bearbeiten ---------------- */

export function SubjectSheet({ initial, onClose, onDeleted }: { initial: Subject; onClose: () => void; onDeleted?: () => void }) {
  const st = useNoten()
  const period = st.periods.find((p) => p.id === initial.periodId) ?? st.periods[0]
  const [s, setS] = useState<Subject>(initial)
  const isEdit = st.subjects.some((x) => x.id === initial.id)
  const opts = options(period.system, st.settings.tendency).filter((o) => period.system !== 'noten' || Number.isInteger(o.value))

  return (
    <Sheet
      title={isEdit ? 'Fach bearbeiten' : 'Neues Fach'}
      onClose={onClose}
      footer={
        <>
          {isEdit && (
            <DeleteButton
              done={`${s.name || 'Fach'} gelöscht`}
              onDelete={() => {
                noten.removeSubject(s.id)
                onDeleted?.()
                onClose()
              }}
            />
          )}
          <button
            type="button"
            className="btn btn-primary grow"
            disabled={!s.name.trim()}
            onClick={() => {
              noten.saveSubject({ ...s, name: s.name.trim(), teacher: s.teacher.trim() })
              toast(isEdit ? 'Fach gespeichert' : `${s.name.trim()} angelegt`, { icon: 'check' })
              onClose()
            }}
          >
            Speichern
          </button>
        </>
      }
    >
      <Field label="Fach">
        <input className="nf-input" list="nf-presets" value={s.name} placeholder="z. B. Mathematik" onChange={(e) => setS({ ...s, name: e.target.value })} />
        <datalist id="nf-presets">
          {SUBJECT_PRESETS.map((p) => (
            <option key={p} value={p} />
          ))}
        </datalist>
      </Field>
      <Field label="Lehrkraft">
        <input className="nf-input" value={s.teacher} placeholder="optional, z. B. Frau Weber" onChange={(e) => setS({ ...s, teacher: e.target.value })} />
      </Field>
      <Field label="Farbe">
        <div className="nf-swatches">
          {SUBJECT_COLORS.map((c, i) => (
            <button key={c} type="button" aria-label={`Farbe ${i + 1}`} className={`nf-swatch ${s.color === i ? 'on' : ''}`} style={{ background: c }} onClick={() => setS({ ...s, color: i })} />
          ))}
        </div>
      </Field>
      <Field label="Zeugnisnote" hint="Nur ausfüllen, wenn die Note feststeht – sonst rechnet Parlix sie aus.">
        <select className="nf-input" value={s.final ?? ''} onChange={(e) => setS({ ...s, final: e.target.value === '' ? null : Number(e.target.value) })}>
          <option value="">automatisch berechnen</option>
          {opts.map((o) => (
            <option key={o.label} value={o.value}>
              {period.system === 'punkte' ? `${o.label} Punkte` : o.label}
            </option>
          ))}
        </select>
      </Field>
    </Sheet>
  )
}

/* ---------------- Termin planen ---------------- */

export function newExam(sub: Subject, date?: string): Exam {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  return { id: uid('e'), subjectId: sub.id, date: date ?? todayStr(d), kind: 'Schulaufgabe', title: '', gradeId: null }
}

export function ExamSheet({ initial, onClose }: { initial: Exam; onClose: () => void }) {
  const st = useNoten()
  const subs = st.subjects.filter((s) => s.periodId === st.activePeriod)
  const [e, setE] = useState<Exam>(initial)
  const sub = subs.find((s) => s.id === e.subjectId) ?? subs[0]
  const isEdit = st.exams.some((x) => x.id === initial.id)
  if (!sub) return null
  return (
    <Sheet
      title={isEdit ? 'Termin bearbeiten' : 'Neuer Termin'}
      onClose={onClose}
      footer={
        <>
          {isEdit && (
            <DeleteButton
              done="Termin gelöscht"
              onDelete={() => {
                noten.removeExam(e.id)
                onClose()
              }}
            />
          )}
          <button
            type="button"
            className="btn btn-primary grow"
            onClick={() => {
              noten.saveExam({ ...e, subjectId: sub.id, title: e.title.trim() })
              toast('Termin gespeichert', { icon: 'check', sub: `${sub.name} · ${e.kind} · ${parseDate(e.date).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' })}` })
              onClose()
            }}
          >
            Speichern
          </button>
        </>
      }
    >
      <Field label="Fach">
        <SubjectChips subs={subs} value={sub.id} onChange={(s) => setE({ ...e, subjectId: s.id })} />
      </Field>
      <Field label="Art">
        <Seg<string> label="Art des Termins" value={e.kind} onChange={(kind) => setE({ ...e, kind })} items={EXAM_KINDS.map((k) => ({ value: k, label: k }))} />
      </Field>
      <div className="nf-row2">
        <Field label="Datum">
          <input className="nf-input" type="date" value={e.date} onChange={(ev) => setE({ ...e, date: ev.target.value || todayStr() })} />
        </Field>
        <Field label="Thema">
          <input className="nf-input" value={e.title} placeholder="optional" onChange={(ev) => setE({ ...e, title: ev.target.value })} />
        </Field>
      </div>
    </Sheet>
  )
}

/* ---------------- Praktikum ---------------- */

const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

export function PhaseSheet({ initial, onClose }: { initial: PraktikumPhase; onClose: () => void }) {
  const [b, setB] = useState(initial)
  const valid = (!b.start && !b.end) || Boolean(b.start && b.end && b.end >= b.start && b.days.length > 0)
  return (
    <Sheet
      title={`${phaseName(initial)} bearbeiten`}
      onClose={onClose}
      footer={
        <button
          type="button"
          className="btn btn-primary grow"
          disabled={!valid}
          onClick={() => {
            noten.savePhase({ ...b, title: b.title.trim() })
            onClose()
          }}
        >
          Speichern
        </button>
      }
    >
      <Field label="Bezeichnung" hint={`Leer lassen für „${b.nr}. Phase“.`}>
        <input className="nf-input" value={b.title} placeholder={`${b.nr}. Phase`} onChange={(e) => setB({ ...b, title: e.target.value })} />
      </Field>
      <div className="nf-row2">
        <Field label="Von">
          <input className="nf-input" type="date" value={b.start} onChange={(e) => setB({ ...b, start: e.target.value, end: b.end && b.end < e.target.value ? e.target.value : b.end })} />
        </Field>
        <Field label="Bis">
          <input className="nf-input" type="date" value={b.end} min={b.start} onChange={(e) => setB({ ...b, end: e.target.value })} />
        </Field>
      </div>
      <Field label="Praktikumstage">
        <div className="nf-days">
          {WD.map((d, i) => {
            const n = i + 1
            const on = b.days.includes(n)
            return (
              <button key={d} type="button" aria-pressed={on} className={on ? 'on' : ''} onClick={() => setB({ ...b, days: on ? b.days.filter((x) => x !== n) : [...b.days, n].sort() })}>
                {d}
              </button>
            )
          })}
        </div>
      </Field>
      <label className="sch-toggle">
        <span>Phase ist abgeschlossen</span>
        <input type="checkbox" checked={b.done} onChange={(e) => setB({ ...b, done: e.target.checked })} />
      </label>
    </Sheet>
  )
}

const REASONS = ['Krank', 'Arzttermin', 'Schulveranstaltung', 'Familiär', 'Sonstiges']

/** Fehltag eintragen oder bearbeiten */
export function EntrySheet({ initial, onClose }: { initial: PraktikumEntry; onClose: () => void }) {
  const st = useNoten()
  const [e, setE] = useState<PraktikumEntry>({ ...initial, absent: true, excused: initial.excused ?? true })
  const isEdit = praktikumFor(st).entries.some((x) => x.id === e.id && x.absent)
  const reason = REASONS.find((r) => e.text === r) ?? (e.text ? 'Sonstiges' : '')
  return (
    <Sheet
      title={isEdit ? 'Fehltag' : 'Fehltag eintragen'}
      onClose={onClose}
      footer={
        <>
          {isEdit && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                noten.removeEntry(e.id)
                onClose()
              }}
            >
              Kein Fehltag
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary grow"
            onClick={() => {
              noten.saveEntry({ ...e, absent: true, hours: 0, text: e.text.trim() })
              onClose()
            }}
          >
            Speichern
          </button>
        </>
      }
    >
      <Field label="Datum">
        <input className="nf-input" type="date" value={e.date} onChange={(ev) => setE({ ...e, date: ev.target.value || todayStr() })} />
      </Field>
      <Field label="Grund">
        <div className="nf-chips">
          {REASONS.map((r) => (
            <button key={r} type="button" className={`nf-pick ${reason === r ? 'on' : ''}`} onClick={() => setE({ ...e, text: r === 'Sonstiges' ? (REASONS.includes(e.text) ? '' : e.text) : r })}>
              {r}
            </button>
          ))}
        </div>
        {reason === 'Sonstiges' && <input className="nf-input" value={e.text === 'Sonstiges' ? '' : e.text} placeholder="Grund eingeben" onChange={(ev) => setE({ ...e, text: ev.target.value || 'Sonstiges' })} />}
      </Field>
      <Field label="Entschuldigung">
        <Seg<'ja' | 'nein'>
          value={e.excused === false ? 'nein' : 'ja'}
          onChange={(v) => setE({ ...e, excused: v === 'ja' })}
          items={[
            { value: 'ja', label: 'Entschuldigt' },
            { value: 'nein', label: 'Unentschuldigt' },
          ]}
        />
      </Field>
    </Sheet>
  )
}

export function PhaseGradeSheet({ phase, onClose }: { phase: PraktikumPhase; onClose: () => void }) {
  const st = useNoten()
  const period = st.periods.find((p) => p.id === st.activePeriod)!
  const [v, setV] = useState(phase.grade ?? NaN)
  return (
    <Sheet
      title={`Bewertung · ${phaseName(phase)}`}
      onClose={onClose}
      footer={
        <>
          {phase.grade != null && (
            <DeleteButton
              label="Entfernen"
              done="Phasennote entfernt"
              onDelete={() => {
                noten.savePhase({ ...phase, grade: null })
                onClose()
              }}
            />
          )}
          <button
            type="button"
            className="btn btn-primary grow"
            disabled={!Number.isFinite(v)}
            onClick={() => {
              noten.savePhase({ ...phase, grade: v })
              onClose()
            }}
          >
            Speichern
          </button>
        </>
      }
    >
      <Field label="Note">
        <GradePicker system={period.system} t={st.settings.tendency} value={v} onChange={setV} />
      </Field>
    </Sheet>
  )
}


