import { useState } from 'react'
import type { LangId } from '../data/types'
import { LANG_ORDER, LANGUAGES } from '../data/languages'
import { href } from '../lib/router'
import { openModes } from './ModeMenu'
import { canRecognize, canSpeak, voiceName } from '../lib/speech'
import { useStore } from '../lib/store'
import { Icon } from './Icon'
import { Sphere } from './Sphere'

export function LangHeader({ lang }: { lang: LangId | null }) {
  const [open, setOpen] = useState(false)
  const { state, updateSettings } = useStore()
  const s = state.settings

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button type="button" className="brand" onClick={(e) => openModes(e.currentTarget.querySelector('.brand-orb'))} aria-label="Parlix – Bereich wählen" aria-haspopup="dialog">
          <span className="brand-orb">
            <Sphere detail="mini" rings={false} radius={0.44} spin={0.6} label="Parlix" />
          </span>
          <span className="brand-word">PARLIX</span>
        </button>

        <nav className="lang-switch" aria-label="Sprache wählen">
          <a className={`lang-pill ${lang === null ? 'active' : ''}`} href={href({})} data-theme-pill="de">
            <span className="lang-dot" />
            Deutsch
          </a>
          {LANG_ORDER.map((id) => (
            <a key={id} className={`lang-pill ${lang === id ? 'active' : ''}`} href={href({ lang: id })} data-theme-pill={id}>
              <span className="lang-dot" />
              {LANGUAGES[id].name}
            </a>
          ))}
        </nav>

          <button type="button" className="icon-btn" aria-label="Einstellungen" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <Icon name="settings" />
          </button>
      </div>

      {open && (
        <div className="settings-panel" role="dialog" aria-label="Einstellungen">
          <label className="setting">
            <span>Umschrift (Transliteration) anzeigen</span>
            <input type="checkbox" checked={s.showTranslit} onChange={(e) => updateSettings({ showTranslit: e.target.checked })} />
          </label>
          <label className="setting">
            <span>Karten automatisch vorlesen</span>
            <input type="checkbox" checked={s.autoPlay} onChange={(e) => updateSettings({ autoPlay: e.target.checked })} />
          </label>
          <label className="setting">
            <span>Sprechtempo: {s.rate.toFixed(1)}×</span>
            <input type="range" min={0.5} max={1.2} step={0.1} value={s.rate} onChange={(e) => updateSettings({ rate: Number(e.target.value) })} />
          </label>
          <label className="setting">
            <span>Tagesziel: {s.dailyGoal} XP</span>
            <input type="range" min={10} max={100} step={5} value={s.dailyGoal} onChange={(e) => updateSettings({ dailyGoal: Number(e.target.value) })} />
          </label>
          <label className="setting">
            <span>Neue Wörter pro Tag: {s.newPerDay}</span>
            <input type="range" min={3} max={30} step={1} value={s.newPerDay} onChange={(e) => updateSettings({ newPerDay: Number(e.target.value) })} />
          </label>
          <div className="voice-status">
            <strong>Sprechen auf diesem Gerät</strong>
            {LANG_ORDER.map((id) => {
              const v = canSpeak() ? voiceName(LANGUAGES[id].speechLang) : null
              return (
                <span key={id} className={v ? 'ok' : 'missing'}>
                  {LANGUAGES[id].name}: {v ? `Stimme „${v}“` : 'keine Stimme installiert'}
                </span>
              )
            })}
            <span className={canRecognize() ? 'ok' : 'missing'}>
              Spracherkennung: {canRecognize() ? 'verfügbar' : 'nicht verfügbar – nutze Chrome oder Edge'}
            </span>
          </div>
          <div className="row-gap wrap">
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
              Schließen
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setOpen(false)
                window.dispatchEvent(new Event('parlix:lock'))
              }}
            >
              <Icon name="logout" size={16} /> Sprachen sperren
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
