import { useState } from 'react'
import { Icon } from '../../components/Icon'
import type { Praktikum } from '../../lib/noten'
import { avgText, blockDays, dateText, finalText, label, noten, praktikumAvg, roundFinal, tone, useNoten } from '../../lib/noten'
import { todayStr, uid } from '../../lib/util'
import type { Open } from './Noten'
import { Sheets } from './Noten'

const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

export function PraktikumPage() {
  const st = useNoten()
  const p = st.praktikum
  const period = st.periods.find((x) => x.id === st.activePeriod)!
  const sys = period.system
  const t = st.settings.tendency
  const today = todayStr()
  const [open, setOpen] = useState<Open>(null)
  const [editCompany, setEditCompany] = useState(!p.company)

  const allDays = [...new Set(p.blocks.flatMap(blockDays))].sort()
  const past = allDays.filter((d) => d <= today)
  const entries = [...p.entries].sort((a, b) => b.date.localeCompare(a.date))
  const entryDates = new Set(p.entries.map((e) => e.date))
  const missing = past.filter((d) => !entryDates.has(d))
  const hours = p.entries.reduce((s, e) => s + (e.absent ? 0 : e.hours), 0)
  const absent = p.entries.filter((e) => e.absent).length
  const avg = praktikumAvg(st)
  const isToday = allDays.includes(today)
  const todayEntry = p.entries.find((e) => e.date === today)

  const newEntry = (date: string) => setOpen({ kind: 'entry', entry: { id: uid('pe'), date, hours: 8, absent: false, text: '' } })

  return (
    <div className="page sch-page">
      <header className="sch-head">
        <p className="sch-eyebrow">Praktikum</p>
        <h1 className="sch-title">{p.company || 'Dein Praktikum'}</h1>
        {(p.department || p.town) && <p className="sch-meta">{[p.department, p.town].filter(Boolean).join(' · ')}</p>}
      </header>

      {isToday && (
        <button type="button" className="sch-today" onClick={() => (todayEntry ? setOpen({ kind: 'entry', entry: todayEntry }) : newEntry(today))}>
          <Icon name="briefcase" size={20} />
          <span>
            <strong>Heute ist Praktikumstag</strong>
            <span>{todayEntry ? 'Eintrag ansehen oder ergänzen' : 'Schreib kurz auf, was du gemacht hast'}</span>
          </span>
          <Icon name="next" size={18} />
        </button>
      )}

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
          <span className="sch-num-label">Bewertung</span>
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

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Zeiträume</h2>
          <button type="button" className="nf-link" onClick={() => setOpen({ kind: 'block', block: { id: uid('pb'), title: '', start: today, end: today, days: [1, 2, 3, 4, 5] } })}>
            <Icon name="plus" size={14} /> Zeitraum
          </button>
        </div>
        {p.blocks.length === 0 ? (
          <p className="sch-empty">Trag ein, von wann bis wann du im Betrieb bist – die Tage erscheinen dann im Kalender.</p>
        ) : (
          <div className="sch-list">
            {p.blocks.map((b) => {
              const days = blockDays(b)
              const done = days.filter((d) => d <= today).length
              return (
                <button key={b.id} type="button" className="sch-block" onClick={() => setOpen({ kind: 'block', block: b })}>
                  <span className="sch-block-text">
                    <strong>{b.title || 'Praktikum'}</strong>
                    <span>
                      {dateText(b.start, { day: 'numeric', month: 'short' })} – {dateText(b.end, { day: 'numeric', month: 'short', year: 'numeric' })} · {b.days.map((d) => WD[d - 1]).join(', ')}
                    </span>
                  </span>
                  <span className="sch-block-prog">
                    <span className="sch-bar">
                      <span style={{ width: `${days.length ? (done / days.length) * 100 : 0}%` }} />
                    </span>
                    <small>
                      {done}/{days.length} Tage
                    </small>
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </section>

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Berichtsheft</h2>
          <button type="button" className="nf-link" onClick={() => newEntry(today)}>
            <Icon name="plus" size={14} /> Eintrag
          </button>
        </div>
        {missing.length > 0 && (
          <button type="button" className="sch-missing" onClick={() => newEntry(missing[missing.length - 1])}>
            <span>
              {missing.length} {missing.length === 1 ? 'Praktikumstag' : 'Praktikumstage'} ohne Eintrag
            </span>
            <span>
              {dateText(missing[missing.length - 1], { weekday: 'short', day: 'numeric', month: 'short' })} nachtragen <Icon name="next" size={14} />
            </span>
          </button>
        )}
        {entries.length === 0 ? (
          <p className="sch-empty">Noch keine Einträge.</p>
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

      <section className="sch-section">
        <div className="sch-section-head">
          <h2>Bewertungen</h2>
          <button type="button" className="nf-link" onClick={() => setOpen({ kind: 'pgrade', grade: { id: uid('pg'), date: today, title: '', value: NaN } })}>
            <Icon name="plus" size={14} /> Bewertung
          </button>
        </div>
        {p.grades.length === 0 ? (
          <p className="sch-empty">Zwischen- und Abschlussbeurteilungen landen hier.</p>
        ) : (
          <div className="sch-list">
            {[...p.grades]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((g) => (
                <button key={g.id} type="button" className="nf-grow" onClick={() => setOpen({ kind: 'pgrade', grade: g })}>
                  <span className="nf-gval" style={{ color: tone(g.value, sys) }}>
                    {label(g.value, sys, t)}
                  </span>
                  <span className="nf-gtext">
                    <strong>{g.title}</strong>
                  </span>
                  <span className="nf-gdate">{dateText(g.date)}</span>
                </button>
              ))}
          </div>
        )}
        <label className="sch-toggle">
          <span>
            Im Gesamtschnitt als eigenes Fach zählen
            {avg != null && <small> · Zeugnis {finalText(roundFinal(avg, sys, st.settings.half), sys)}</small>}
          </span>
          <input type="checkbox" checked={st.settings.praktikumInOverall} onChange={(e) => noten.setSettings({ praktikumInOverall: e.target.checked })} />
        </label>
      </section>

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
