import { LANG_ORDER, LANGUAGES, MODULES } from '../data'
import { Icon } from '../components/Icon'
import { SphereMark } from '../components/SphereMark'
import { href } from '../lib/router'
import { langProgress, streak, useStore } from '../lib/store'

const GREETING = { fusha: 'مَرْحَبًا', fr: 'Bonjour', darija: 'سلام' }

export default function Home() {
  const { state } = useStore()

  return (
    <div className="page home">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Dein Sprachlabor</p>
          <h1>
            Sprich zuerst.
            <br />
            <span className="accent-text">Der Rest folgt.</span>
          </h1>
          <p className="lead">
            Parlix kommt von <em>parler</em> – sprechen. Du lernst Vokabeln, Grammatik und Sätze so, dass du sie laut sagen kannst. Lesen und Schreiben laufen im
            Hintergrund mit.
          </p>
          <p className="muted">Wähle oben oder hier eine Sprache, um loszulegen.</p>
        </div>
        <div className="hero-art">
          <SphereMark size={320} nodes={150} animate rings />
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
          Fünf Module, ein Ziel: sprechen
        </h2>
        <div className="module-list">
          {MODULES.map((m, i) => (
            <div key={m.id} className="module-line">
              <span className="module-num">0{i + 1}</span>
              <span className="module-icon">
                <Icon name={m.icon} size={22} />
              </span>
              <div>
                <h3>{m.name}</h3>
                <p className="muted">{m.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
