import { useEffect, useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { Icon } from '../../components/Icon'
import type { FileMeta, Praktikum, PraktikumPhase } from '../../lib/noten'
import {
  STATUS_LABEL,
  avgText,
  blockDays,
  dateText,
  finalText,
  label,
  noten,
  phaseName,
  phaseOfDate,
  phaseStatus,
  praktikumAvg,
  praktikumFor,
  roundFinal,
  tone,
  useNoten,
} from '../../lib/noten'
import { askPersist, deleteBlob, getBlob, putBlob, shrinkImage, sizeText } from '../../lib/files'
import { nhref } from '../../lib/router'
import { todayStr, uid } from '../../lib/util'
import type { Open } from './Noten'
import { Sheets } from './Noten'

const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

function rangeText(ph: PraktikumPhase): string {
  if (!ph.start || !ph.end) return 'Zeitraum noch nicht eingetragen'
  return `${dateText(ph.start, { day: 'numeric', month: 'short' })} – ${dateText(ph.end, { day: 'numeric', month: 'short', year: 'numeric' })}`
}

function StatusPill({ ph }: { ph: PraktikumPhase }) {
  const s = phaseStatus(ph)
  return (
    <span className={`sch-status st-${s === 'läuft' ? 'laeuft' : s}`}>
      {s === 'fertig' && <Icon name="check" size={13} />}
      {STATUS_LABEL[s]}
    </span>
  )
}

/* ================= Übersicht ================= */

export function PraktikumPage({ phaseId }: { phaseId?: string }) {
  const st = useNoten()
  const p = praktikumFor(st)
  const phase = phaseId ? p.phases.find((x) => x.id === phaseId) : undefined
  if (phaseId && phase) return <PhasePage key={phase.id} p={p} ph={phase} />
  return <PraktikumOverview p={p} />
}

function PraktikumOverview({ p }: { p: Praktikum }) {
  const st = useNoten()
  const period = st.periods.find((x) => x.id === st.activePeriod)!
  const sys = period.system
  const today = todayStr()
  const [open, setOpen] = useState<Open>(null)
  const [editCompany, setEditCompany] = useState(!p.company)

  const allDays = [...new Set(p.phases.flatMap(blockDays))].sort()
  const past = allDays.filter((d) => d <= today)
  const hours = p.entries.reduce((s, e) => s + (e.absent ? 0 : e.hours), 0)
  const absent = p.entries.filter((e) => e.absent).length
  const avg = praktikumAvg(st)
  const isToday = allDays.includes(today)
  const todayEntry = p.entries.find((e) => e.date === today)
  const files = p.phases.reduce((s, ph) => s + ph.files.length, 0)

  return (
    <div className="page sch-page">
      <header className="sch-head">
        <p className="sch-eyebrow">Praktikum · {period.name}</p>
        <h1 className="sch-title">{p.company || 'Dein Praktikum'}</h1>
        {(p.department || p.town) && <p className="sch-meta">{[p.department, p.town].filter(Boolean).join(' · ')}</p>}
      </header>

      {isToday && (
        <button type="button" className="sch-today" onClick={() => setOpen({ kind: 'entry', entry: todayEntry ?? { id: uid('pe'), date: today, hours: 8, absent: false, text: '' } })}>
          <Icon name="briefcase" size={20} />
          <span>
            <strong>Heute ist Praktikumstag</strong>
            <span>{todayEntry ? 'Eintrag ansehen oder ergänzen' : 'Kurz aufschreiben, was du gemacht hast'}</span>
          </span>
          <Icon name="next" size={18} />
        </button>
      )}

      <section className="sch-phases">
        {p.phases.map((ph) => {
          const days = blockDays(ph)
          const done = days.filter((d) => d <= today).length
          const bericht = ph.files.some((f) => f.kind === 'bericht')
          return (
            <a key={ph.id} className={`sch-phase ${phaseStatus(ph) === 'läuft' ? 'now' : ''}`} href={nhref('praktikum', ph.id)}>
              <span className="sch-phase-nr">{ph.nr}</span>
              <span className="sch-phase-body">
                <span className="sch-phase-top">
                  <strong>{phaseName(ph)}</strong>
                  <StatusPill ph={ph} />
                </span>
                <span className="sch-phase-range">{rangeText(ph)}</span>
                {days.length > 0 && (
                  <span className="sch-bar">
                    <span style={{ width: `${(done / days.length) * 100}%` }} />
                  </span>
                )}
                <span className="sch-phase-meta">
                  <span className={bericht ? 'ok' : ''}>
                    <Icon name={bericht ? 'check' : 'grade'} size={13} /> {bericht ? 'Bericht hochgeladen' : 'kein Bericht'}
                  </span>
                  <span>
                    {ph.files.length} {ph.files.length === 1 ? 'Datei' : 'Dateien'}
                  </span>
                  {ph.grade != null && (
                    <span>
                      Note <b style={{ color: tone(ph.grade, sys) }}>{label(ph.grade, sys, st.settings.tendency)}</b>
                    </span>
                  )}
                </span>
              </span>
              <Icon name="next" size={18} />
            </a>
          )
        })}
      </section>

      <section className="sch-stats">
        <div>
          <span className="sch-stat-num">
            {past.length}
            <small>/{allDays.length}</small>
          </span>
          <span className="sch-num-label">Tage</span>
        </div>
        <div>
          <span className="sch-stat-num">{String(Math.round(hours * 10) / 10).replace('.', ',')}</span>
          <span className="sch-num-label">Stunden</span>
        </div>
        <div>
          <span className="sch-stat-num">{absent}</span>
          <span className="sch-num-label">Fehltage</span>
        </div>
        <div>
          <span className="sch-stat-num" style={{ color: tone(avg, sys) }}>
            {avg == null ? '–' : avgText(avg, sys)}
          </span>
          <span className="sch-num-label">Schnitt Phasen</span>
        </div>
      </section>

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Betrieb</h2>
          {!editCompany && (
            <button type="button" className="nf-link" onClick={() => setEditCompany(true)}>
              <Icon name="edit" size={14} /> Bearbeiten
            </button>
          )}
        </div>
        {editCompany ? (
          <CompanyForm p={p} onDone={() => setEditCompany(false)} />
        ) : (
          <div className="sch-info">
            {(
              [
                ['Betrieb', p.company],
                ['Abteilung', p.department],
                ['Ort', p.town],
                ['Betreuer:in', p.contact],
                ['Telefon', p.phone],
                ['E-Mail', p.email],
              ] as const
            )
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="sch-info-row">
                  <span>{k}</span>
                  {k === 'Telefon' ? <a href={`tel:${v.replace(/\s/g, '')}`}>{v}</a> : k === 'E-Mail' ? <a href={`mailto:${v}`}>{v}</a> : <b>{v}</b>}
                </div>
              ))}
          </div>
        )}
      </section>

      <label className="sch-toggle">
        <span>
          Praktikum im Gesamtschnitt als eigenes Fach zählen
          {avg != null && <small> · Zeugnis {finalText(roundFinal(avg, sys, st.settings.half), sys)}</small>}
        </span>
        <input type="checkbox" checked={st.settings.praktikumInOverall} onChange={(e) => noten.setSettings({ praktikumInOverall: e.target.checked })} />
      </label>
      {files > 0 && <p className="sch-hint">Dateien und Fotos bleiben auf diesem Gerät gespeichert.</p>}

      <Sheets open={open} setOpen={setOpen} />
    </div>
  )
}

function CompanyForm({ p, onDone }: { p: Praktikum; onDone: () => void }) {
  const [f, setF] = useState({ company: p.company, department: p.department, town: p.town, contact: p.contact, phone: p.phone, email: p.email })
  const field = (k: keyof typeof f, l: string, ph: string, type = 'text') => (
    <label className="nf-field">
      <span className="nf-label">{l}</span>
      <input className="nf-input" type={type} value={f[k]} placeholder={ph} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
    </label>
  )
  return (
    <div className="sch-card compact">
      <div className="nf-row2">
        {field('company', 'Betrieb', 'z. B. Kita Sonnenschein')}
        {field('department', 'Abteilung / Bereich', 'optional')}
        {field('town', 'Ort', 'optional')}
        {field('contact', 'Betreuer:in', 'optional')}
        {field('phone', 'Telefon', 'optional', 'tel')}
        {field('email', 'E-Mail', 'optional', 'email')}
      </div>
      <div className="sch-actions">
        <button
          type="button"
          className="btn btn-primary"
          disabled={!f.company.trim()}
          onClick={() => {
            noten.setPraktikum(Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim()])))
            onDone()
          }}
        >
          Speichern
        </button>
        {p.company && (
          <button type="button" className="btn btn-ghost" onClick={onDone}>
            Abbrechen
          </button>
        )}
      </div>
    </div>
  )
}

/* ================= Phase ================= */

/** Objekt-URL zu einer gespeicherten Datei */
function useBlobUrl(id: string) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    let u: string | null = null
    let alive = true
    getBlob(id)
      .then((b) => {
        if (b && alive) {
          u = URL.createObjectURL(b)
          setUrl(u)
        }
      })
      .catch(() => undefined)
    return () => {
      alive = false
      if (u) URL.revokeObjectURL(u)
    }
  }, [id])
  return url
}

async function openFile(f: FileMeta) {
  const b = await getBlob(f.id)
  if (!b) return
  const url = URL.createObjectURL(b)
  const a = document.createElement('a')
  a.href = url
  a.target = '_blank'
  a.rel = 'noopener'
  // PDFs und Bilder kann der Browser zeigen, alles andere wird geladen
  if (!/^(application\/pdf|image\/|text\/)/.test(f.type)) a.download = f.name
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

function PhasePage({ p, ph }: { p: Praktikum; ph: PraktikumPhase }) {
  const st = useNoten()
  const sys = st.periods.find((x) => x.id === st.activePeriod)!.system
  const today = todayStr()
  const [open, setOpen] = useState<Open>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [drag, setDrag] = useState(false)
  const [viewer, setViewer] = useState<FileMeta | null>(null)
  const [note, setNote] = useState(ph.note)
  const berichtIn = useRef<HTMLInputElement>(null)
  const fotoIn = useRef<HTMLInputElement>(null)
  const dateiIn = useRef<HTMLInputElement>(null)


  const days = blockDays(ph)
  const doneDays = days.filter((d) => d <= today).length
  const entries = p.entries.filter((e) => phaseOfDate(p, e.date)?.id === ph.id).sort((a, b) => b.date.localeCompare(a.date))
  // nur in der laufenden Phase an fehlende Einträge erinnern
  const missing = phaseStatus(ph) === 'läuft' ? days.filter((d) => d <= today && !p.entries.some((e) => e.date === d)) : []
  const hours = entries.reduce((s, e) => s + (e.absent ? 0 : e.hours), 0)
  const bericht = ph.files.filter((f) => f.kind === 'bericht')
  const fotos = ph.files.filter((f) => f.kind === 'foto')
  const dateien = ph.files.filter((f) => f.kind === 'datei')

  async function add(list: FileList | File[] | null, kind: FileMeta['kind']) {
    if (!list || !list.length) return
    setBusy(true)
    setMsg('')
    askPersist()
    const added: FileMeta[] = []
    try {
      for (const file of Array.from(list)) {
        const isImg = file.type.startsWith('image/')
        const k: FileMeta['kind'] = kind === 'datei' && isImg ? 'foto' : kind
        const blob = isImg ? await shrinkImage(file) : file
        const id = uid('f')
        await putBlob(id, blob)
        added.push({ id, name: file.name || (isImg ? 'Foto.jpg' : 'Datei'), type: blob.type || file.type, size: blob.size, added: todayStr(), kind: k })
      }
      const cur = praktikumFor(st).phases.find((x) => x.id === ph.id) ?? ph
      noten.savePhase({ ...cur, files: [...cur.files, ...added] })
      setMsg(`${added.length} ${added.length === 1 ? 'Datei' : 'Dateien'} gespeichert.`)
    } catch {
      setMsg('Speichern nicht möglich – ist der Speicher des Geräts voll?')
    } finally {
      setBusy(false)
    }
  }

  async function remove(f: FileMeta) {
    noten.savePhase({ ...ph, files: ph.files.filter((x) => x.id !== f.id) })
    setViewer(null)
    await deleteBlob(f.id).catch(() => undefined)
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDrag(false)
    void add(e.dataTransfer.files, 'datei')
  }

  return (
    <div className={`page sch-page ${drag ? 'dragging' : ''}`} onDragOver={(e) => (e.preventDefault(), setDrag(true))} onDragLeave={() => setDrag(false)} onDrop={onDrop}>
      <nav className="crumbs" aria-label="Brotkrümel">
        <a href={nhref('praktikum')}>
          <Icon name="back" size={16} /> Praktikum
        </a>
      </nav>

      <section className="sch-fach">
        <div className="sch-fach-top">
          <div>
            <p className="sch-eyebrow">{p.company || 'Praktikum'}</p>
            <h1 className="sch-fach-title">{phaseName(ph)}</h1>
          </div>
          <button type="button" className="sch-icon" aria-label="Phase bearbeiten" onClick={() => setOpen({ kind: 'phase', phase: ph })}>
            <Icon name="edit" size={18} />
          </button>
        </div>
        <div className="sch-phase-head">
          <StatusPill ph={ph} />
          <span className="sch-meta">
            {rangeText(ph)}
            {ph.start && ph.end && ` · ${ph.days.map((d) => WD[d - 1]).join(', ')}`}
          </span>
        </div>

        <div className="sch-stats">
          <div>
            <span className="sch-stat-num">
              {doneDays}
              <small>/{days.length}</small>
            </span>
            <span className="sch-num-label">Tage</span>
          </div>
          <div>
            <span className="sch-stat-num">{String(Math.round(hours * 10) / 10).replace('.', ',')}</span>
            <span className="sch-num-label">Stunden</span>
          </div>
          <div>
            <span className="sch-stat-num">{ph.files.length}</span>
            <span className="sch-num-label">Dateien</span>
          </div>
          <button type="button" className="sch-stat-btn" onClick={() => setOpen({ kind: 'phasegrade', phase: ph })}>
            <span className="sch-stat-num" style={{ color: tone(ph.grade, sys) }}>
              {ph.grade == null ? '–' : label(ph.grade, sys, st.settings.tendency)}
            </span>
            <span className="sch-num-label">{ph.grade == null ? 'Note eintragen' : 'Note'}</span>
          </button>
        </div>
        {!ph.start && (
          <button type="button" className="sch-missing" onClick={() => setOpen({ kind: 'phase', phase: ph })}>
            <span>Zeitraum eintragen, damit die Tage im Kalender erscheinen</span>
            <span>
              Eintragen <Icon name="next" size={14} />
            </span>
          </button>
        )}
      </section>

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Praktikumsbericht</h2>
        </div>
        <input ref={berichtIn} type="file" hidden accept=".pdf,.doc,.docx,.odt,.pages,.txt,image/*" onChange={(e) => (void add(e.target.files, 'bericht'), (e.target.value = ''))} />
        {bericht.length === 0 ? (
          <button type="button" className="sch-drop" disabled={busy} onClick={() => berichtIn.current?.click()}>
            <Icon name="upload" size={22} />
            <strong>Bericht hochladen</strong>
            <span>PDF, Word oder Foto · auf dem PC auch per Drag & Drop</span>
          </button>
        ) : (
          <div className="sch-files">
            {bericht.map((f) => (
              <FileRow key={f.id} f={f} onOpen={() => openFile(f)} onDelete={() => remove(f)} />
            ))}
            <button type="button" className="nf-link" disabled={busy} onClick={() => berichtIn.current?.click()}>
              <Icon name="plus" size={14} /> Weitere Version hochladen
            </button>
          </div>
        )}
      </section>

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Fotos</h2>
          <button type="button" className="nf-link" disabled={busy} onClick={() => fotoIn.current?.click()}>
            <Icon name="plus" size={14} /> Fotos
          </button>
        </div>
        <input ref={fotoIn} type="file" hidden accept="image/*" multiple onChange={(e) => (void add(e.target.files, 'foto'), (e.target.value = ''))} />
        {fotos.length === 0 ? (
          <p className="sch-empty">Noch keine Fotos – z. B. vom Arbeitsplatz oder von Projekten.</p>
        ) : (
          <div className="sch-photos">
            {fotos.map((f) => (
              <Thumb key={f.id} f={f} onOpen={() => setViewer(f)} />
            ))}
            <button type="button" className="sch-photo-add" aria-label="Fotos hinzufügen" onClick={() => fotoIn.current?.click()}>
              <Icon name="plus" size={22} />
            </button>
          </div>
        )}
      </section>

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Dateien</h2>
          <button type="button" className="nf-link" disabled={busy} onClick={() => dateiIn.current?.click()}>
            <Icon name="plus" size={14} /> Datei
          </button>
        </div>
        <input ref={dateiIn} type="file" hidden multiple onChange={(e) => (void add(e.target.files, 'datei'), (e.target.value = ''))} />
        {dateien.length === 0 ? (
          <p className="sch-empty">Beurteilungsbogen, Anwesenheitsliste, Arbeitsblätter …</p>
        ) : (
          <div className="sch-files">
            {dateien.map((f) => (
              <FileRow key={f.id} f={f} onOpen={() => openFile(f)} onDelete={() => remove(f)} />
            ))}
          </div>
        )}
        {(busy || msg) && (
          <p className="nf-msg" role="status">
            {busy ? 'Wird gespeichert …' : msg}
          </p>
        )}
      </section>

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Notizen</h2>
        </div>
        <textarea
          className="nf-input"
          rows={4}
          value={note}
          placeholder="Was war gut, was willst du dir merken?"
          onChange={(e) => setNote(e.target.value)}
          onBlur={() => note !== ph.note && noten.savePhase({ ...ph, note })}
        />
      </section>

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Berichtsheft</h2>
          <button
            type="button"
            className="nf-link"
            onClick={() => setOpen({ kind: 'entry', entry: { id: uid('pe'), date: ph.start && ph.end && (today < ph.start || today > ph.end) ? ph.start : today, hours: 8, absent: false, text: '' } })}
          >
            <Icon name="plus" size={14} /> Eintrag
          </button>
        </div>
        {missing.length > 0 && (
          <button type="button" className="sch-missing" onClick={() => setOpen({ kind: 'entry', entry: { id: uid('pe'), date: missing[missing.length - 1], hours: 8, absent: false, text: '' } })}>
            <span>
              {missing.length} {missing.length === 1 ? 'Tag' : 'Tage'} ohne Eintrag
            </span>
            <span>
              {dateText(missing[missing.length - 1], { weekday: 'short', day: 'numeric', month: 'short' })} nachtragen <Icon name="next" size={14} />
            </span>
          </button>
        )}
        {entries.length === 0 ? (
          <p className="sch-empty">Noch keine Einträge in dieser Phase.</p>
        ) : (
          <div className="sch-list">
            {entries.map((e) => (
              <button key={e.id} type="button" className="sch-entry" onClick={() => setOpen({ kind: 'entry', entry: e })}>
                <span className="sch-entry-date">
                  <b>{dateText(e.date, { day: '2-digit' })}</b>
                  <span>{dateText(e.date, { weekday: 'short' })}</span>
                </span>
                <span className="sch-entry-text">
                  <strong>{e.absent ? 'Gefehlt' : `${String(e.hours).replace('.', ',')} Stunden`}</strong>
                  <span>{e.text || (e.absent ? 'ohne Grund' : 'ohne Beschreibung')}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {viewer && <Viewer f={viewer} onClose={() => setViewer(null)} onDelete={() => remove(viewer)} />}
      <Sheets open={open} setOpen={setOpen} />
    </div>
  )
}

function fileIcon(f: FileMeta) {
  if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) return 'PDF'
  if (/word|\.docx?$|\.odt$|\.pages$/i.test(f.type + f.name)) return 'DOC'
  if (f.type.startsWith('image/')) return 'IMG'
  return (f.name.split('.').pop() ?? 'DAT').slice(0, 4).toUpperCase()
}

function FileRow({ f, onOpen, onDelete }: { f: FileMeta; onOpen: () => void; onDelete: () => void }) {
  const [sure, setSure] = useState(false)
  return (
    <div className="sch-file">
      <button type="button" className="sch-file-main" onClick={onOpen}>
        <span className="sch-file-ico">{fileIcon(f)}</span>
        <span className="sch-file-text">
          <strong>{f.name}</strong>
          <span>
            {sizeText(f.size)} · {dateText(f.added)}
          </span>
        </span>
      </button>
      <button type="button" className={`sch-icon ${sure ? 'nf-danger' : ''}`} aria-label={sure ? `${f.name} wirklich löschen` : `${f.name} löschen`} onClick={() => (sure ? onDelete() : setSure(true))} onBlur={() => setSure(false)}>
        {sure ? <Icon name="check" size={16} /> : <Icon name="trash" size={16} />}
      </button>
    </div>
  )
}

function Thumb({ f, onOpen }: { f: FileMeta; onOpen: () => void }) {
  const url = useBlobUrl(f.id)
  return (
    <button type="button" className="sch-photo" onClick={onOpen} aria-label={f.name}>
      {url ? <img src={url} alt="" loading="lazy" /> : <span />}
    </button>
  )
}

function Viewer({ f, onClose, onDelete }: { f: FileMeta; onClose: () => void; onDelete: () => void }) {
  const url = useBlobUrl(f.id)
  const [sure, setSure] = useState(false)
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="sch-viewer" role="dialog" aria-modal="true" aria-label={f.name} onClick={onClose}>
      {url && <img src={url} alt={f.name} onClick={(e) => e.stopPropagation()} />}
      <div className="sch-viewer-bar" onClick={(e) => e.stopPropagation()}>
        <span>{f.name}</span>
        <div className="sch-actions">
          {url && (
            <a className="btn btn-ghost" href={url} download={f.name}>
              <Icon name="download" size={16} /> Speichern
            </a>
          )}
          <button type="button" className="btn btn-ghost nf-danger" onClick={() => (sure ? onDelete() : setSure(true))}>
            <Icon name="trash" size={16} /> {sure ? 'Sicher?' : 'Löschen'}
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Schließen
          </button>
        </div>
      </div>
    </div>
  )
}
