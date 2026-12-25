/* Daten übertragen: Sicherung als Datei erstellen und auf einem anderen
 * Gerät wieder laden. Alles bleibt lokal – die Datei geht nur dorthin,
 * wohin du sie selbst schickst (Dateien-App, AirDrop, USB …). */
import { useRef, useState } from 'react'
import { Icon } from '../../components/Icon'
import { getNoten, noten, setImporting, useNoten } from '../../lib/noten'
import type { FileMeta, NotenState } from '../../lib/noten'
import { blobToDataUrl, clearBlobs, dataUrlToBlob, getBlob, putBlob, sizeText } from '../../lib/files'
import { markSystemDialog } from '../../lib/sysdialog'
import { toast } from '../../lib/toast'
import { disconnect } from '../../lib/untis'
import { todayStr } from '../../lib/util'

const LANG_KEY = 'parlix:v1'

function allFiles(st: NotenState): FileMeta[] {
  const out = new Map<string, FileMeta>()
  for (const g of st.grades) for (const f of g.files ?? []) out.set(f.id, f)
  for (const p of st.praktika) for (const ph of p.phases) for (const f of ph.files) out.set(f.id, f)
  for (const it of st.library.items) if (it.file) out.set(it.file.id, it.file)
  return [...out.values()]
}

interface Preview {
  text: string
  data: NotenState
  files: Record<string, string>
  lang: string | null
  exported: string
}

function readBackup(text: string): Preview | null {
  try {
    const p = JSON.parse(text)
    const data = p?.data ?? p
    if (!data || !Array.isArray(data.subjects)) return null
    return { text, data, files: p.files && typeof p.files === 'object' ? p.files : {}, lang: typeof p.lang === 'string' ? p.lang : null, exported: String(p.exported ?? '') }
  } catch {
    return null
  }
}

/** Datei teilen (Handy) oder herunterladen (Computer) */
async function deliver(blob: Blob, name: string): Promise<'shared' | 'saved' | 'cancelled'> {
  const file = new File([blob], name, { type: 'application/json' })
  const touch = matchMedia('(pointer: coarse)').matches
  if (touch && navigator.canShare?.({ files: [file] })) {
    markSystemDialog()
    try {
      await navigator.share({ files: [file], title: name })
      return 'shared'
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return 'cancelled'
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return 'saved'
}

export function DatenSection() {
  const st = useNoten()
  const [withFiles, setWithFiles] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  const files = allFiles(st)
  const filesSize = files.reduce((n, f) => n + (f.size || 0), 0)

  const exportNow = async () => {
    setMsg('')
    setBusy('Sicherung wird erstellt …')
    try {
      const out: Record<string, string> = {}
      if (withFiles)
        for (const f of files) {
          const b = await getBlob(f.id).catch(() => undefined)
          if (b) out[f.id] = await blobToDataUrl(b)
        }
      let lang: string | null = null
      try {
        lang = localStorage.getItem(LANG_KEY)
      } catch {
        /* kein Zugriff */
      }
      const json = JSON.stringify({ app: 'parlix-schule', version: 2, exported: new Date().toISOString(), data: getNoten(), lang, files: out })
      const blob = new Blob([json], { type: 'application/json' })
      const name = `Parlix-Sicherung-${todayStr()}.json`
      const how = await deliver(blob, name)
      if (how === 'cancelled') setMsg('Abgebrochen – es wurde nichts gespeichert.')
      else {
        const n = Object.keys(out).length
        setMsg(`${how === 'shared' ? 'Sicherung bereit' : 'Sicherung heruntergeladen'} (${sizeText(blob.size)}${n ? `, mit ${n} ${n === 1 ? 'Foto/Datei' : 'Fotos & Dateien'}` : ''}). Auf dem anderen Gerät unter Mehr → Daten → „Sicherung laden“ öffnen.`)
      }
    } catch {
      setMsg('Die Sicherung konnte nicht erstellt werden. Versuch es ohne Fotos & Dateien.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <section className="sch-section" id="daten">
      <div className="sch-section-head">
        <h2>Daten übertragen</h2>
      </div>
      <div className="sch-card compact bk-card">
        <div className="bk-steps">
          <div className="bk-step">
            <span className="bk-num">1</span>
            <div>
              <strong>Auf diesem Gerät sichern</strong>
              <span>Noten, Fächer, Stundenplan, Termine, Praktikum, Galaxy-Notizen, Einstellungen{st.school.student ? ' und dein Name' : ''}.</span>
            </div>
          </div>
          <label className="sch-toggle bk-toggle">
            <span>
              Fotos &amp; Dateien mitnehmen
              <small>{files.length ? `${files.length} Stück · ca. ${sizeText(Math.round(filesSize * 1.34))}` : 'keine vorhanden'}</small>
            </span>
            <input type="checkbox" checked={withFiles} disabled={!files.length} onChange={(e) => setWithFiles(e.target.checked)} />
          </label>
          <button type="button" className="btn btn-primary bk-btn" disabled={!!busy} onClick={exportNow}>
            <Icon name="download" size={17} /> Sicherung erstellen
          </button>
          <p className="sch-hint bk-hint">
            Am iPhone: „In Dateien sichern“ wählen oder per AirDrop direkt ans neue Handy schicken. Am Computer landet die Datei in „Downloads“.
          </p>
          {(busy || msg) && (
            <p className="nf-msg" role="status">
              {busy ?? msg}
            </p>
          )}

          <div className="bk-step">
            <span className="bk-num">2</span>
            <div>
              <strong>Auf dem neuen Gerät laden</strong>
              <span>Parlix öffnen → Mehr → hier „Sicherung laden“ und die Datei auswählen.</span>
            </div>
          </div>
          <ImportFlow />
        </div>

        <details className="bk-privacy">
          <summary>Was Parlix wo speichert</summary>
          <ul>
            <li>Noten, Fotos, Dateien und Stundenplan liegen nur auf diesem Gerät. Es gibt kein Parlix-Konto.</li>
            <li>Mit WebUntis: Benutzername und Passwort liegen auf diesem Gerät. Bei jedem Abruf gehen sie verschlüsselt über den Parlix-Verbindungsserver (Cloudflare) an WebUntis. Der Verbindungsserver speichert sie nicht.</li>
            <li>Die Seite selbst liegt bei GitHub Pages. GitHub und Cloudflare sehen dabei technisch bedingt deine IP-Adresse.</li>
          </ul>
        </details>

        <div className="bk-danger">
          {confirmReset ? (
            <button
              type="button"
              className="btn btn-ghost nf-danger"
              onClick={() => {
                disconnect()
                noten.reset()
                void clearBlobs().catch(() => undefined)
                setConfirmReset(false)
                setMsg('Alles gelöscht – auch Fotos und die WebUntis-Anmeldung.')
              }}
            >
              Wirklich alles löschen?
            </button>
          ) : (
            <button type="button" className="btn btn-ghost nf-danger" onClick={() => setConfirmReset(true)}>
              <Icon name="trash" size={16} /> Alles löschen
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

/** Sicherung auswählen → Vorschau → übernehmen (mit Rückgängig) */
export function ImportFlow({ label = 'Sicherung laden', ghost = true }: { label?: string; ghost?: boolean }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const [preview, setPreview] = useState<Preview | null>(null)

  const pick = async (f: File) => {
    setMsg('')
    setBusy('Datei wird gelesen …')
    const p = readBackup(await f.text().catch(() => ''))
    setBusy(null)
    if (!p) setMsg('Diese Datei ist keine Parlix-Sicherung.')
    else setPreview(p)
  }

  const apply = async () => {
    if (!preview) return
    setBusy('Daten werden übernommen …')
    const before = noten.snapshot()
    let langBefore: string | null = null
    try {
      langBefore = localStorage.getItem(LANG_KEY)
    } catch {
      /* egal */
    }
    setImporting(true)
    let ok = false
    try {
      for (const [id, u] of Object.entries(preview.files)) {
        try {
          await putBlob(id, await dataUrlToBlob(u))
        } catch {
          /* einzelne Datei defekt – Rest trotzdem übernehmen */
        }
      }
      ok = noten.importJson(preview.text)
    } finally {
      setImporting(false)
    }
    if (ok && preview.lang) {
      try {
        localStorage.setItem(LANG_KEY, preview.lang)
      } catch {
        /* Speicher voll */
      }
    }
    setBusy(null)
    setPreview(null)
    if (!ok) {
      setMsg('Diese Datei ist keine Parlix-Sicherung.')
      return
    }
    toast('Sicherung übernommen', {
      sub: 'Alle Daten sind jetzt auf diesem Gerät.',
      icon: 'check',
      undo: () => {
        noten.restore(before)
        try {
          if (langBefore === null) localStorage.removeItem(LANG_KEY)
          else localStorage.setItem(LANG_KEY, langBefore)
        } catch {
          /* egal */
        }
      },
    })
  }

  const pv = preview?.data
  const pvFiles = preview ? Object.keys(preview.files).length : 0
  const pvDate = preview?.exported ? new Date(preview.exported) : null

  return (
    <>
      <button type="button" className={`btn ${ghost ? 'btn-ghost' : 'btn-primary'} bk-btn`} disabled={!!busy} onClick={() => fileRef.current?.click()}>
        <Icon name="upload" size={17} /> {label}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (f) await pick(f)
        }}
      />
      {preview && pv && (
        <div className="bk-preview" role="dialog" aria-label="Sicherung übernehmen">
          <strong>Sicherung gefunden</strong>
          <ul>
            {pvDate && !isNaN(pvDate.getTime()) && (
              <li>
                vom {pvDate.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}, {pvDate.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr
              </li>
            )}
            {pv.school?.student && <li>{pv.school.student}</li>}
            <li>
              {pv.subjects.length} Fächer · {pv.grades?.length ?? 0} Noten · {pv.exams?.length ?? 0} Termine
            </li>
            <li>
              {pvFiles ? `${pvFiles} Fotos & Dateien` : 'ohne Fotos & Dateien'}
              {preview.lang ? ' · mit Sprachen-Fortschritt' : ''}
            </li>
          </ul>
          <p>Das ersetzt die Schul-Daten auf diesem Gerät. Direkt danach kannst du es noch rückgängig machen.</p>
          <div className="sch-actions">
            <button type="button" className="btn btn-primary" disabled={!!busy} onClick={apply}>
              Übernehmen
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setPreview(null)}>
              Abbrechen
            </button>
          </div>
        </div>
      )}
      {(busy || msg) && (
        <p className="nf-msg" role="status">
          {busy ?? msg}
        </p>
      )}
    </>
  )
}

/** Auf einem neuen Gerät: direkt beim Willkommen eine Sicherung laden */
export function ImportWelcome() {
  return (
    <section className="sch-card bk-welcome">
      <div className="bk-step">
        <span className="bk-num">
          <Icon name="upload" size={14} />
        </span>
        <div>
          <strong>Schon Parlix auf einem anderen Handy?</strong>
          <span>Lade deine Sicherung – Noten, Stundenplan, Praktikum und Galaxy sind sofort wieder da.</span>
        </div>
      </div>
      <ImportFlow />
    </section>
  )
}
