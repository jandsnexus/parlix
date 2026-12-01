/* Drucken: öffnet das Druckfenster des Systems (iPhone: AirPrint, Android:
 * Druckdienst). Falls ein Gerät das Druckfenster aus der Homescreen-App nicht
 * öffnet, gibt es als Ausweg ein PDF über „Teilen“ → „Drucken“. */

import { markSystemDialog } from './sysdialog'

/** Druckfenster öffnen; Ergebnis: true, wenn es sich (nachweislich) geöffnet hat */
export function openPrintDialog(): Promise<boolean> {
  markSystemDialog()
  return new Promise((resolve) => {
    let opened = false
    const mq = window.matchMedia?.('print')
    const onBefore = () => {
      opened = true
    }
    const onMq = (e: MediaQueryListEvent) => {
      if (e.matches) opened = true
    }
    window.addEventListener('beforeprint', onBefore)
    mq?.addEventListener?.('change', onMq)
    const t0 = Date.now()
    try {
      window.print()
    } catch {
      /* nicht unterstützt */
    }
    // Desktop-Browser blockieren während des Dialogs → die Zeit verrät, dass er offen war
    if (Date.now() - t0 > 400) opened = true
    window.setTimeout(() => {
      window.removeEventListener('beforeprint', onBefore)
      mq?.removeEventListener?.('change', onMq)
      resolve(opened)
    }, 1200)
  })
}

/** Bild als JPEG-Bytes (für das PDF) */
async function toJpeg(blob: Blob): Promise<{ bytes: Uint8Array; w: number; h: number }> {
  const bmp = await createImageBitmap(blob)
  const max = 2400
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const w = Math.round(bmp.width * k)
  const h = Math.round(bmp.height * k)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const x = c.getContext('2d')!
  x.fillStyle = '#fff'
  x.fillRect(0, 0, w, h)
  x.drawImage(bmp, 0, 0, w, h)
  bmp.close?.()
  const out = await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('jpeg'))), 'image/jpeg', 0.9))
  return { bytes: new Uint8Array(await out.arrayBuffer()), w, h }
}

/** Einfaches PDF: jedes Bild auf eine eigene A4-Seite, mit kleinem Rand eingepasst */
export async function imagesToPdf(blobs: Blob[]): Promise<Blob> {
  const enc = new TextEncoder()
  const parts: Uint8Array[] = []
  const offsets: number[] = []
  let pos = 0
  const push = (p: Uint8Array | string) => {
    const b = typeof p === 'string' ? enc.encode(p) : p
    parts.push(b)
    pos += b.length
  }
  const obj = (n: number) => {
    offsets[n] = pos
    push(`${n} 0 obj\n`)
  }
  const W = 595.28
  const H = 841.89
  const M = 22
  const imgs = []
  for (const b of blobs) imgs.push(await toJpeg(b))
  const n = imgs.length
  // Objektnummern: 1 Katalog, 2 Seiten, dann je Seite: Seite, Inhalt, Bild
  const pageNo = (i: number) => 3 + i * 3
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')
  obj(1)
  push('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')
  obj(2)
  push(`<< /Type /Pages /Count ${n} /Kids [${imgs.map((_, i) => `${pageNo(i)} 0 R`).join(' ')}] >>\nendobj\n`)
  imgs.forEach((im, i) => {
    const p = pageNo(i)
    const k = Math.min((W - 2 * M) / im.w, (H - 2 * M) / im.h)
    const dw = im.w * k
    const dh = im.h * k
    const dx = (W - dw) / 2
    const dy = (H - dh) / 2
    obj(p)
    push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im${i} ${p + 2} 0 R >> >> /Contents ${p + 1} 0 R >>\nendobj\n`)
    const content = `q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${dx.toFixed(2)} ${dy.toFixed(2)} cm /Im${i} Do Q\n`
    obj(p + 1)
    push(`<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`)
    obj(p + 2)
    push(`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>\nstream\n`)
    push(im.bytes)
    push('\nendstream\nendobj\n')
  })
  const xref = pos
  const count = 3 + n * 3
  let table = `xref\n0 ${count}\n0000000000 65535 f \n`
  for (let i = 1; i < count; i++) table += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  push(table)
  push(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`)
  return new Blob(parts as BlobPart[], { type: 'application/pdf' })
}

/** PDF über das Teilen-Menü anbieten (dort gibt es „Drucken“), sonst öffnen */
export async function sharePdf(pdf: Blob, name: string): Promise<'shared' | 'opened' | 'cancelled'> {
  markSystemDialog()
  const file = new File([pdf], name, { type: 'application/pdf' })
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: name })
      return 'shared'
    }
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') return 'cancelled'
  }
  const url = URL.createObjectURL(pdf)
  window.open(url, '_blank')
  window.setTimeout(() => URL.revokeObjectURL(url), 120_000)
  return 'opened'
}
