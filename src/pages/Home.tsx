import { LANG_ORDER, LANGUAGES, MODULES, MODULE_COLOR } from '../data'
import { Icon } from '../components/Icon'
import { Sphere } from '../components/Sphere'
import { openModes } from '../components/ModeMenu'
import { href } from '../lib/router'
import { langProgress, streak, todayLog, useStore } from '../lib/store'

const GREETING = { fusha: 'مَرْحَبًا', fr: 'Bonjour', darija: 'سلام' }

function greeting(d = new Date()) {
  const h = d.getHours()
  if (h < 5) return 'Gute Nacht'
  if (h < 11) return 'Guten Morgen'
  if (h < 17) return 'Guten Tag'
  if (h < 22) return 'Guten Abend'
  return 'Gute Nacht'
}

export default function Home() {
  const { state } = useStore()
  const last = state.settings.lastLang
  const lastLang = last ? LANGUAGES[last] : null
  const date = new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
  const xpToday = LANG_ORDER.reduce((sum, id) => sum + todayLog(state.langs[id]).xp, 0)

  return (
    <div className="page home">
      <section className="home-hero">
        <button type="button" className="home-orb" aria-label="Parlix – Bereich wählen" aria-haspopup="dialog" onClick={(e) => openModes(e.currentTarget)}>
          <Sphere detail="letters" label="Parlix" />
        </button>
        <div className="home-greet">
          <p className="home-date">{date}</p>
          <h1>{greeting()}</h1>
          <div className="home-meta">
            <span>
              <Icon name="bolt" size={15} /> {xpToday} XP heute
            </span>
          </div>
          {lastLang && (
            <a className={`btn btn-primary btn-lg home-continue theme-${lastLang.id}`} href={href({ lang: lastLang.id })}>
              Weiter mit {lastLang.name}
              <Icon name="next" size={18} />
            </a>
          )}
        </div>
      </section>

      <section aria-labelledby="langs-h">
        <h2 id="langs-h" className="section-title">
          Deine Sprachen
        </h2>
        <div className="lang-cards">
          {LANG_ORDER.map((id) => {
            const l = LANGUAGES[id]
            const s = state.langs[id]
            const p = langProgress(id, s)
            const st = streak(s)
            return (
              <a key={id} href={href({ lang: id })} className={`lang-card theme-${id}`}>
                <div className="lang-card-top">
                  <span className="lang-card-badge">{l.short}</span>
                  <span className={`lang-card-native ${l.rtl ? 'ar' : ''}`} dir={l.rtl ? 'rtl' : 'ltr'}>
                    {GREETING[id]}
                  </span>
                </div>
                <h3>{l.name}</h3>
                <p className="lang-card-sub">{l.tagline}</p>
                <div className="bar" aria-label={`Fortschritt ${p} Prozent`}>
                  <span style={{ width: `${Math.max(p, 2)}%` }} />
                </div>
                <div className="lang-card-foot">
                  <span>{p} % gelernt</span>
                  <span className="row-gap">
                    <Icon name="fire" size={16} /> {st} {st === 1 ? 'Tag' : 'Tage'}
                  </span>
                </div>
                <span className="lang-card-cta">
                  Loslegen <Icon name="next" size={16} />
                </span>
              </a>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="mods-h">
        <h2 id="mods-h" className="section-title">
          Module
        </h2>
        <div className="module-list">
          {MODULES.map((m, i) => (
            <div key={m.id} className="module-line" style={{ ['--mc' as string]: `var(--c${MODULE_COLOR[m.id]}, var(--c1))` }}>
              <span className="module-num">0{i + 1}</span>
              <span className="module-icon">
                <Icon name={m.icon} size={22} />
              </span>
              <div>
                <h3>
                  {m.name}
                  {m.id === 'roots' && <span className="badge badge-inline">nur Fuṣḥā</span>}
                </h3>
                <p className="muted">{m.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
