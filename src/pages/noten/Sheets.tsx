import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Icon } from '../../components/Icon'
import type { Exam, Grade, Subject, System } from '../../lib/noten'
import {
  KINDS,
  SUBJECT_COLORS,
  SUBJECT_PRESETS,
  WEIGHT_TEMPLATES,
  avgText,
  calcSubject,
  categoryFor,
  gradesOf,
  finalText,
  noten,
  options,
  tone,
  useNoten,
} from '../../lib/noten'
import { todayStr, uid } from '../../lib/util'

/* ---------------- Grundgerüst: Bottom-Sheet / Dialog ---------------- */

export function Sheet({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [out, setOut] = useState(false)
  const close = () => {
    setOut(true)
    window.setTimeout(onClose, 200)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', key)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ref.current?.querySelector<HTMLElement>('input, select, button.chip-btn')?.focus({ preventScroll: true })
    return () => {
      window.removeEventListener('keydown', key)
      document.body.style.overflow = prev
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className={`sheet-layer ${out ? 'out' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div ref={ref} className="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div className="sheet-grip" aria-hidden="true" />
        <header className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Schließen" onClick={close}>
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

/** Notenauswahl als Raster */
export function GradePicker({ system, t, value, onChange }: { system: System; t: number; value: number; onChange: (v: number) => void }) {
  const opts = options(system, t)
  const known = opts.some((o) => Math.abs(o.value - value) < 0.01)
  return (
    <div className="nf-grades-wrap">
      <div className={`nf-grades sys-${system}`} role="radiogroup" aria-label="Note">
        {opts.map((o) => {
          const on = Math.abs(o.value - value) < 0.01
          return (
            <button
              key={o.label}
              type="button"
              role="radio"
              aria-checked={on}
              className={`nf-grade ${on ? 'on' : ''}`}
              style={{ ['--gc' as string]: tone(o.value, system) }}
              onClick={() => onChange(o.value)}
            >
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

function WeightPicker({ value, onChange, steps = [0.5, 1, 2, 3] }: { value: number; onChange: (v: number) => void; steps?: number[] }) {
  return (
    <div className="nf-chips">
      {steps.map((w) => (
        <button key={w} type="button" className={`chip-btn ${value === w ? 'active' : ''}`} onClick={() => onChange(w)}>
          ×{String(w).replace('.', ',')}
        </button>
      ))}
      <input
        className="nf-num"
        type="number"
        inputMode="decimal"
        min={0.1}
        step={0.1}
        aria-label="Eigenes Gewicht"
        value={steps.includes(value) ? '' : value}
        placeholder="eigenes"
        onChange={(e) => {
          const v = parseFloat(e.target.value.replace(',', '.'))
          if (v > 0) onChange(v)
        }}
      />
    </div>
  )
}

/* ---------------- Note eintragen ---------------- */

export function GradeSheet({ initial, examId, onClose }: { initial: Grade; examId?: string; onClose: () => void }) {
  const st = useNoten()
  const period = st.periods.find((p) => p.id === st.activePeriod)!
  const subs = st.subjects.filter((s) => s.periodId === period.id)
  const [g, setG] = useState<Grade>(initial)
  const [catTouched, setCatTouched] = useState(st.grades.some((x) => x.id === initial.id))
  const sub = subs.find((s) => s.id === g.subjectId) ?? subs[0]
  const isEdit = st.grades.some((x) => x.id === initial.id)
  const t = st.settings.tendency

  const preview = useMemo(() => {
    if (!sub) return null
    const others = gradesOf(st, sub.id).filter((x) => x.id !== g.id)
    const before = calcSubject({ ...sub, final: null }, others, st.settings.half, period.system)
    const after = Number.isFinite(g.value) ? calcSubject({ ...sub, final: null }, [...others, g], st.settings.half, period.system) : null
    return { before, after }
  }, [st, sub, g, period.system])

  if (!sub) return null

  const save = () => {
    if (!Number.isFinite(g.value)) return
    noten.saveGrade({ ...g, subjectId: sub.id, title: g.title.trim(), note: g.note.trim() }, examId)
    onClose()
  }

  return (
    <Sheet
      title={isEdit ? 'Note bearbeiten' : 'Note eintragen'}
      onClose={onClose}
      footer={
        <>
          {isEdit && (
            <button
              type="button"
              className="btn btn-ghost nf-danger"
              onClick={() => {
                noten.removeGrade(g.id)
                onClose()
              }}
            >
              <Icon name="trash" size={16} /> Löschen
            </button>
          )}
          <button type="button" className="btn btn-primary grow" disabled={!Number.isFinite(g.value)} onClick={save}>
            <Icon name="check" size={18} /> Speichern
          </button>
        </>
      }
    >
      {subs.length > 1 && (
        <Field label="Fach">
          <div className="nf-chips nf-scroll">
            {subs.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`nf-subchip ${s.id === sub.id ? 'on' : ''}`}
                style={{ ['--sc' as string]: SUBJECT_COLORS[s.color] }}
                onClick={() => setG({ ...g, subjectId: s.id, categoryId: categoryFor(s, g.kind) })}
              >
                {s.name}
              </button>
            ))}
          </div>
        </Field>
      )}

      <Field label="Note">
        <GradePicker system={period.system} t={t} value={g.value} onChange={(value) => setG({ ...g, value })} />
      </Field>

      {preview && (
        <div className="nf-preview">
          <span>Fachschnitt</span>
          <b style={{ color: tone(preview.before.avg, period.system) }}>{avgText(preview.before.avg, period.system)}</b>
          <Icon name="next" size={16} />
          <b style={{ color: tone(preview.after?.avg ?? null, period.system) }}>{preview.after ? avgText(preview.after.avg, period.system) : '…'}</b>
          {preview.after?.final != null && <span className="nf-pill">Zeugnis {finalText(preview.after.final, period.system)}</span>}
        </div>
      )}

      <Field label="Art">
        <div className="nf-chips">
          {KINDS.map((k) => (
            <button
              key={k}
              type="button"
              className={`chip-btn ${g.kind === k ? 'active' : ''}`}
              onClick={() => setG({ ...g, kind: k, categoryId: catTouched ? g.categoryId : categoryFor(sub, k) })}
            >
              {k}
            </button>
          ))}
        </div>
      </Field>

      {sub.categories.length > 1 && (
        <Field label="Zählt zu">
          <div className="tabs nf-tabs">
            {sub.categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`tab ${g.categoryId === c.id ? 'active' : ''}`}
                onClick={() => {
                  setCatTouched(true)
                  setG({ ...g, categoryId: c.id })
                }}
              >
                {c.name} · {Math.round(c.share)} %
              </button>
            ))}
          </div>
        </Field>
      )}

      <Field label="Gewicht innerhalb der Kategorie" hint="×2 zählt doppelt, ×0,5 halb.">
        <WeightPicker value={g.weight} onChange={(weight) => setG({ ...g, weight })} />
      </Field>

      <div className="nf-row2">
        <Field label="Datum">
          <input className="nf-input" type="date" value={g.date} max="2100-12-31" onChange={(e) => setG({ ...g, date: e.target.value || todayStr() })} />
        </Field>
        <Field label="Thema (optional)">
          <input className="nf-input" value={g.title} placeholder="z. B. Bruchrechnung" onChange={(e) => setG({ ...g, title: e.target.value })} />
        </Field>
      </div>
      <Field label="Notiz (optional)">
        <textarea className="nf-input" rows={2} value={g.note} placeholder="z. B. Lehrer nochmal fragen" onChange={(e) => setG({ ...g, note: e.target.value })} />
      </Field>
    </Sheet>
  )
}

/* ---------------- Fach anlegen / bearbeiten ---------------- */

export function SubjectSheet({ initial, onClose, onDeleted }: { initial: Subject; onClose: () => void; onDeleted?: () => void }) {
  const st = useNoten()
  const period = st.periods.find((p) => p.id === initial.periodId) ?? st.periods[0]
  const [s, setS] = useState<Subject>(initial)
  const [confirmDel, setConfirmDel] = useState(false)
  const isEdit = st.subjects.some((x) => x.id === initial.id)
  const total = s.categories.reduce((a, c) => a + (c.share || 0), 0)
  const opts = options(period.system === 'komma' ? 'komma' : period.system, st.settings.tendency).filter((o) => period.system !== 'noten' || Number.isInteger(o.value))
  const valid = s.name.trim().length > 0 && s.categories.length > 0

  const setCat = (id: string, p: Partial<{ name: string; share: number }>) => setS({ ...s, categories: s.categories.map((c) => (c.id === id ? { ...c, ...p } : c)) })

  return (
    <Sheet
      title={isEdit ? 'Fach bearbeiten' : 'Neues Fach'}
      onClose={onClose}
      footer={
        <>
          {isEdit &&
            (confirmDel ? (
              <button
                type="button"
                className="btn btn-ghost nf-danger"
                onClick={() => {
                  noten.removeSubject(s.id)
                  onDeleted?.()
                  onClose()
                }}
              >
                Wirklich löschen?
              </button>
            ) : (
              <button type="button" className="btn btn-ghost nf-danger" onClick={() => setConfirmDel(true)}>
                <Icon name="trash" size={16} /> Fach löschen
              </button>
            ))}
          <button
            type="button"
            className="btn btn-primary grow"
            disabled={!valid}
            onClick={() => {
              noten.saveSubject({ ...s, name: s.name.trim(), categories: s.categories.map((c) => ({ ...c, name: c.name.trim() || 'Kategorie' })) })
              onClose()
            }}
          >
            <Icon name="check" size={18} /> Speichern
          </button>
        </>
      }
    >
      <Field label="Name">
        <input className="nf-input" list="nf-presets" value={s.name} placeholder="z. B. Mathematik" onChange={(e) => setS({ ...s, name: e.target.value })} />
        <datalist id="nf-presets">
          {SUBJECT_PRESETS.map((p) => (
            <option key={p} value={p} />
          ))}
        </datalist>
      </Field>

      <Field label="Farbe">
        <div className="nf-swatches">
          {SUBJECT_COLORS.map((c, i) => (
            <button key={c} type="button" aria-label={`Farbe ${i + 1}`} className={`nf-swatch ${s.color === i ? 'on' : ''}`} style={{ background: c }} onClick={() => setS({ ...s, color: i })} />
          ))}
        </div>
      </Field>

      <Field label="Gewicht im Gesamtschnitt" hint="Hauptfach oder Leistungskurs zählt oft doppelt (×2).">
        <WeightPicker value={s.weight} onChange={(weight) => setS({ ...s, weight })} steps={[1, 1.5, 2, 3]} />
      </Field>

      <Field
        label="Zusammensetzung der Fachnote"
        hint={
          Math.abs(total - 100) > 0.5 ? (
            <span className="nf-warn">Summe {Math.round(total)} % – Parlix rechnet die Anteile automatisch auf 100 % um.</span>
          ) : (
            'Kategorien ohne Noten werden einfach weggelassen.'
          )
        }
      >
        <div className="nf-chips">
          {WEIGHT_TEMPLATES.map((tpl) => (
            <button key={tpl.label} type="button" className="chip-btn" onClick={() => setS({ ...s, categories: noten.makeCats(tpl.cats) })}>
              {tpl.label}
            </button>
          ))}
        </div>
        <div className="nf-cats">
          {s.categories.map((c) => (
            <div key={c.id} className="nf-cat">
              <input className="nf-input" value={c.name} aria-label="Name der Kategorie" onChange={(e) => setCat(c.id, { name: e.target.value })} />
              <label className="nf-share">
                <input
                  className="nf-input"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  value={Math.round(c.share * 100) / 100}
                  aria-label={`Anteil ${c.name}`}
                  onChange={(e) => setCat(c.id, { share: Math.max(0, parseFloat(e.target.value.replace(',', '.')) || 0) })}
                />
                <span>%</span>
              </label>
              <button
                type="button"
                className="icon-btn"
                aria-label={`${c.name} entfernen`}
                disabled={s.categories.length <= 1}
                onClick={() => setS({ ...s, categories: s.categories.filter((x) => x.id !== c.id) })}
              >
                <Icon name="x" size={16} />
              </button>
            </div>
          ))}
          <button type="button" className="btn btn-ghost nf-add" onClick={() => setS({ ...s, categories: [...s.categories, { id: uid('c'), name: 'Neue Kategorie', share: 0 }] })}>
            <Icon name="plus" size={16} /> Kategorie
          </button>
        </div>
      </Field>

      <div className="nf-row2">
        <Field label="Ziel im Zeugnis">
          <select className="nf-input" value={s.target ?? ''} onChange={(e) => setS({ ...s, target: e.target.value === '' ? null : Number(e.target.value) })}>
            <option value="">kein Ziel</option>
            {opts.map((o) => (
              <option key={o.label} value={o.value}>
                {period.system === 'punkte' ? `${o.label} Punkte` : o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Zeugnisnote fest eintragen">
          <select className="nf-input" value={s.final ?? ''} onChange={(e) => setS({ ...s, final: e.target.value === '' ? null : Number(e.target.value) })}>
            <option value="">automatisch berechnen</option>
            {opts.map((o) => (
              <option key={o.label} value={o.value}>
                {period.system === 'punkte' ? `${o.label} Punkte` : o.label}
              </option>
            ))}
          </select>
        </Field>
      </div>
    </Sheet>
  )
}

/* ---------------- Prüfung planen ---------------- */

export function ExamSheet({ initial, onClose }: { initial: Exam; onClose: () => void }) {
  const st = useNoten()
  const subs = st.subjects.filter((s) => s.periodId === st.activePeriod)
  const [e, setE] = useState<Exam>(initial)
  const sub = subs.find((s) => s.id === e.subjectId) ?? subs[0]
  const isEdit = st.exams.some((x) => x.id === initial.id)
  if (!sub) return null
  return (
    <Sheet
      title={isEdit ? 'Termin bearbeiten' : 'Termin planen'}
      onClose={onClose}
      footer={
        <>
          {isEdit && (
            <button
              type="button"
              className="btn btn-ghost nf-danger"
              onClick={() => {
                noten.removeExam(e.id)
                onClose()
              }}
            >
              <Icon name="trash" size={16} /> Löschen
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary grow"
            onClick={() => {
              noten.saveExam({ ...e, subjectId: sub.id, title: e.title.trim() })
              onClose()
            }}
          >
            <Icon name="check" size={18} /> Speichern
          </button>
        </>
      }
    >
      <Field label="Fach">
        <div className="nf-chips nf-scroll">
          {subs.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`nf-subchip ${s.id === sub.id ? 'on' : ''}`}
              style={{ ['--sc' as string]: SUBJECT_COLORS[s.color] }}
              onClick={() => setE({ ...e, subjectId: s.id, categoryId: categoryFor(s, e.kind) })}
            >
              {s.name}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Art">
        <div className="nf-chips">
          {KINDS.map((k) => (
            <button key={k} type="button" className={`chip-btn ${e.kind === k ? 'active' : ''}`} onClick={() => setE({ ...e, kind: k, categoryId: categoryFor(sub, k) })}>
              {k}
            </button>
          ))}
        </div>
      </Field>
      <div className="nf-row2">
        <Field label="Datum">
          <input className="nf-input" type="date" value={e.date} onChange={(ev) => setE({ ...e, date: ev.target.value || todayStr() })} />
        </Field>
        <Field label="Thema (optional)">
          <input className="nf-input" value={e.title} placeholder="z. B. Analysis" onChange={(ev) => setE({ ...e, title: ev.target.value })} />
        </Field>
      </div>
    </Sheet>
  )
}

export function newExam(sub: Subject): Exam {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  return { id: uid('e'), subjectId: sub.id, categoryId: categoryFor(sub, 'Klassenarbeit'), date: todayStr(d), kind: 'Klassenarbeit', title: '', gradeId: null }
}
