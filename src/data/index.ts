import type { LangId, LanguagePack } from './types'
import { parseWords } from './languages'
import fusha from './fusha'
import fr from './fr'
import darija from './darija'
import * as xFusha from './extra-fusha'
import * as xFr1 from './extra-fr'
import * as xFr2 from './extra-fr2'
import * as xDarija from './extra-darija'
import wFusha from './words-fusha'
import wFr from './words-fr'
import wDarija from './words-darija'

type Base = Omit<LanguagePack, 'dialogues' | 'words'>
type Extra = Omit<LanguagePack, 'words'>

const LEVEL_ORDER = { A1: 0, A2: 1, B1: 2 }

function merge(base: Base, extra: Extra, raw: string): LanguagePack {
  return {
    words: parseWords(raw),
    grammar: [...base.grammar, ...extra.grammar].sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]),
    build: [...base.build, ...extra.build],
    distractors: [...base.distractors, ...extra.distractors].filter((d, i, arr) => arr.findIndex((x) => x.t === d.t) === i),
    errors: [...base.errors, ...extra.errors],
    combine: [...base.combine, ...extra.combine],
    explanations: [...base.explanations, ...extra.explanations],
    dialogues: extra.dialogues,
  }
}

const xFr = {
  grammar: [...xFr1.grammar, ...xFr2.grammar],
  build: [...xFr1.build, ...xFr2.build],
  distractors: [...xFr1.distractors, ...xFr2.distractors],
  errors: [...xFr1.errors, ...xFr2.errors],
  combine: xFr1.combine,
  explanations: [...xFr1.explanations, ...xFr2.explanations],
  dialogues: [...xFr1.dialogues, ...xFr2.dialogues],
}

export const PACKS: Record<LangId, LanguagePack> = {
  fusha: merge(fusha, xFusha, wFusha),
  fr: merge(fr, xFr, wFr),
  darija: merge(darija, xDarija, wDarija),
}

export * from './types'
export * from './languages'
export { ROOTS, PATTERNS, VERB_FORMS } from './roots'
