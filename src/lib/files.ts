/* Dateien und Fotos lokal im Browser speichern (IndexedDB).
 * localStorage wäre für Fotos und PDFs zu klein. */

const DB = 'parlix-files'
const STORE = 'files'

let dbp: Promise<IDBDatabase> | null = null

function db(): Promise<IDBDatabase> {
  if (!dbp) {
    dbp = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB, 1)
      req.onupgradeneeded = () => req.result.createObjectStore(STORE)
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
    dbp.catch(() => (dbp = null))
  }
  return dbp
}

function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return db().then(
    (d) =>
      new Promise<T>((resolve, reject) => {
        const t = d.transaction(STORE, mode)
        const r = fn(t.objectStore(STORE))
        r.onsuccess = () => resolve(r.result)
        r.onerror = () => reject(r.error)
      }),
  )
}

/** alle gespeicherten Datei-IDs (für das Aufräumen) */
export const listBlobIds = () => tx('readonly', (s) => s.getAllKeys()).then((k) => k.map(String))

export const putBlob = (id: string, blob: Blob) => tx('readwrite', (s) => s.put(blob, id)).then(() => undefined)
export const getBlob = (id: string) => tx<Blob | undefined>('readonly', (s) => s.get(id) as IDBRequest<Blob | undefined>)
export const deleteBlob = (id: string) => tx('readwrite', (s) => s.delete(id)).then(() => undefined)

/** Browser bitten, die Daten nicht automatisch zu löschen */
export function askPersist() {
  try {
    navigator.storage?.persist?.()
  } catch {
    /* nicht unterstützt */
  }
}

/** Fotos verkleinern (lange Seite max. 2400 px), damit der Speicher reicht */
export async function shrinkImage(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.size < 600_000) return file
  try {
    const bmp = await createImageBitmap(file)
    const max = 2400
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
    const c = document.createElement('canvas')
    c.width = Math.round(bmp.width * k)
    c.height = Math.round(bmp.height * k)
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
    bmp.close?.()
    const out = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.86))
    return out && out.size < file.size ? out : file
  } catch {
    return file
  }
}

export function blobToDataUrl(b: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result))
    r.onerror = () => reject(r.error)
    r.readAsDataURL(b)
  })
}

export async function dataUrlToBlob(u: string): Promise<Blob> {
  return (await fetch(u)).blob()
}

export function sizeText(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`
  return `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} MB`
}

export const clearBlobs = () => tx('readwrite', (s) => s.clear()).then(() => undefined)
