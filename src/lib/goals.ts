import type { LangId } from '../data'
import { PACKS } from '../data'
import type { LangState } from './store'
import { streak, totals, wordStats } from './store'

export interface Achievement {
  id: string
  title: string
  desc: string
  icon: string
  current: number
  target: number
}

export function achievements(lang: LangId, s: LangState): Achievement[] {
  const t = totals(s)
  const ws = wordStats(lang, s)
  const g = PACKS[lang].grammar
  const gDone = g.filter((x) => s.grammar[x.id]?.done).length
  const st = streak(s)
  return [
    { id: 'first', title: 'Erste Schritte', desc: '10 Karten wiederholt', icon: 'cards', current: t.reviews, target: 10 },
    { id: 'voice', title: 'Erste Worte', desc: '10 Mal laut gesprochen', icon: 'mic', current: t.speaking, target: 10 },
    { id: 'solid10', title: 'Fester Wortschatz', desc: '10 Wörter gefestigt', icon: 'star', current: ws.solid, target: 10 },
    { id: 'grammar3', title: 'Grammatik-Tüftler', desc: '3 Grammatik-Themen geschafft', icon: 'flask', current: gDone, target: 3 },
    { id: 'builder10', title: 'Satzbauer', desc: '10 Sätze gebaut', icon: 'blocks', current: t.sentences, target: 10 },
    { id: 'streak3', title: 'Dranbleiber', desc: '3 Tage in Folge gelernt', icon: 'fire', current: st, target: 3 },
    { id: 'speaker50', title: 'Plaudertasche', desc: '50 Mal laut gesprochen', icon: 'mic', current: t.speaking, target: 50 },
    { id: 'streak7', title: 'Eine Woche am Stück', desc: '7 Tage Serie', icon: 'fire', current: st, target: 7 },
    { id: 'allgrammar', title: 'Grammar Lab komplett', desc: `Alle ${g.length} Themen geschafft`, icon: 'target', current: gDone, target: g.length },
    { id: 'allwords', title: 'Alle Basiswörter', desc: `Alle ${ws.total} Wörter gefestigt`, icon: 'globe', current: ws.solid, target: ws.total },
  ]
}
