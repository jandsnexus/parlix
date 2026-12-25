import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../components/Icon'
import type { FileMeta } from '../../lib/noten'
import { gcFiles } from '../../lib/noten'
import { askPersist, deleteBlob, getBlob, putBlob, shrinkImage } from '../../lib/files'
import { todayStr, uid } from '../../lib/util'

export function useBlobUrl(id: string | undefined) {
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

/** Bilder verkleinern und im Gerät speichern */
export async function storeImages(list: FileList | File[]): Promise<FileMeta[]> {
  askPersist()
  const out: FileMeta[] = []
  for (const file of Array.from(list)) {
    if (!file.type.startsWith('image/')) continue
    const blob = await shrinkImage(file)
    const id = uid('f')
    await putBlob(id, blob)
    out.push({ id, name: file.name || 'Foto.jpg', type: blob.type || file.type, size: blob.size, added: todayStr(), kind: 'foto' })
  }
  return out
}

function Thumb({ f, onOpen, onRemove }: { f: FileMeta; onOpen: () => void; onRemove: () => void }) {
  const url = useBlobUrl(f.id)
  return (
    <div className="gp-thumb">
      <button type="button" className="gp-img" onClick={onOpen} aria-label="Foto ansehen">
        {url ? <img src={url} alt="" /> : <span />}
      </button>
      <button type="button" className="gp-x" onClick={onRemove} aria-label="Foto entfernen">
        <Icon name="x" size={12} />
      </button>
    </div>
  )
}

export function PhotoView({ f, onClose }: { f: FileMeta; onClose: () => void }) {
  const url = useBlobUrl(f.id)
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="sch-viewer" role="dialog" aria-modal="true" aria-label="Foto" onClick={onClose}>
      {url && <img src={url} alt="" onClick={(e) => e.stopPropagation()} />}
      <div className="sch-viewer-bar" onClick={(e) => e.stopPropagation()}>
        <span>{f.name}</span>
        <div className="sch-actions">
          {url && (
            <a className="btn btn-ghost" href={url} download={f.name}>
              <Icon name="download" size={16} /> Speichern
            </a>
          )}
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Schließen
          </button>
        </div>
      </div>
    </div>
  )
}

/**
 * Fotos an einer Note: neue Bilder werden sofort gespeichert; wird das Formular
 * ohne Speichern geschlossen, räumt `cleanup(false)` sie wieder weg.
 */
export function usePhotoDraft(initial: FileMeta[]) {
  const [files, setFiles] = useState<FileMeta[]>(initial)
  const added = useRef<Set<string>>(new Set())
  const removed = useRef<FileMeta[]>([])
  const [busy, setBusy] = useState(false)
  const add = async (list: FileList | null) => {
    if (!list?.length) return
    setBusy(true)
    try {
      const fs = await storeImages(list)
      fs.forEach((f) => added.current.add(f.id))
      setFiles((cur) => [...cur, ...fs])
    } finally {
      setBusy(false)
    }
  }
  const remove = (f: FileMeta) => {
    setFiles((cur) => cur.filter((x) => x.id !== f.id))
    if (added.current.has(f.id)) {
      added.current.delete(f.id)
      void deleteBlob(f.id).catch(() => undefined)
    } else removed.current.push(f)
  }
  /** Abbruch: neue Fotos löschen. Nach dem Speichern bleiben entfernte Fotos liegen,
   * bis „Rückgängig“ vorbei ist – danach räumt gcFiles() sie weg. */
  const finish = (saved: boolean) => {
    if (!saved) [...added.current].forEach((id) => void deleteBlob(id).catch(() => undefined))
    else if (removed.current.length) window.setTimeout(() => void gcFiles(), 9000)
    added.current.clear()
    removed.current = []
  }
  /** Note gelöscht: alles weg */
  const dropAll = () => {
    ;[...files.map((f) => f.id), ...removed.current.map((f) => f.id)].forEach((id) => void deleteBlob(id).catch(() => undefined))
    added.current.clear()
    removed.current = []
  }
  return { files, add, remove, finish, dropAll, busy }
}

export function PhotoField({ files, busy, onAdd, onRemove }: { files: FileMeta[]; busy: boolean; onAdd: (l: FileList | null) => void; onRemove: (f: FileMeta) => void }) {
  const inp = useRef<HTMLInputElement>(null)
  const [view, setView] = useState<FileMeta | null>(null)
  return (
    <div className="gp">
      <input ref={inp} type="file" accept="image/*" multiple hidden onChange={(e) => (onAdd(e.target.files), (e.target.value = ''))} />
      {files.map((f) => (
        <Thumb key={f.id} f={f} onOpen={() => setView(f)} onRemove={() => onRemove(f)} />
      ))}
      <button type="button" className="gp-add" disabled={busy} onClick={() => inp.current?.click()}>
        <Icon name={busy ? 'clock' : 'image'} size={18} />
        <span>{busy ? 'Speichert …' : files.length ? 'Weiteres' : 'Foto hinzufügen'}</span>
      </button>
      {view && <PhotoView f={view} onClose={() => setView(null)} />}
    </div>
  )
}

/** Fotos verkleinern, andere Dateien (PDF …) unverändert speichern */
export async function storeAny(list: FileList | File[]): Promise<FileMeta[]> {
  askPersist()
  const out: FileMeta[] = []
  for (const file of Array.from(list)) {
    const img = file.type.startsWith('image/')
    const blob = img ? await shrinkImage(file) : file
    const id = uid('f')
    await putBlob(id, blob)
    out.push({ id, name: file.name || (img ? 'Foto.jpg' : 'Datei'), type: blob.type || file.type, size: blob.size, added: todayStr(), kind: img ? 'foto' : 'datei' })
  }
  return out
}

/** Datei öffnen (PDF/Bild im neuen Tab, sonst herunterladen) */
export async function openStored(f: FileMeta) {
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
