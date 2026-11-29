import { useMemo, useState } from 'react'
import type { Language } from '../data'
import { Icon } from './Icon'
import { SpeakPractice } from './Speech'
import type { FrObj, Neg, Person, QType, Tense } from '../lib/fr-conj'
import { NEGS, PERSONS, QTYPES, TENSES, VERBS, buildSentence, conjugationTable } from '../lib/fr-conj'
import { useStore } from '../lib/store'
import { pick, uid } from '../lib/util'

/** Satz-Labor: frei französische Sätze bilden – Parlix konjugiert und prüft die Grammatik. */
export function SentenceLab({ lang }: { lang: Language }) {
  const { updateLang, logActivity } = useStore()
  const [person, setPerson] = useState<Person>('je')
  const [verbInf, setVerbInf] = useState('parler')
  const [tense, setTense] = useState<Tense>('pres')
  const [neg, setNeg] = useState<Neg>('none')
  const [q, setQ] = useState<QType>('statement')
  const [objIdx, setObjIdx] = useState(1)
  const [fem, setFem] = useState(false)
  const [showTable, setShowTable] = useState(false)
  const [saved, setSaved] = useState(false)

  const verb = VERBS.find((v) => v.inf === verbInf) ?? VERBS[0]
  const obj: FrObj = verb.objects[Math.min(objIdx, verb.objects.length - 1)]
  const res = useMemo(() => buildSentence({ verb, person, tense, neg, q, fem, obj }), [verb, person, tense, neg, q, fem, obj])
  const tenseInfo = TENSES.find((t) => t.id === tense)!
  const personDe = PERSONS.find((p) => p.id === person)!.de
  const negInfo = NEGS.find((n) => n.id === neg)!
  const femRelevant = ['je', 'tu', 'nous', 'vous'].includes(person) && ((tense === 'pc' && verb.aux === 'être') || obj.adj)

  const gloss = [personDe, `${verb.de} (${tenseInfo.name})`, neg !== 'none' ? negInfo.de : null, obj.t ? obj.de : null].filter(Boolean).join(' · ')

  const rules: string[] = [tenseInfo.de]
  if (tense === 'pc') {
    rules.push(
      verb.aux === 'être'
        ? `Passé composé mit être (${verb.refl ? 'reflexives Verb' : 'Bewegung/Zustandsänderung'}) – das Partizip passt sich an das Subjekt an.`
        : 'Passé composé mit avoir + Partizip – keine Angleichung an das Subjekt.',
    )
  }
  if (tense === 'fp') rules.push('Futur proche = aller (konjugiert) + Infinitiv.')
  if (verb.refl) rules.push('Reflexives Verb: me, te, se, nous, vous, se stehen direkt vor dem (Hilfs-)Verb.')
  if (neg !== 'none') {
    rules.push(`${negInfo.fr} umschließt das konjugierte Verb${tense === 'pc' ? ' (also das Hilfsverb)' : tense === 'fp' ? ' (also „aller“)' : ''}.`)
    if (obj.neg && obj.t) rules.push('Nach der Verneinung werden un, une, du, de la, des zu „de“ (vor Vokal: d’).')
  }
  if (obj.adv && (tense === 'pc' || tense === 'fp')) rules.push(`Kurze Adverbien wie „${obj.t}“ stehen vor dem Partizip bzw. Infinitiv.`)
  if (obj.adj) rules.push('Das Adjektiv passt sich an das Subjekt an (weiblich + e, Plural + s).')
  if (/\b(j|n|m|t|s|qu)'/i.test(res.text.replace(obj.t, ''))) rules.push('Vor Vokal oder stummem h verkürzt sich je, ne, me, te, se, que zu j’, n’, m’, t’, s’, qu’.')
  if (q === 'inversion' && res.text.includes('-t-')) rules.push('Inversion: Endet das Verb auf Vokal, wird vor il/elle/on ein -t- eingeschoben.')
  if (q !== 'statement') rules.push(QTYPES.find((x) => x.id === q)!.de)
  if (res.note) rules.push(res.note)

  function random() {
    const vb = pick(VERBS)
    setVerbInf(vb.inf)
    setPerson(pick(PERSONS).id)
    setTense(pick(TENSES).id)
    setNeg(Math.random() < 0.6 ? 'none' : pick(NEGS.slice(1)).id)
    setQ(Math.random() < 0.6 ? 'statement' : pick(QTYPES.slice(1)).id)
    setObjIdx(1 + Math.floor(Math.random() * (vb.objects.length - 1)))
    setSaved(false)
  }

  function save() {
    const w = { id: uid('c'), cat: 'custom', de: gloss, t: res.text, custom: true }
    updateLang(lang.id, (s) => ({ ...s, custom: [...s.custom, w] }))
    setSaved(true)
  }

  const chip = <T extends string>(val: T, cur: T, set: (v: T) => void, label: string, title?: string) => (
    <button key={val} className={`chip-btn ${cur === val ? 'active' : ''}`} onClick={() => { set(val); setSaved(false) }} aria-pressed={cur === val} title={title}>
      {label}
    </button>
  )

  return (
    <section className="card builder lab">
      <p className="muted">Bau deinen eigenen Satz. Parlix konjugiert, setzt Verneinung und Frageform richtig und erklärt dir jede Regel.</p>

      <div className="lab-result" aria-live="polite">
        <p className="lab-sentence" lang="fr">
          {res.text}
        </p>
        <p className="muted small">{gloss}</p>
        <SpeakPractice key={res.text} lang={lang} t={res.text} compact onDone={(s) => s >= 0.6 && logActivity(lang.id, 'sentence', { xp: 2 })} />
        <div className="row-gap wrap">
          <button className="btn btn-ghost" onClick={random}>
            <Icon name="shuffle" size={16} /> Zufallssatz
          </button>
          <button className="btn btn-ghost" onClick={save} disabled={saved}>
            <Icon name={saved ? 'check' : 'plus'} size={16} /> {saved ? 'Als Karte gespeichert' : 'Als Karteikarte speichern'}
          </button>
        </div>
      </div>

      <div className="lab-peek" aria-hidden="true" lang="fr">
        {res.text}
      </div>

      <div className="combine-group">
        <span className="combine-label">Wer?</span>
        <div className="chip-row">{PERSONS.map((p) => chip(p.id, person, setPerson, p.id, p.de))}</div>
        {femRelevant && (
          <label className="fem-toggle">
            <input type="checkbox" checked={fem} onChange={(e) => setFem(e.target.checked)} /> weiblich ({person === 'je' ? 'ich bin eine Frau' : person === 'tu' ? 'du bist eine Frau' : 'nur Frauen'})
          </label>
        )}
      </div>

      <div className="combine-group">
        <label className="combine-label" htmlFor="lab-verb">
          Verb
        </label>
        <select
          id="lab-verb"
          className="lab-select"
          value={verbInf}
          onChange={(e) => {
            setVerbInf(e.target.value)
            setObjIdx(1)
            setSaved(false)
          }}
        >
          {(['A1', 'A2'] as const).map((lv) => (
            <optgroup key={lv} label={`Niveau ${lv}`}>
              {VERBS.filter((x) => x.level === lv)
                .slice()
                .sort((a, b) => a.inf.replace(/^se |^s'/, '').localeCompare(b.inf.replace(/^se |^s'/, ''), 'fr'))
                .map((x) => (
                  <option key={x.inf} value={x.inf}>
                    {x.inf} – {x.de}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </div>

      <div className="combine-group">
        <span className="combine-label">Zeit</span>
        <div className="chip-row">{TENSES.map((t) => chip(t.id, tense, setTense, t.name, t.de))}</div>
      </div>

      <div className="combine-group">
        <span className="combine-label">Verneinung</span>
        <div className="chip-row">{NEGS.map((n) => chip(n.id, neg, setNeg, n.id === 'none' ? 'keine' : n.fr, n.de))}</div>
      </div>

      <div className="combine-group">
        <span className="combine-label">Satzart</span>
        <div className="chip-row">{QTYPES.map((x) => chip(x.id, q, setQ, x.name, x.de))}</div>
      </div>

      <div className="combine-group">
        <span className="combine-label">Ergänzung</span>
        <div className="chip-row">
          {verb.objects.map((x, i) => (
            <button key={i} className={`chip-btn ${objIdx === i ? 'active' : ''}`} onClick={() => { setObjIdx(i); setSaved(false) }} aria-pressed={objIdx === i}>
              {x.t ? `${x.t} · ${x.de}` : 'ohne'}
            </button>
          ))}
        </div>
      </div>

      <div className="lab-rules">
        <p className="eyebrow">Warum der Satz so aussieht</p>
        <ul className="rule-list">
          {rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </div>

      <button className="btn btn-ghost" onClick={() => setShowTable((s) => !s)} aria-expanded={showTable}>
        <Icon name="list" size={16} /> {showTable ? 'Konjugation ausblenden' : `${verb.inf} im ${tenseInfo.name} – alle Formen`}
      </button>
      {showTable && (
        <table className="conj-table">
          <tbody>
            {conjugationTable(verb, tense, fem).map((r) => (
              <tr key={r.person}>
                <th scope="row">{r.person}</th>
                <td lang="fr">{r.form}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
