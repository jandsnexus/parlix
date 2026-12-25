import { nhref } from '../lib/router'
import { noten, useNoten } from '../lib/noten'
import { Icon } from './Icon'
import { Sphere } from './Sphere'

/** Kopfzeile */
export function Header() {
  const nst = useNoten()
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href={nhref()} aria-label="Parlix – zur Übersicht">
          <span className="brand-orb">
            <Sphere detail="mini" rings={false} radius={0.44} spin={0.6} label="Parlix" />
          </span>
          {nst.school.student ? (
            <span className="brand-id">
              <span className="brand-word small">PARLIX</span>
              <span className="brand-name">{nst.school.student}</span>
            </span>
          ) : (
            <span className="brand-word">PARLIX</span>
          )}
        </a>
        <div className="lang-switch period-switch">
          <span className="lang-pill active" data-theme-pill="noten">
            <span className="lang-dot" />
            Schule
          </span>
          <label className="period-select">
            <span className="sr-only">Halbjahr wählen</span>
            <select value={nst.activePeriod} onChange={(e) => noten.setActive(e.target.value)}>
              {nst.periods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <a className="icon-btn" aria-label="Noten-Einstellungen" href={nhref('einstellungen')}>
          <Icon name="settings" />
        </a>
      </div>
    </header>
  )
}
