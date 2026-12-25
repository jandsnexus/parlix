/* Einstellungen → Tab „WebUntis“ – bewusst im hellen Untis-Look,
 * weil hier eine andere Plattform mit Parlix verbunden wird. */
import { useState } from 'react'
import { Icon } from '../../components/Icon'
import { dateText, noten, useNoten } from '../../lib/noten'
import { toast } from '../../lib/toast'
import { nhref } from '../../lib/router'
import { freeReason } from '../../data/school'
import { UNTIS_SCHOOL, baseTimetable, changes, connect, disconnect, setProxy, sync, useUntis } from '../../lib/untis'

const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000)
  if (m < 1) return 'gerade eben'
  if (m < 60) return `vor ${m} Min.`
  const h = Math.round(m / 60)
  return h < 24 ? `vor ${h} Std.` : `am ${new Date(t).toLocaleDateString('de-DE')}`
}

export function UntisTab() {
  const u = useUntis()
  const st = useNoten()
  const [user, setUser] = useState(u.account?.user ?? '')
  const [pass, setPass] = useState('')
  const [show, setShow] = useState(false)
  const [adv, setAdv] = useState(!u.proxy)
  const [proxyDraft, setProxyDraft] = useState(u.proxy)
  const [sure, setSure] = useState(false)
  const rejected = !!u.account?.rejected
  const acc = rejected ? null : u.account
  const ch = changes(u.data)

  const takeBase = () => {
    if (!u.data) return
    const tt = baseTimetable(u.data, st.timetable.slots)
    if (!tt) return toast('Keine Stunden gefunden', { sub: 'In dieser Woche liefert WebUntis keinen Unterricht.' })
    const before = noten.snapshot()
    noten.setTimetable(tt)
    toast('Stundenplan übernommen', { sub: `${tt.courses.length} Fächer aus WebUntis`, icon: 'check', undo: () => noten.restore(before) })
  }

  return (
    <div className="un">
      <header className="un-head">
        <span className="un-badge" aria-hidden="true">
          <Icon name="calendar" size={22} />
        </span>
        <div>
          <p className="un-kicker">Verbundene Plattform</p>
          <h2>WebUntis</h2>
          <p className="un-school">{UNTIS_SCHOOL.label}</p>
        </div>
        <span className={`un-state ${acc ? 'on' : ''}`}>{acc ? 'Verbunden' : 'Nicht verbunden'}</span>
      </header>

      {!acc ? (
        <section className="un-card">
          <h3>{rejected ? 'Bitte neu anmelden' : 'Mit deinem WebUntis-Konto anmelden'}</h3>
          {rejected && !u.error && <p className="un-error">WebUntis hat dein gespeichertes Passwort abgelehnt. Parlix versucht es nicht weiter, damit dein Konto nicht gesperrt wird.</p>}
          <p className="un-text">Dann holt Parlix deinen echten Stundenplan mit Ausfällen, Vertretungen und Raumänderungen – und die Durchsagen der Schule. Persönliche Nachrichten bleiben draußen.</p>
          <form
            className="un-form"
            onSubmit={async (e) => {
              e.preventDefault()
              const ok = await connect(user.trim(), pass)
              if (ok) {
                setPass('')
                toast('Mit WebUntis verbunden', { sub: 'Dein Stundenplan wird jetzt automatisch aktualisiert.', icon: 'check' })
              }
            }}
          >
            <label className="un-field">
              <span>Benutzername</span>
              <input value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required />
            </label>
            <label className="un-field">
              <span>Passwort</span>
              <span className="un-pass">
                <input type={show ? 'text' : 'password'} value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" required />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Passwort verbergen' : 'Passwort anzeigen'}>
                  <Icon name={show ? 'eye-off' : 'eye'} size={18} />
                </button>
              </span>
            </label>
            {u.error && (
              <p className="un-error" role="alert">
                {u.error}
              </p>
            )}
            <button type="submit" className="un-btn" disabled={u.syncing || !user.trim() || !pass || !u.proxy}>
              {u.syncing ? 'Verbinde …' : 'Verbinden'}
            </button>
            {!u.proxy && <p className="un-note warn">Fast fertig: Der Parlix-Verbindungsserver wird gerade eingerichtet. Danach kannst du dich hier anmelden.</p>}
          </form>
          <ul className="un-facts">
            <li>
              <Icon name="lock" size={15} /> Dein Passwort wird auf diesem Gerät gespeichert, nicht in der Sicherungsdatei. Bei jedem Abruf geht es verschlüsselt über den Parlix-Server (Cloudflare) an WebUntis; der Server speichert es nicht.
            </li>
            <li>
              <Icon name="check" size={15} /> Parlix liest nur. Es wird nichts in WebUntis geändert.
            </li>
            <li>
              <Icon name="x" size={15} /> Jederzeit trennen – dann ist alles wieder gelöscht.
            </li>
          </ul>
        </section>
      ) : (
        <>
          <section className="un-card">
            <div className="un-row">
              <div>
                <h3>Angemeldet als {acc.user}</h3>
                <p className="un-text">{u.syncing ? 'Wird aktualisiert …' : u.data ? `Zuletzt aktualisiert ${ago(u.data.fetched)}` : 'Noch keine Daten'}</p>
              </div>
              <button type="button" className="un-btn ghost" disabled={u.syncing} onClick={() => void sync(true)}>
                <Icon name="refresh" size={16} /> {u.syncing ? '…' : 'Aktualisieren'}
              </button>
            </div>
            {u.error && (
              <p className="un-error" role="alert">
                {u.error}
              </p>
            )}
            <div className="un-stats">
              <div>
                <b>{u.data?.periods.length ?? 0}</b>
                <span>Stunden in 2 Wochen</span>
              </div>
              <div>
                <b>{ch.filter((c) => c.kind === 'cancelled').length}</b>
                <span>Ausfälle</span>
              </div>
              <div>
                <b>{ch.filter((c) => c.kind === 'changed').length}</b>
                <span>Änderungen</span>
              </div>
              <div>
                <b>{u.data?.news.length ?? 0}</b>
                <span>Durchsagen heute</span>
              </div>
            </div>
          </section>

          {ch.length > 0 && (
            <section className="un-card">
              <h3>Ausfälle & Änderungen</h3>
              <ul className="un-list">
                {ch.slice(0, 12).map((c) => (
                  <li key={`${c.date}${c.start}${c.subject}`} className={c.kind}>
                    <span className="un-when">
                      <b>{dateText(c.date, { weekday: 'short', day: 'numeric', month: 'numeric' })}</b>
                      <span>
                        {c.start}–{c.end}
                      </span>
                    </span>
                    <span className="un-what">
                      <strong>{c.subject}</strong>
                      <span>{c.kind === 'cancelled' ? c.text || 'Entfällt' : c.text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="un-card">
            <h3>Stundenplan in Parlix</h3>
            <p className="un-text">Ausfälle und Änderungen erscheinen automatisch im Stundenplan und auf der Übersicht. Du kannst außerdem deinen Grundplan aus WebUntis übernehmen – dann musst du nichts mehr eintippen.</p>
            <button type="button" className="un-btn" disabled={!u.data} onClick={takeBase}>
              Grundplan übernehmen
            </button>
          </section>

          <section className="un-card">
            {sure ? (
              <div className="un-row">
                <p className="un-text">Verbindung trennen? Benutzername, Passwort und die WebUntis-Daten werden von diesem Handy gelöscht.</p>
                <button
                  type="button"
                  className="un-btn danger"
                  onClick={() => {
                    disconnect()
                    setSure(false)
                    toast('WebUntis getrennt', { sub: 'Alle WebUntis-Daten sind von diesem Gerät gelöscht.' })
                  }}
                >
                  Trennen
                </button>
              </div>
            ) : (
              <button type="button" className="un-link" onClick={() => setSure(true)}>
                Verbindung trennen
              </button>
            )}
          </section>
        </>
      )}

      <details className="un-adv" open={adv} onToggle={(e) => setAdv((e.target as HTMLDetailsElement).open)}>
        <summary>Verbindungsserver</summary>
        <p className="un-text">WebUntis erlaubt keine direkten Anfragen von Webseiten. Deshalb läuft die Verbindung über einen kleinen Parlix-Server, der nur an die RWF-FOS weiterleitet und nichts speichert.</p>
        <form
          className="un-proxy"
          onSubmit={(e) => {
            e.preventDefault()
            setProxy(proxyDraft)
            toast(proxyDraft.trim() ? 'Server gespeichert' : 'Server entfernt')
          }}
        >
          <input value={proxyDraft} placeholder="https://parlix-untis.….workers.dev" onChange={(e) => setProxyDraft(e.target.value)} inputMode="url" autoCapitalize="none" spellCheck={false} aria-label="Adresse des Verbindungsservers" />
          <button type="submit" className="un-btn ghost">
            Speichern
          </button>
        </form>
        <p className="un-note">
          {UNTIS_SCHOOL.server} · Schule „{UNTIS_SCHOOL.school}“
        </p>
      </details>
    </div>
  )
}

/** Übersicht: Durchsagen + Ausfälle/Änderungen aus WebUntis – kompakt, Rest per „Weitere“ */
const SHOW = 3
export function UntisToday() {
  const u = useUntis()
  const [openNews, setOpenNews] = useState<string | null>(null)
  const [all, setAll] = useState(false)
  if (u.account?.rejected)
    return (
      <a className="ut ut-again" href={nhref('einstellungen', 'untis')}>
        <strong>WebUntis: bitte neu anmelden</strong>
        <span>Dein gespeichertes Passwort wurde abgelehnt.</span>
      </a>
    )
  if (!u.account || !u.data) return null
  const today = new Date()
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const until = iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3))
  const ch = changes(u.data).filter((c) => c.date <= until && !freeReason(c.date))
  const news = u.data.news
  if (!ch.length && !news.length) return null
  const dayLabel = (d: string) => (d === iso(today) ? 'Heute' : d === iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)) ? 'Morgen' : dateText(d, { weekday: 'long' }))

  // Änderungen zuerst (betreffen dich direkt), dann die Durchsagen
  const items = [...ch.map((c) => ({ kind: 'change' as const, key: `${c.date}${c.start}${c.subject}`, c })), ...news.map((n) => ({ kind: 'news' as const, key: `n${n.id}`, n }))]
  const shown = all ? items : items.slice(0, SHOW)
  const rest = items.length - shown.length

  return (
    <section className="ut">
      <header className="ut-head">
        <span className="ut-dot" />
        <strong>WebUntis</strong>
        <span>{u.syncing ? 'aktualisiert …' : `aktualisiert ${ago(u.data.fetched)}`}</span>
      </header>
      <ul className="ut-items">
        {shown.map((it) =>
          it.kind === 'change' ? (
            <li key={it.key} className={`ut-change ${it.c.kind}`}>
              <span className="ut-tag">{it.c.kind === 'cancelled' ? 'Entfall' : 'Änderung'}</span>
              <span className="ut-what">
                <strong>
                  {dayLabel(it.c.date)} · {it.c.subject}
                </strong>
                <span>
                  {it.c.start}–{it.c.end}
                  {it.c.text && it.c.text !== 'Entfällt' ? ` · ${it.c.text}` : ''}
                </span>
              </span>
            </li>
          ) : (
            <li key={it.key} className="ut-news">
              <button type="button" aria-expanded={openNews === it.n.id} onClick={() => setOpenNews(openNews === it.n.id ? null : it.n.id)}>
                <Icon name="speaker" size={16} />
                <span>
                  <strong>{it.n.subject || 'Durchsage'}</strong>
                  {openNews !== it.n.id && it.n.text && <span className="ut-preview">{it.n.text}</span>}
                </span>
              </button>
              {openNews === it.n.id && it.n.text && <p className="ut-text">{it.n.text}</p>}
            </li>
          ),
        )}
      </ul>
      {(rest > 0 || all) && items.length > SHOW && (
        <button type="button" className="ut-more" onClick={() => setAll(!all)}>
          {all ? 'Weniger anzeigen' : `Weitere ${rest} anzeigen`}
          <Icon name="next" size={14} className={all ? 'up' : ''} />
        </button>
      )}
    </section>
  )
}
