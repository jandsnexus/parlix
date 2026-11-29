import type { LangId, LanguagePack } from './types'
import fusha from './fusha'
import fr from './fr'
import darija from './darija'

export const PACKS: Record<LangId, LanguagePack> = { fusha, fr, darija }

export * from './types'
export * from './languages'
