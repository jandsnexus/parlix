/* „Deine Schule“: alles Wichtige zur RWF-FOS an einem Ort (unter Mehr) */
import { useState, type ReactNode } from 'react'
import { Icon } from '../../components/Icon'
import { FPA_2026, FPA_RULES, SCHOOL, currentFerien, feiertagOn, fpaGroup, nextFerien, schoolDaysUntil } from '../../data/school'
import { dateText, daysUntil, useNoten } from '../../lib/noten'
import { todayStr } from '../../lib/util'

const range = (a: string, b: string) => (a === b ? dateText(a, { day: 'numeric', month: 'short', year: 'numeric' }) : `${dateText(a, { day: 'numeric', month: 'short' })} – ${dateText(b, { day: 'numeric', month: 'short', year: 'numeric' })}`)

/** Kleine Zeile „Noch X Schultage bis zu den …ferien“ */
export function FerienHint() {
  const today = todayStr()
  const f = nextFerien(today)
  if (!f) return null
  const now = f.start <= today
  const days = now ? 0 : schoolDaysUntil(today, f.start)
  return (
    <p className="sch-ferien-hint">
      <Icon name="sparkle" size={13} />
      {now ? (
        <>
          <b>{f.name}</b> – bis {dateText(f.end, { day: 'numeric', month: 'long' })}
        </>
      ) : (
        <>
          Noch <b>{days} {days === 1 ? 'Schultag' : 'Schultage'}</b> bis zu den {f.name}
        </>
      )}
    </p>
  )
}

/** Große Ferien-Anzeige – steht in den Ferien anstelle des Stundenplans */
export function FerienCard({ on }: { on?: string }) {
  const today = todayStr()
  const cur = currentFerien(today)
  // `on`: Tag aus einer anderen Woche, z. B. beim Blättern im Stundenplan
  const other = on ? currentFerien(on) : null
  const now = !!cur && (!other || other.start === cur.start)
  const f = now ? cur : other
  if (!f) return null
  const day = (d: string) => dateText(d, { day: 'numeric', month: 'long' })
  return (
    <section className="fe" aria-label="Ferien">
      <p className="fe-now">{now ? (feiertagOn(today) ?? 'Gerade sind') : 'In dieser Woche sind'}</p>
      <h2 className="fe-name">{f.name.replace(/ferien$/, '\u00adferien')}</h2>
      <p className="fe-range">
        {day(f.start)} – {dateText(f.end, { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>
      <div className="fe-foot">
        {now && (
          <span>
            <b>{f.left}</b> {f.left === 1 ? 'freier Tag' : 'freie Tage'} übrig
          </span>
        )}
        <span>
          Schule wieder am <strong>{dateText(f.back, { weekday: 'long', day: 'numeric', month: 'long' })}</strong>
        </span>
      </div>
    </section>
  )
}

export function SchoolInfo() {
  const st = useNoten()
  const [more, setMore] = useState<string | null>(null)
  const group = fpaGroup(st.school.klasse)
  const today = todayStr()
  const ferien = nextFerien(today)
  const toggle = (k: string) => setMore(more === k ? null : k)

  return (
    <section className="sch-section" id="schule">
      <div className="sch-section-head">
        <h2>Deine Schule</h2>
      </div>

      <div className="si-card">
        <div className="si-photo" aria-hidden="true">
          <img src={SCHOOL.photo} alt="" loading="lazy" decoding="async" />
        </div>
        <div className="si-head">
          <p className="si-eyebrow">
            {SCHOOL.type} · {SCHOOL.direction}
          </p>
          <h3>{SCHOOL.name}</h3>
          <p className="si-sub">{SCHOOL.carrier}</p>
        </div>

        <div className="si-links">
          <a className="si-link" href={SCHOOL.maps} target="_blank" rel="noreferrer">
            <Icon name="pin" size={17} />
            <span>
              <strong>{SCHOOL.street}</strong>
              <span>
                {SCHOOL.zip} {SCHOOL.city} · {SCHOOL.district}
              </span>
            </span>
          </a>
          <a className="si-link" href={SCHOOL.phoneHref}>
            <Icon name="phone" size={17} />
            <span>
              <strong>{SCHOOL.phone}</strong>
              <span>Sekretariat · Fax {SCHOOL.fax}</span>
            </span>
          </a>
          <a className="si-link" href={`mailto:${SCHOOL.email}`}>
            <Icon name="mail" size={17} />
            <span>
              <strong>{SCHOOL.email}</strong>
              <span>E-Mail an die Schule</span>
            </span>
          </a>
          <a className="si-link" href={SCHOOL.web} target="_blank" rel="noreferrer">
            <Icon name="link" size={17} />
            <span>
              <strong>{SCHOOL.webLabel}</strong>
              <span>Website mit Terminen und Formularen</span>
            </span>
          </a>
        </div>
      </div>

      {ferien && (
        <div className="si-ferien">
          <span className="si-ferien-dot" />
          <div>
            <strong>{ferien.start <= today ? `Gerade: ${ferien.name}` : `Nächste Ferien: ${ferien.name}`}</strong>
            <span>
              {range(ferien.start, ferien.end)}
              {ferien.start > today && ` · in ${daysUntil(ferien.start)} Tagen`}
            </span>
          </div>
        </div>
      )}

      <div className="si-acc">
        <Section id="zeiten" title="Unterrichtszeiten" icon="blocks" open={more} onToggle={toggle}>
          <ol className="si-periods">
            {SCHOOL.periods.map(([n, a, b]) => (
              <li key={a} className={/pause/i.test(n) ? 'pause' : ''}>
                <span>{/pause/i.test(n) ? n : `${n} Stunde`}</span>
                <span>
                  {a} – {b}
                </span>
              </li>
            ))}
          </ol>
          <p className="sch-hint">Sport am Nachmittag beginnt um 13:30 Uhr. Wahl- und AG-Kurse meist ab 15:15 Uhr.</p>
        </Section>

        <Section id="sekretariat" title="Sekretariat" icon="clock" open={more} onToggle={toggle}>
          <p className="si-room">{SCHOOL.secretariat.room}</p>
          <dl className="si-hours">
            {SCHOOL.secretariat.hours.map(([d, h]) => (
              <div key={d}>
                <dt>{d}</dt>
                <dd>{h}</dd>
              </div>
            ))}
          </dl>
          <p className="sch-hint">{SCHOOL.secretariat.note}</p>
        </Section>

        <Section id="praktikum" title={`Praktikum (fpA)${group ? ` · Zeitgruppe ${group}` : ''}`} icon="briefcase" open={more} onToggle={toggle}>
          {group ? (
            <div className="si-fpa">
              {(['h1', 'h2'] as const).map((h) => (
                <div key={h}>
                  <span className="si-mini">{h === 'h1' ? '1. Halbjahr' : '2. Halbjahr'}</span>
                  <ul>
                    {FPA_2026[group][h].map((b, i) => (
                      <li key={b.start} className={b.end < today ? 'past' : b.start <= today ? 'now' : ''}>
                        <b>{i + 1}.</b> {range(b.start, b.end)}
                        {b.start <= today && today <= b.end && <em>läuft</em>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className="sch-hint">Trag oben deine Klasse ein (z. B. 11E) – dann siehst du hier die Praktikumsblöcke deiner Zeitgruppe.</p>
          )}
          <ul className="si-rules">
            {FPA_RULES.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p className="sch-hint">Schuljahr 2026/27 · Ansprechpartnerinnen: Bettina Sterr und Sandra Ilg</p>
        </Section>

        <Section id="regeln" title="Krank, entschuldigen, Schulaufgaben" icon="check" open={more} onToggle={toggle}>
          <ul className="si-rulelist">
            {SCHOOL.rules.map((r) => (
              <li key={r.title}>
                <strong>{r.title}</strong>
                <span>{r.text}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="hilfe" title="Beratung & Hilfe" icon="coach" open={more} onToggle={toggle}>
          <p className="sch-hint">Vertraulich und kostenlos. Erste Ansprechperson bei schulischen Fragen ist deine Klassenleitung.</p>
          <ul className="si-help">
            {SCHOOL.help.map((h) => (
              <li key={h.title}>
                <div>
                  <strong>{h.title}</strong>
                  <span>
                    {h.who} · {h.where}
                  </span>
                </div>
                {h.tel && (
                  <a className="sch-icon" href={h.tel} aria-label={`${h.title} anrufen`}>
                    <Icon name="phone" size={16} />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Section>

        <Section id="leitung" title="Schulleitung" icon="settings" open={more} onToggle={toggle}>
          <dl className="si-hours">
            {SCHOOL.leadership.map(([r, n]) => (
              <div key={r}>
                <dt>{r}</dt>
                <dd>{n}</dd>
              </div>
            ))}
          </dl>
        </Section>
      </div>
      <p className="si-source">Quelle: rwf-fos.de, Schulhandbuch und fpA-Handbuch 2026/27. Ferien laut Kultusministerium Bayern. Angaben ohne Gewähr.</p>
    </section>
  )
}

function Section({ id, title, icon, open, onToggle, children }: { id: string; title: string; icon: string; open: string | null; onToggle: (id: string) => void; children: ReactNode }) {
  const on = open === id
  return (
    <div className={`si-sec ${on ? 'on' : ''}`}>
      <button type="button" className="si-sec-head" aria-expanded={on} onClick={() => onToggle(id)}>
        <span className="si-sec-ico">
          <Icon name={icon} size={17} />
        </span>
        <span className="si-sec-title">{title}</span>
        <Icon name="next" size={15} className="si-sec-chev" />
      </button>
      {on && <div className="si-sec-body">{children}</div>}
    </div>
  )
}
