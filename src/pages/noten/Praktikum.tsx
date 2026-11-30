import { useEffect, useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { Icon } from '../../components/Icon'
import type { FileMeta, Praktikum, PraktikumEntry, PraktikumPhase } from '../../lib/noten'
import {
  STATUS_LABEL,
  avgText,
  blockDays,
  dateText,
  finalText,
  getNoten,
  label,
  parseDate,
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
          const seiten = ph.files.filter((f) => f.kind === 'seite').length
          const cover = ph.files.some((f) => f.kind === 'deckblatt')
          const bericht = cover || seiten > 0 || ph.files.some((f) => f.kind === 'bericht')
          const berichtText = cover || seiten ? [cover ? 'Deckblatt' : '', seiten ? `${seiten} ${seiten === 1 ? 'Seite' : 'Seiten'}` : ''].filter(Boolean).join(' + ') : 'Bericht hochgeladen'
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
                    <Icon name={bericht ? 'check' : 'grade'} size={13} /> {bericht ? berichtText : 'noch kein Bericht'}
                  </span>
                  {ph.files.some((f) => f.kind === 'foto') && <span>{ph.files.filter((f) => f.kind === 'foto').length} Fotos</span>}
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
function useBlobUrl(id: string | undefined) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!id) return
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
  if (!/^(application\/pdf|image\/|text\/)/.test(f.type)) a.download = f.name
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

/** Dateien speichern und an die Phase hängen */
async function storeFiles(list: FileList | File[], kind: FileMeta['kind']): Promise<FileMeta[]> {
  askPersist()
  const added: FileMeta[] = []
  for (const file of Array.from(list)) {
    const isImg = file.type.startsWith('image/')
    if ((kind === 'deckblatt' || kind === 'seite' || kind === 'foto') && !isImg) continue
    const k: FileMeta['kind'] = kind === 'datei' && isImg ? 'foto' : kind
    const blob = isImg ? await shrinkImage(file) : file
    const id = uid('f')
    await putBlob(id, blob)
    added.push({ id, name: file.name || (isImg ? 'Foto.jpg' : 'Datei'), type: blob.type || file.type, size: blob.size, added: todayStr(), kind: k })
  }
  return added
}

function currentPhase(id: string): PraktikumPhase | undefined {
  return praktikumFor(getNoten()).phases.find((x) => x.id === id)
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
  const fotoIn = useRef<HTMLInputElement>(null)
  const dateiIn = useRef<HTMLInputElement>(null)
  const zeitRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!msg) return
    const t = window.setTimeout(() => setMsg(''), 2600)
    return () => window.clearTimeout(t)
  }, [msg])

  const days = blockDays(ph)
  const doneDays = days.filter((d) => d <= today).length
  const inPhase = p.entries.filter((e) => phaseOfDate(p, e.date)?.id === ph.id)
  const hours = inPhase.reduce((s, e) => s + (e.absent ? 0 : e.hours), 0)
  const fotos = ph.files.filter((f) => f.kind === 'foto')
  const dateien = ph.files.filter((f) => f.kind === 'datei' || f.kind === 'bericht')

  async function add(list: FileList | File[] | null, kind: FileMeta['kind']) {
    if (!list || !list.length) return
    setBusy(true)
    setMsg('')
    try {
      const added = await storeFiles(list, kind)
      const cur = currentPhase(ph.id) ?? ph
      let files = cur.files
      // es gibt nur ein Deckblatt – ein neues ersetzt das alte
      if (kind === 'deckblatt' && added.length) {
        const old = files.filter((f) => f.kind === 'deckblatt')
        files = files.filter((f) => f.kind !== 'deckblatt')
        old.forEach((f) => void deleteBlob(f.id).catch(() => undefined))
        added.splice(1)
      }
      noten.savePhase({ ...cur, files: [...files, ...added] })
      setMsg(added.length ? `${added.length} ${added.length === 1 ? 'Datei' : 'Dateien'} gespeichert.` : 'Bitte Fotos auswählen.')
    } catch {
      setMsg('Speichern nicht möglich – ist der Speicher des Geräts voll?')
    } finally {
      setBusy(false)
    }
  }

  async function remove(f: FileMeta) {
    const cur = currentPhase(ph.id) ?? ph
    noten.savePhase({ ...cur, files: cur.files.filter((x) => x.id !== f.id) })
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
          <button type="button" className="sch-stat-btn" onClick={() => zeitRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
            <span className="sch-stat-num">{String(Math.round(hours * 10) / 10).replace('.', ',')}</span>
            <span className="sch-num-label">Stunden</span>
          </button>
          <div>
            <span className="sch-stat-num">{inPhase.filter((e) => e.absent).length}</span>
            <span className="sch-num-label">Fehltage</span>
          </div>
          <button type="button" className="sch-stat-btn" onClick={() => setOpen({ kind: 'phasegrade', phase: ph })}>
            <span className="sch-stat-num" style={{ color: tone(ph.grade, sys) }}>
              {ph.grade == null ? '–' : label(ph.grade, sys, st.settings.tendency)}
            </span>
            <span className="sch-num-label">{ph.grade == null ? 'Note eintragen' : 'Note'}</span>
          </button>
        </div>
      </section>

      <Bericht ph={ph} busy={busy} onAdd={add} onRemove={remove} />

      <section className="sch-section" ref={zeitRef}>
        <Arbeitszeiten p={p} ph={ph} onEdit={(e) => setOpen({ kind: 'entry', entry: e })} onSetDates={() => setOpen({ kind: 'phase', phase: ph })} />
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
          <p className="sch-empty">Fotos vom Arbeitsplatz, von Projekten oder Angeboten.</p>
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
          onBlur={() => {
            const cur = currentPhase(ph.id) ?? ph
            if (note !== cur.note) noten.savePhase({ ...cur, note })
          }}
        />
      </section>

      {(busy || msg) && (
        <p className="sch-toast" role="status">
          {busy ? 'Wird gespeichert …' : msg}
        </p>
      )}
      {viewer && <Viewer f={viewer} onClose={() => setViewer(null)} onDelete={() => remove(viewer)} />}
      <Sheets open={open} setOpen={setOpen} />
    </div>
  )
}

/* ---------- Praktikumsbericht als Fotos: Deckblatt + Seiten ---------- */

function Page({ f, n, onOpen }: { f: FileMeta; n: string; onOpen: () => void }) {
  const url = useBlobUrl(f.id)
  return (
    <button type="button" className="rp-page" onClick={onOpen} aria-label={n}>
      <span className="rp-paper">{url ? <img src={url} alt="" loading="lazy" /> : <span className="rp-loading" />}</span>
      <span className="rp-num">{n}</span>
    </button>
  )
}

function Bericht({ ph, busy, onAdd, onRemove }: { ph: PraktikumPhase; busy: boolean; onAdd: (l: FileList | null, k: FileMeta['kind']) => Promise<void>; onRemove: (f: FileMeta) => Promise<void> }) {
  const coverIn = useRef<HTMLInputElement>(null)
  const pagesIn = useRef<HTMLInputElement>(null)
  const [reader, setReader] = useState<number | null>(null)
  const cover = ph.files.find((f) => f.kind === 'deckblatt')
  const pages = ph.files.filter((f) => f.kind === 'seite')
  const all = [...(cover ? [cover] : []), ...pages]
  const coverUrl = useBlobUrl(cover?.id)
  const empty = !cover && pages.length === 0

  /** Seite innerhalb der Liste verschieben */
  const move = (f: FileMeta, dir: -1 | 1) => {
    const cur = currentPhase(ph.id) ?? ph
    const seiten = cur.files.filter((x) => x.kind === 'seite')
    const i = seiten.findIndex((x) => x.id === f.id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= seiten.length) return
    ;[seiten[i], seiten[j]] = [seiten[j], seiten[i]]
    let k = 0
    noten.savePhase({ ...cur, files: cur.files.map((x) => (x.kind === 'seite' ? seiten[k++] : x)) })
  }

  return (
    <section className="sch-section">
      <div className="sch-section-head">
        <h2>Praktikumsbericht</h2>
        {!empty && (
          <button type="button" className="nf-link" onClick={() => setReader(0)}>
            Durchblättern <Icon name="next" size={14} />
          </button>
        )}
      </div>
      <input ref={coverIn} type="file" hidden accept="image/*" onChange={(e) => (void onAdd(e.target.files, 'deckblatt'), (e.target.value = ''))} />
      <input ref={pagesIn} type="file" hidden accept="image/*" multiple onChange={(e) => (void onAdd(e.target.files, 'seite'), (e.target.value = ''))} />

      <div className={`rp ${empty ? 'empty' : ''}`}>
        <div className="rp-cover-col">
          {cover && coverUrl ? (
            <button type="button" className="rp-cover" onClick={() => setReader(0)} aria-label="Deckblatt ansehen">
              <img src={coverUrl} alt="Deckblatt" />
            </button>
          ) : (
            <button type="button" className="rp-slot cover" disabled={busy} onClick={() => coverIn.current?.click()}>
              <Icon name="upload" size={22} />
              <strong>Deckblatt</strong>
              <span>Foto aufnehmen oder auswählen</span>
            </button>
          )}
          <span className="rp-caption">
            Deckblatt
            {cover && (
              <button type="button" className="nf-link" disabled={busy} onClick={() => coverIn.current?.click()}>
                ändern
              </button>
            )}
          </span>
        </div>

        <div className="rp-pages-col">
          {pages.length === 0 ? (
            <button type="button" className="rp-slot pages" disabled={busy} onClick={() => pagesIn.current?.click()}>
              <span className="rp-stack" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <strong>Bericht-Seiten</strong>
              <span>Alle Seiten auf einmal auswählen – sie werden in dieser Reihenfolge angezeigt</span>
            </button>
          ) : (
            <>
              <div className="rp-pages">
                {pages.map((f, i) => (
                  <Page key={f.id} f={f} n={`Seite ${i + 1}`} onOpen={() => setReader(i + (cover ? 1 : 0))} />
                ))}
                <button type="button" className="rp-page add" disabled={busy} onClick={() => pagesIn.current?.click()} aria-label="Seiten hinzufügen">
                  <span className="rp-paper">
                    <Icon name="plus" size={22} />
                  </span>
                  <span className="rp-num">Seiten hinzufügen</span>
                </button>
              </div>
              <span className="rp-caption">
                {pages.length} {pages.length === 1 ? 'Seite' : 'Seiten'}
              </span>
            </>
          )}
        </div>
      </div>

      {reader != null && all.length > 0 && (
        <Reader
          items={all}
          hasCover={Boolean(cover)}
          start={Math.min(reader, all.length - 1)}
          onClose={() => setReader(null)}
          onMove={move}
          onDelete={async (f) => {
            await onRemove(f)
            if (all.length <= 1) setReader(null)
          }}
        />
      )}
    </section>
  )
}

function ReaderImg({ f }: { f: FileMeta }) {
  const url = useBlobUrl(f.id)
  return url ? <img src={url} alt={f.name} draggable={false} /> : <span className="rp-loading" />
}

function ReaderThumb({ f, on, onClick }: { f: FileMeta; on: boolean; onClick: () => void }) {
  const url = useBlobUrl(f.id)
  return (
    <button type="button" className={`rd-thumb ${on ? 'on' : ''}`} onClick={onClick}>
      {url && <img src={url} alt="" />}
    </button>
  )
}

function Reader({
  items,
  hasCover,
  start,
  onClose,
  onMove,
  onDelete,
}: {
  items: FileMeta[]
  hasCover: boolean
  start: number
  onClose: () => void
  onMove: (f: FileMeta, d: -1 | 1) => void
  onDelete: (f: FileMeta) => Promise<void>
}) {
  const [i, setI] = useState(start)
  const [sure, setSure] = useState(false)
  const [dx, setDx] = useState(0)
  const touch = useRef<number | null>(null)
  const moved = useRef(0)
  const idx = Math.min(i, items.length - 1)
  const f = items[idx]
  const isCover = hasCover && idx === 0
  const pageNo = hasCover ? idx : idx + 1
  const pageCount = items.length - (hasCover ? 1 : 0)
  const url = useBlobUrl(f?.id)

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setI((x) => Math.min(items.length - 1, x + 1))
      if (e.key === 'ArrowLeft') setI((x) => Math.max(0, x - 1))
    }
    window.addEventListener('keydown', k)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', k)
      document.body.style.overflow = prev
    }
  }, [items.length, onClose])

  useEffect(() => setSure(false), [idx])

  if (!f) return null
  const go = (d: number) => setI((x) => Math.max(0, Math.min(items.length - 1, x + d)))

  return (
    <div className="rd" role="dialog" aria-modal="true" aria-label="Praktikumsbericht">
      <header className="rd-top">
        <button type="button" className="sch-icon" aria-label="Schließen" onClick={onClose}>
          <Icon name="x" size={18} />
        </button>
        <span className="rd-title">{isCover ? 'Deckblatt' : `Seite ${pageNo} von ${pageCount}`}</span>
        {url ? (
          <a className="sch-icon" href={url} download={f.name} aria-label="Seite speichern">
            <Icon name="download" size={18} />
          </a>
        ) : (
          <span />
        )}
      </header>

      <div
        className="rd-stage"
        onTouchStart={(e) => {
          touch.current = e.touches[0].clientX
          moved.current = 0
        }}
        onTouchMove={(e) => {
          if (touch.current == null) return
          moved.current = e.touches[0].clientX - touch.current
          setDx(moved.current)
        }}
        onTouchEnd={() => {
          if (moved.current < -50) go(1)
          if (moved.current > 50) go(-1)
          moved.current = 0
          setDx(0)
          touch.current = null
        }}
      >
        <button type="button" className="rd-nav prev" aria-label="Vorherige Seite" disabled={idx === 0} onClick={() => go(-1)}>
          <Icon name="back" size={22} />
        </button>
        <div key={f.id} className="rd-paper" style={{ transform: dx ? `translateX(${dx}px)` : undefined }}>
          <ReaderImg f={f} />
        </div>
        <button type="button" className="rd-nav next" aria-label="Nächste Seite" disabled={idx === items.length - 1} onClick={() => go(1)}>
          <Icon name="next" size={22} />
        </button>
      </div>

      <div className="rd-thumbs">
        {items.map((x, k) => (
          <ReaderThumb key={x.id} f={x} on={k === idx} onClick={() => setI(k)} />
        ))}
      </div>

      <footer className="rd-actions">
        {!isCover && (
          <>
            <button type="button" className="btn btn-ghost" disabled={pageNo <= 1} onClick={() => (onMove(f, -1), setI(idx - 1))}>
              <Icon name="back" size={16} /> nach vorne
            </button>
            <button type="button" className="btn btn-ghost" disabled={pageNo >= pageCount} onClick={() => (onMove(f, 1), setI(idx + 1))}>
              nach hinten <Icon name="next" size={16} />
            </button>
          </>
        )}
        <button
          type="button"
          className="btn btn-ghost nf-danger"
          onClick={async () => {
            if (!sure) return setSure(true)
            await onDelete(f)
            setI((x) => Math.max(0, Math.min(x, items.length - 2)))
          }}
        >
          <Icon name="trash" size={16} /> {sure ? 'Sicher?' : isCover ? 'Deckblatt löschen' : 'Seite löschen'}
        </button>
      </footer>
    </div>
  )
}

/* ---------- Arbeitszeiten ---------- */

function isoWeek(d: string): number {
  const dt = parseDate(d)
  const t = new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()))
  const day = t.getUTCDay() || 7
  t.setUTCDate(t.getUTCDate() + 4 - day)
  const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1))
  return Math.ceil(((t.getTime() - y.getTime()) / 86400000 + 1) / 7)
}

const hText = (h: number) => String(Math.round(h * 10) / 10).replace('.', ',')

function Arbeitszeiten({ p, ph, onEdit, onSetDates }: { p: Praktikum; ph: PraktikumPhase; onEdit: (e: PraktikumEntry) => void; onSetDates: () => void }) {
  const today = todayStr()
  const days = blockDays(ph)
  const daily = p.dailyHours || 8
  const byDate = new Map(p.entries.map((e) => [e.date, e]))
  const inPhase = p.entries.filter((e) => phaseOfDate(p, e.date)?.id === ph.id)
  const extra = inPhase.filter((e) => !days.includes(e.date)).sort((a, b) => a.date.localeCompare(b.date))
  const open = days.filter((d) => d <= today && !byDate.has(d))
  const total = inPhase.reduce((s, e) => s + (e.absent ? 0 : e.hours), 0)
  const absent = inPhase.filter((e) => e.absent).length

  const weeks: { kw: number; days: string[] }[] = []
  for (const d of days) {
    const kw = isoWeek(d)
    const last = weeks[weeks.length - 1]
    if (last && last.kw === kw) last.days.push(d)
    else weeks.push({ kw, days: [d] })
  }

  const setHours = (date: string, h: number) => {
    const e = byDate.get(date)
    const hours = Math.max(0.5, Math.min(24, Math.round(h * 2) / 2))
    noten.saveEntry(e ? { ...e, hours, absent: false } : { id: uid('pe'), date, hours, absent: false, text: '' })
  }

  return (
    <>
      <div className="sch-section-head">
        <h2>Arbeitszeiten</h2>
        <button type="button" className="nf-link" onClick={() => onEdit({ id: uid('pe'), date: ph.start && ph.end && (today < ph.start || today > ph.end) ? ph.start : today, hours: daily, absent: false, text: '' })}>
          <Icon name="plus" size={14} /> Tag
        </button>
      </div>

      <div className="az-bar">
        <div className="az-total">
          <b>{hText(total)}</b>
          <span>
            Stunden{absent ? ` · ${absent} ${absent === 1 ? 'Fehltag' : 'Fehltage'}` : ''}
          </span>
        </div>
        <div className="az-daily">
          <span>Pro Tag</span>
          <div className="sch-stepper">
            <button type="button" aria-label="Weniger Stunden pro Tag" onClick={() => noten.setPraktikum({ dailyHours: Math.max(1, daily - 0.5) })}>
              −
            </button>
            <b>{hText(daily)} h</b>
            <button type="button" aria-label="Mehr Stunden pro Tag" onClick={() => noten.setPraktikum({ dailyHours: Math.min(14, daily + 0.5) })}>
              +
            </button>
          </div>
        </div>
      </div>

      {open.length > 0 && (
        <button type="button" className="sch-missing" onClick={() => noten.saveEntries(open.map((date) => ({ id: uid('pe'), date, hours: daily, absent: false, text: '' })))}>
          <span>
            {open.length} {open.length === 1 ? 'vergangener Tag' : 'vergangene Tage'} ohne Stunden
          </span>
          <span>
            Alle mit {hText(daily)} h ausfüllen <Icon name="next" size={14} />
          </span>
        </button>
      )}

      {days.length === 0 ? (
        <button type="button" className="sch-missing" onClick={onSetDates}>
          <span>Trag den Zeitraum der Phase ein – dann erscheint hier jeder Praktikumstag zum Abhaken.</span>
          <span>
            Zeitraum eintragen <Icon name="next" size={14} />
          </span>
        </button>
      ) : (
        <div className="az-weeks">
          {weeks.map((w) => {
            const wh = w.days.reduce((s, d) => s + (byDate.get(d)?.absent ? 0 : (byDate.get(d)?.hours ?? 0)), 0)
            return (
              <div key={w.kw + w.days[0]} className="az-week">
                <div className="az-week-head">
                  <span>KW {w.kw}</span>
                  <span>{hText(wh)} h</span>
                </div>
                {w.days.map((d) => {
                  const e = byDate.get(d)
                  const future = d > today
                  return (
                    <div key={d} className={`az-day ${future ? 'future' : ''} ${d === today ? 'today' : ''} ${e?.absent ? 'absent' : ''}`}>
                      <button type="button" className="az-day-main" onClick={() => onEdit(e ?? { id: uid('pe'), date: d, hours: daily, absent: false, text: '' })}>
                        <span className="az-date">
                          <b>{dateText(d, { weekday: 'short' }).replace('.', '')}</b>
                          <span>{dateText(d, { day: '2-digit', month: '2-digit' })}</span>
                        </span>
                        <span className="az-text">{e ? (e.absent ? `Gefehlt${e.text ? ` · ${e.text}` : ''}` : e.text || 'Tätigkeit eintragen') : future ? '' : 'Tätigkeit eintragen'}</span>
                      </button>
                      {e?.absent ? (
                        <span className="az-absent">Fehltag</span>
                      ) : e ? (
                        <div className="sch-stepper az-step">
                          <button type="button" aria-label="Eine halbe Stunde weniger" onClick={() => setHours(d, e.hours - 0.5)}>
                            −
                          </button>
                          <b>{hText(e.hours)}</b>
                          <button type="button" aria-label="Eine halbe Stunde mehr" onClick={() => setHours(d, e.hours + 0.5)}>
                            +
                          </button>
                        </div>
                      ) : (
                        <button type="button" className="az-add" onClick={() => setHours(d, daily)}>
                          + {hText(daily)} h
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      )}

      {extra.length > 0 && (
        <div className="sch-list">
          {extra.map((e) => (
            <button key={e.id} type="button" className="sch-entry" onClick={() => onEdit(e)}>
              <span className="sch-entry-date">
                <b>{dateText(e.date, { day: '2-digit' })}</b>
                <span>{dateText(e.date, { weekday: 'short' })}</span>
              </span>
              <span className="sch-entry-text">
                <strong>{e.absent ? 'Gefehlt' : `${hText(e.hours)} Stunden`}</strong>
                <span>{e.text || 'zusätzlicher Tag'}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </>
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
