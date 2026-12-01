import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Icon } from '../../components/Icon'
import type { FileMeta, LibCat, LibItem } from '../../lib/noten'
import { LIB_DEFAULT_CAT, SUBJECT_COLORS, TT_COLORS, gcFiles, label, noten, parseDate, phaseName, useNoten } from '../../lib/noten'
import { Galaxy } from '../../lib/galaxy'
import type { GItem, GStar } from '../../lib/galaxy'
import { nhref } from '../../lib/router'
import { toast } from '../../lib/toast'
import { sizeText } from '../../lib/files'
import { markSystemDialog } from '../../lib/sysdialog'
import { uid } from '../../lib/util'
import { DeleteButton, Empty, Field, Seg, Sheet } from './Sheets'
import { PhotoView, openStored, storeAny, useBlobUrl } from './photos'

/* ================= Daten: Sterne und Einträge ================= */

type Source = 'lib' | 'note' | 'praktikum'
interface VItem {
  id: string
  star: string
  kind: LibItem['kind']
  title: string
  text: string
  file: FileMeta | null
  date: string
  added: number
  source: Source
  lib?: LibItem
  /** Link zur Herkunft (Fach, Praktikumsphase) */
  from?: { label: string; href: string }
}
interface VStar extends GStar {
  kind: 'subject' | 'cat' | 'praktikum'
  cat?: LibCat
}

const PRAKTIKUM = 'p:praktikum'
const subKey = (name: string) => `s:${name.trim()}`
const dayOf = (s: string) => {
  const t = Date.parse(s)
  return Number.isFinite(t) ? t : 0
}

function useGalaxyData() {
  const st = useNoten()
  return useMemo(() => {
    const period = st.periods.find((p) => p.id === st.activePeriod)!
    const subs = st.subjects.filter((s) => s.periodId === st.activePeriod)
    const items: VItem[] = []
    for (const it of st.library.items) items.push({ id: it.id, star: it.star, kind: it.kind, title: it.title, text: it.text, file: it.file, date: it.date, added: it.added, source: 'lib', lib: it })
    // Fotos an Noten
    for (const g of st.grades) {
      const sub = st.subjects.find((s) => s.id === g.subjectId)
      if (!sub || !g.files?.length) continue
      for (const f of g.files)
        items.push({ id: `g:${g.id}:${f.id}`, star: subKey(sub.name), kind: 'foto', title: [g.kind, g.title].filter(Boolean).join(' · ') || 'Note', text: `Note ${label(g.value, period.system, st.settings.tendency)}`, file: f, date: g.date, added: dayOf(f.added), source: 'note', from: { label: `Note in ${sub.name}`, href: nhref('fach', sub.id) } })
    }
    // Praktikumsbericht, Fotos und Dateien
    for (const pr of st.praktika)
      for (const ph of pr.phases)
        for (const f of ph.files)
          items.push({ id: `p:${ph.id}:${f.id}`, star: PRAKTIKUM, kind: f.kind === 'datei' || f.kind === 'bericht' ? 'datei' : 'foto', title: f.kind === 'deckblatt' ? `Deckblatt · ${phaseName(ph)}` : f.kind === 'seite' ? `Bericht · ${phaseName(ph)}` : f.name, text: '', file: f, date: '', added: dayOf(f.added), source: 'praktikum', from: { label: `Praktikum · ${phaseName(ph)}`, href: nhref('praktikum', ph.id) } })

    const count = (k: string) => items.filter((i) => i.star === k).length
    const stars: VStar[] = []
    const seen = new Set<string>()
    for (const s of subs) {
      const key = subKey(s.name)
      if (seen.has(key)) continue
      seen.add(key)
      stars.push({ key, name: s.name, color: SUBJECT_COLORS[s.color], count: count(key), kind: 'subject' })
    }
    // Fächer früherer Halbjahre, in denen noch etwas liegt
    for (const it of items)
      if (it.star.startsWith('s:') && !seen.has(it.star)) {
        seen.add(it.star)
        stars.push({ key: it.star, name: it.star.slice(2), color: '#94a3b8', count: count(it.star), kind: 'subject', dim: true })
      }
    for (const c of st.library.cats) stars.push({ key: `c:${c.id}`, name: c.name, color: c.color, count: count(`c:${c.id}`), kind: 'cat', cat: c })
    if (count(PRAKTIKUM)) stars.push({ key: PRAKTIKUM, name: 'Praktikum', color: '#c4b5fd', count: count(PRAKTIKUM), kind: 'praktikum' })
    items.sort((a, b) => b.added - a.added)
    return { stars, items }
  }, [st])
}

/* ================= Zeichenfläche ================= */

type Inset = { top: number; right: number; bottom: number }

function GalaxyCanvas({ stars, items, interactive, focus, paused, inset, onStar, onItem }: { stars: GStar[]; items: GItem[]; interactive: boolean; focus?: string | null; paused?: boolean; inset?: Inset; onStar?: (k: string | null) => void; onItem?: (id: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const g = useRef<Galaxy | null>(null)
  const cbs = useRef({ onStar, onItem })
  useEffect(() => {
    cbs.current = { onStar, onItem }
  })
  useEffect(() => {
    const gal = new Galaxy(ref.current!, interactive)
    gal.onStar = (k) => cbs.current.onStar?.(k)
    gal.onItem = (id) => cbs.current.onItem?.(id)
    g.current = gal
    return () => gal.destroy()
  }, [interactive])
  useEffect(() => {
    g.current?.setData(stars, items)
  }, [stars, items])
  useEffect(() => {
    g.current?.focus(focus ?? null)
  }, [focus])
  useEffect(() => {
    g.current?.setPaused(!!paused)
  }, [paused])
  useEffect(() => {
    if (inset) g.current?.setInset(inset)
  }, [inset])
  return <div ref={ref} className="gx-host" />
}

/* ================= Seite ================= */

type Open = { kind: 'add'; star?: string } | { kind: 'item'; item: VItem } | { kind: 'cat'; cat: LibCat } | null

export function Bibliothek() {
  const { stars, items } = useGalaxyData()
  const [full, setFull] = useState(false)
  const [filter, setFilter] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<Open>(null)
  const gItems = useMemo<GItem[]>(() => items.map((i) => ({ id: i.id, star: i.star, kind: i.kind, fileId: i.file?.id })), [items])
  const shown = items.filter((i) => (!filter || i.star === filter) && (!q.trim() || `${i.title} ${i.text}`.toLowerCase().includes(q.trim().toLowerCase())))
  const active = stars.find((s) => s.key === filter)

  return (
    <div className="page sch-page gx-page">
      <header className="gx-head">
        <p className="sch-eyebrow">Bibliothek</p>
        <h1 className="gx-title">
          Parlix <span>Galaxy</span>
        </h1>
        <p className="gx-sub">Alles Wichtige für die Schule – verbunden wie ein zweites Gehirn.</p>
      </header>

      <button type="button" className="gx-widget" onClick={() => setFull(true)} aria-label="Galaxy öffnen">
        <GalaxyCanvas stars={stars} items={gItems} interactive={false} paused={full} />
        <span className="gx-widget-info">
          <b>{items.length}</b> {items.length === 1 ? 'Eintrag' : 'Einträge'} · <b>{stars.length}</b> Sterne
        </span>
        <span className="gx-widget-open">
          <Icon name="sparkle" size={14} /> Erkunden
        </span>
      </button>

      <div className="gx-tools">
        <button type="button" className="btn btn-primary" onClick={() => setOpen({ kind: 'add', star: filter ?? undefined })}>
          <Icon name="plus" size={18} /> Hinzufügen
        </button>
        <label className="gx-search">
          <Icon name="search" size={16} />
          <input value={q} placeholder="Suchen …" onChange={(e) => setQ(e.target.value)} aria-label="In der Bibliothek suchen" />
        </label>
      </div>

      <div className="gx-stars" role="tablist" aria-label="Sterne">
        <button type="button" className={`gx-chip ${!filter ? 'on' : ''}`} onClick={() => setFilter(null)}>
          Alle <small>{items.length}</small>
        </button>
        {stars.map((s) => (
          <button key={s.key} type="button" className={`gx-chip ${filter === s.key ? 'on' : ''} ${s.dim ? 'dim' : ''}`} style={{ ['--sc' as string]: s.color } as CSSProperties} onClick={() => setFilter(filter === s.key ? null : s.key)}>
            <i />
            {s.name}
            {s.count > 0 && <small>{s.count}</small>}
          </button>
        ))}
        <button type="button" className="gx-chip add" onClick={() => setOpen({ kind: 'cat', cat: { id: uid('c'), name: '', color: TT_COLORS[(stars.length + 3) % TT_COLORS.length] } })}>
          <Icon name="plus" size={14} /> Bereich
        </button>
      </div>

      {active?.cat && active.cat.id !== LIB_DEFAULT_CAT.id && (
        <button type="button" className="nf-link gx-editcat" onClick={() => setOpen({ kind: 'cat', cat: active.cat! })}>
          <Icon name="edit" size={14} /> Bereich „{active.name}“ bearbeiten
        </button>
      )}

      {shown.length === 0 ? (
        q ? (
          <Empty compact icon="search" title="Nichts gefunden" text={`Kein Eintrag passt zu „${q}“.`} />
        ) : (
          <Empty icon="sparkle" title={active ? `${active.name} ist noch leer` : 'Deine Galaxy ist noch leer'} text="Fotos, Dateien und Notizen hinzufügen – jeder Eintrag wird zu einem kleinen Stern bei seinem Fach." action={{ label: 'Ersten Eintrag hinzufügen', onClick: () => setOpen({ kind: 'add', star: filter ?? undefined }) }} />
        )
      ) : (
        <div className="gx-grid">
          {shown.map((i) => (
            <Tile key={i.id} item={i} star={stars.find((s) => s.key === i.star)} onOpen={() => setOpen({ kind: 'item', item: i })} />
          ))}
        </div>
      )}

      {full && <GalaxyFull stars={stars} items={items} gItems={gItems} onClose={() => setFull(false)} onAdd={(star) => setOpen({ kind: 'add', star })} onOpen={(item) => setOpen({ kind: 'item', item })} />}
      {open?.kind === 'add' && <AddSheet stars={stars} initialStar={open.star} onClose={() => setOpen(null)} />}
      {open?.kind === 'item' && <ItemSheet item={open.item} stars={stars} onClose={() => setOpen(null)} />}
      {open?.kind === 'cat' && <CatSheet cat={open.cat} onClose={() => setOpen(null)} />}
    </div>
  )
}

function Tile({ item, star, onOpen }: { item: VItem; star?: VStar; onOpen: () => void }) {
  const url = useBlobUrl(item.kind === 'foto' ? item.file?.id : undefined)
  return (
    <button type="button" className={`gx-tile ${item.kind}`} style={{ ['--sc' as string]: star?.color ?? '#d8c4a0' } as CSSProperties} onClick={onOpen}>
      <span className="gx-tile-media">
        {item.kind === 'foto' ? url ? <img src={url} alt="" loading="lazy" /> : <span /> : <Icon name={item.kind === 'notiz' ? 'edit' : 'cards'} size={22} />}
      </span>
      <span className="gx-tile-text">
        <strong>{item.title || (item.kind === 'notiz' ? 'Notiz' : item.file?.name)}</strong>
        <span>
          <i />
          {star?.name ?? 'Allgemein'}
          {item.date ? ` · ${parseDate(item.date).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })}` : ''}
        </span>
      </span>
    </button>
  )
}

/* ================= Vollbild ================= */

function GalaxyFull({ stars, items, gItems, onClose, onAdd, onOpen }: { stars: VStar[]; items: VItem[]; gItems: GItem[]; onClose: () => void; onAdd: (star?: string) => void; onOpen: (i: VItem) => void }) {
  const [focus, setFocus] = useState<string | null>(null)
  const [out, setOut] = useState(false)
  const [inset, setInset] = useState<Inset>({ top: 64, right: 0, bottom: 0 })
  const panelRef = useRef<HTMLElement>(null)
  // freie Fläche neben/über dem Panel messen, damit der Stern dort mittig sitzt
  useEffect(() => {
    const el = panelRef.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      const W = window.innerWidth
      const H = window.innerHeight
      const side = r.width < W * 0.6
      setInset({ top: 64, right: side ? Math.round(W - r.left) : 0, bottom: side ? 0 : Math.round(H - r.top) })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [focus])
  const close = () => {
    setOut(true)
    window.setTimeout(onClose, 260)
  }
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && (focus ? setFocus(null) : close())
    window.addEventListener('keydown', k)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', k)
      document.body.style.overflow = prev
    }
  })
  const star = stars.find((s) => s.key === focus)
  const list = items.filter((i) => i.star === focus)
  return (
    <div className={`gx-full ${out ? 'out' : ''}`} role="dialog" aria-modal="true" aria-label="Parlix Galaxy">
      <GalaxyCanvas
        stars={stars}
        items={gItems}
        interactive
        focus={focus}
        inset={inset}
        onStar={setFocus}
        onItem={(id) => {
          const it = items.find((i) => i.id === id)
          if (it) {
            setFocus(it.star)
            onOpen(it)
          }
        }}
      />
      <header className="gx-full-top">
        <span className="gx-full-title">
          Parlix <b>Galaxy</b>
        </span>
        <div className="gx-full-actions">
          {/* Im Fach: Kreuz führt zurück zur ganzen Galaxy – erst dort schließt es */}
          <button type="button" className="gx-round" aria-label={focus ? 'Zurück zur Galaxy' : 'Schließen'} onClick={() => (focus ? setFocus(null) : close())}>
            <Icon name="x" size={18} />
          </button>
        </div>
      </header>
      {!focus && <p className="gx-hint">Stern antippen · ziehen zum Bewegen · zwei Finger zum Zoomen</p>}
      {star && (
        <section ref={panelRef} className="gx-panel" style={{ ['--sc' as string]: star.color } as CSSProperties}>
          <div className="gx-panel-head">
            <span className="gx-panel-dot" />
            <div>
              <strong>{star.name}</strong>
              <span>
                {list.length} {list.length === 1 ? 'Eintrag' : 'Einträge'}
              </span>
            </div>
            {star.kind !== 'praktikum' && (
              <button type="button" className="btn btn-primary gx-panel-add" onClick={() => onAdd(star.key)}>
                <Icon name="plus" size={16} /> Hinzufügen
              </button>
            )}
          </div>
          {list.length ? (
            <div className="gx-panel-list">
              {list.map((i) => (
                <Tile key={i.id} item={i} star={star} onOpen={() => onOpen(i)} />
              ))}
            </div>
          ) : (
            <p className="gx-panel-empty">Noch nichts hier – tippe auf „Hinzufügen“.</p>
          )}
        </section>
      )}
    </div>
  )
}

/* ================= Formulare ================= */

function StarPicker({ stars, value, onChange }: { stars: VStar[]; value: string; onChange: (k: string) => void }) {
  return (
    <div className="nf-chips">
      {stars
        .filter((s) => s.kind !== 'praktikum')
        .map((s) => (
          <button key={s.key} type="button" className={`nf-subchip ${value === s.key ? 'on' : ''}`} style={{ ['--sc' as string]: s.color } as CSSProperties} onClick={() => onChange(s.key)}>
            <i />
            {s.name}
          </button>
        ))}
    </div>
  )
}

function AddSheet({ stars, initialStar, onClose }: { stars: VStar[]; initialStar?: string; onClose: () => void }) {
  const [kind, setKind] = useState<LibItem['kind']>('foto')
  const [files, setFiles] = useState<File[]>([])
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [date, setDate] = useState('')
  const [star, setStar] = useState(initialStar && initialStar !== PRAKTIKUM ? initialStar : `c:${LIB_DEFAULT_CAT.id}`)
  const [newCat, setNewCat] = useState<LibCat | null>(null)
  const [busy, setBusy] = useState(false)
  const inp = useRef<HTMLInputElement>(null)
  const ready = kind === 'notiz' ? Boolean(title.trim() || text.trim()) : files.length > 0
  const target = newCat ? `c:${newCat.id}` : star

  const save = async () => {
    setBusy(true)
    try {
      if (newCat) noten.libSaveCat({ ...newCat, name: newCat.name.trim() || 'Neuer Bereich' })
      const now = Date.now()
      let out: LibItem[]
      if (kind === 'notiz') out = [{ id: uid('l'), kind, title: title.trim() || 'Notiz', text: text.trim(), file: null, star: target, date, added: now }]
      else {
        const metas = await storeAny(files)
        out = metas.map((f, i) => ({ id: uid('l'), kind: f.kind === 'foto' ? 'foto' : 'datei', title: files.length === 1 && title.trim() ? title.trim() : f.name.replace(/\.[a-z0-9]+$/i, ''), text: text.trim(), file: f, star: target, date, added: now + i }))
      }
      const snap = noten.snapshot()
      noten.libAdd(out)
      const where = newCat?.name.trim() || stars.find((s) => s.key === target)?.name || 'Galaxy'
      toast(out.length === 1 ? 'In der Galaxy gespeichert' : `${out.length} Einträge gespeichert`, { icon: 'sparkle', sub: `Stern: ${where}`, undo: () => noten.restore(snap) })
      window.setTimeout(() => void gcFiles(), 9000)
      onClose()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet
      title="Zur Galaxy hinzufügen"
      onClose={onClose}
      footer={
        <button type="button" className="btn btn-primary grow" disabled={!ready || busy} onClick={() => void save()}>
          {busy ? 'Speichert …' : 'Speichern'}
        </button>
      }
    >
      <Seg<LibItem['kind']>
        value={kind}
        onChange={(k) => {
          setKind(k)
          setFiles([])
        }}
        items={[
          { value: 'foto', label: 'Foto' },
          { value: 'datei', label: 'Datei' },
          { value: 'notiz', label: 'Notiz' },
        ]}
      />
      {kind !== 'notiz' && (
        <>
          <input
            ref={inp}
            type="file"
            hidden
            multiple
            accept={kind === 'foto' ? 'image/*' : undefined}
            onChange={(e) => {
              setFiles([...files, ...Array.from(e.target.files ?? [])])
              e.target.value = ''
            }}
          />
          <button
            type="button"
            className="gx-pick"
            onClick={() => {
              markSystemDialog()
              inp.current?.click()
            }}
          >
            <Icon name={kind === 'foto' ? 'image' : 'upload'} size={22} />
            <strong>{files.length ? `${files.length} ausgewählt – weitere hinzufügen` : kind === 'foto' ? 'Fotos auswählen' : 'Dateien auswählen'}</strong>
            <span>{kind === 'foto' ? 'Werden verkleinert gespeichert – spart Platz.' : 'PDF, Word, Bilder …'}</span>
          </button>
          {files.length > 0 && (
            <ul className="gx-picked">
              {files.map((f, i) => (
                <li key={i}>
                  <span>{f.name}</span>
                  <small>{sizeText(f.size)}</small>
                  <button type="button" aria-label={`${f.name} entfernen`} onClick={() => setFiles(files.filter((_, j) => j !== i))}>
                    <Icon name="x" size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {(kind === 'notiz' || files.length <= 1) && (
        <Field label="Titel">
          <input className="nf-input" value={title} placeholder={kind === 'notiz' ? 'z. B. Elternabend' : 'optional'} onChange={(e) => setTitle(e.target.value)} />
        </Field>
      )}
      {kind === 'notiz' && (
        <Field label="Notiz">
          <textarea className="nf-input" rows={4} value={text} placeholder="Was willst du dir merken?" onChange={(e) => setText(e.target.value)} />
        </Field>
      )}
      <Field label="Wohin?">
        {newCat ? (
          <div className="gx-newcat">
            <input className="nf-input" autoFocus value={newCat.name} placeholder="Name des Bereichs, z. B. Elternbriefe" onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} />
            <div className="nf-swatches">
              {TT_COLORS.slice(0, 16).map((c) => (
                <button key={c} type="button" aria-label="Farbe" className={`nf-swatch ${newCat.color === c ? 'on' : ''}`} style={{ background: c }} onClick={() => setNewCat({ ...newCat, color: c })} />
              ))}
            </div>
            <button type="button" className="nf-link" onClick={() => setNewCat(null)}>
              Doch einen vorhandenen Stern wählen
            </button>
          </div>
        ) : (
          <>
            <StarPicker stars={stars} value={star} onChange={setStar} />
            <button type="button" className="nf-link" onClick={() => setNewCat({ id: uid('c'), name: '', color: TT_COLORS[(stars.length + 5) % TT_COLORS.length] })}>
              <Icon name="plus" size={14} /> Neuer Bereich (z. B. Elternbriefe)
            </button>
          </>
        )}
      </Field>
      <Field label="Datum" hint="Optional – z. B. für Termine oder Elternbriefe.">
        <input className="nf-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
    </Sheet>
  )
}

function ItemSheet({ item, stars, onClose }: { item: VItem; stars: VStar[]; onClose: () => void }) {
  const lib = item.lib
  const [d, setD] = useState<LibItem | null>(lib ?? null)
  const [view, setView] = useState(false)
  const url = useBlobUrl(item.kind === 'foto' ? item.file?.id : undefined)
  const star = stars.find((s) => s.key === (d?.star ?? item.star))
  const changed = lib && d && JSON.stringify(lib) !== JSON.stringify(d)
  return (
    <Sheet
      title={item.title || (item.kind === 'notiz' ? 'Notiz' : 'Eintrag')}
      onClose={onClose}
      footer={
        lib ? (
          <>
            <DeleteButton
              done="Aus der Galaxy entfernt"
              onDelete={() => {
                noten.libRemove(lib.id)
                onClose()
              }}
            />
            <button
              type="button"
              className="btn btn-primary grow"
              disabled={!changed}
              onClick={() => {
                if (d) noten.libSave({ ...d, title: d.title.trim() })
                toast('Gespeichert', { icon: 'check' })
                onClose()
              }}
            >
              Speichern
            </button>
          </>
        ) : item.from ? (
          <a className="btn btn-primary grow" href={item.from.href} onClick={onClose}>
            Öffnen: {item.from.label}
          </a>
        ) : undefined
      }
    >
      {item.kind === 'foto' && url && (
        <button type="button" className="gx-preview" onClick={() => setView(true)} aria-label="Foto groß ansehen">
          <img src={url} alt="" />
        </button>
      )}
      {item.kind === 'datei' && item.file && (
        <button type="button" className="gx-file" onClick={() => void openStored(item.file!)}>
          <Icon name="cards" size={22} />
          <span>
            <strong>{item.file.name}</strong>
            <small>{sizeText(item.file.size)} · antippen zum Öffnen</small>
          </span>
        </button>
      )}
      {!lib && <p className="gx-from">Kommt automatisch aus: {item.from?.label}. Ändern kannst du es dort.</p>}
      {lib && d && (
        <>
          <Field label="Titel">
            <input className="nf-input" value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} />
          </Field>
          {(d.kind === 'notiz' || d.text) && (
            <Field label="Notiz">
              <textarea className="nf-input" rows={4} value={d.text} onChange={(e) => setD({ ...d, text: e.target.value })} />
            </Field>
          )}
          <Field label="Stern">
            <StarPicker stars={stars} value={d.star} onChange={(k) => setD({ ...d, star: k })} />
          </Field>
          <Field label="Datum">
            <input className="nf-input" type="date" value={d.date} onChange={(e) => setD({ ...d, date: e.target.value })} />
          </Field>
        </>
      )}
      {!lib && star && (
        <p className="gx-meta">
          <i style={{ background: star.color }} /> {star.name}
          {item.text ? ` · ${item.text}` : ''}
        </p>
      )}
      {view && item.file && <PhotoView f={item.file} onClose={() => setView(false)} />}
    </Sheet>
  )
}

function CatSheet({ cat, onClose }: { cat: LibCat; onClose: () => void }) {
  const st = useNoten()
  const [c, setC] = useState(cat)
  const isEdit = st.library.cats.some((x) => x.id === cat.id)
  const n = st.library.items.filter((i) => i.star === `c:${cat.id}`).length
  return (
    <Sheet
      title={isEdit ? 'Bereich bearbeiten' : 'Neuer Bereich'}
      onClose={onClose}
      footer={
        <>
          {isEdit && cat.id !== LIB_DEFAULT_CAT.id && (
            <DeleteButton
              done={`${cat.name} gelöscht${n ? ' – Einträge liegen jetzt in „Allgemein“' : ''}`}
              onDelete={() => {
                noten.libRemoveCat(cat.id)
                onClose()
              }}
            />
          )}
          <button
            type="button"
            className="btn btn-primary grow"
            disabled={!c.name.trim()}
            onClick={() => {
              noten.libSaveCat({ ...c, name: c.name.trim() })
              toast(isEdit ? 'Bereich gespeichert' : `Neuer Stern: ${c.name.trim()}`, { icon: 'sparkle' })
              onClose()
            }}
          >
            Speichern
          </button>
        </>
      }
    >
      <Field label="Name">
        <input className="nf-input" value={c.name} placeholder="z. B. Elternbriefe, Termine, Bewerbung" onChange={(e) => setC({ ...c, name: e.target.value })} />
      </Field>
      <Field label="Farbe">
        <div className="nf-swatches">
          {TT_COLORS.map((col) => (
            <button key={col} type="button" aria-label="Farbe" className={`nf-swatch ${c.color === col ? 'on' : ''}`} style={{ background: col }} onClick={() => setC({ ...c, color: col })} />
          ))}
        </div>
      </Field>
      <p className="nf-hint">Bereiche sind eigene Sterne in deiner Galaxy – für alles, was zu keinem Fach gehört.</p>
    </Sheet>
  )
}

