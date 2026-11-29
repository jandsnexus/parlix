export type LangId = 'fusha' | 'fr' | 'darija'
export type ThemeId = 'de' | LangId
export type ModuleId = 'vocab' | 'grammar' | 'builder' | 'progress' | 'coach'

export interface Language {
  id: LangId
  name: string
  native: string
  short: string
  tagline: string
  rtl: boolean
  /** BCP-47 Code für Sprachausgabe und Spracherkennung */
  speechLang: string
  /** Hat die Sprache eine Umschrift (Transliteration)? */
  hasTranslit: boolean
}

/** Ein Wort / eine Karteikarte */
export interface Word {
  id: string
  cat: string
  de: string
  t: string
  tr?: string
  note?: string
  custom?: boolean
}

export interface Category {
  id: string
  name: string
  icon: string
}

export interface Token {
  t: string
  tr?: string
}

export interface ConjRow {
  person: string
  t: string
  tr?: string
}

export interface Question {
  q: string
  options: string[]
  answer: number
  explain: string
}

export interface GrammarTopic {
  id: string
  title: string
  level: 'A1' | 'A2' | 'B1'
  summary: string
  rule: string[]
  table?: { title: string; rows: ConjRow[] }
  examples: { t: string; tr?: string; de: string }[]
  speak: { t: string; tr?: string; de: string }[]
  quiz: Question[]
}

export interface BuildSentence {
  id: string
  de: string
  tokens: Token[]
}

export interface ErrorSentence {
  id: string
  tokens: Token[]
  wrong: number
  fix: Token
  /** Optional: der komplette korrigierte Satz, falls er sich nicht Wort für Wort ergibt */
  full?: Token
  de: string
  explain: string
}

export interface CombineVerb {
  id: string
  de: string
  forms: Token[]
  objects: { t: string; tr?: string; de: string }[]
}

export interface Explanation {
  q: string
  a: string
}

export interface LanguagePack {
  words: Word[]
  grammar: GrammarTopic[]
  build: BuildSentence[]
  distractors: Token[]
  errors: ErrorSentence[]
  combine: CombineVerb[]
  explanations: Explanation[]
}
