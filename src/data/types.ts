export type LangId = 'fusha' | 'fr' | 'darija'
export type ThemeId = 'de' | LangId
export type ModuleId = 'vocab' | 'grammar' | 'builder' | 'roots' | 'progress' | 'coach'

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
  level: 'A1' | 'A2' | 'B1'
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

export interface DialogueLine {
  /** them = Gesprächspartner (wird vorgelesen), you = du sprichst */
  who: 'them' | 'you'
  t: string
  tr?: string
  de: string
}

export interface Dialogue {
  id: string
  title: string
  level: 'A1' | 'A2' | 'B1'
  situation: string
  lines: DialogueLine[]
}

export interface RootWord {
  t: string
  tr: string
  de: string
  /** Muster (Wazn), z. B. fāʿil */
  p?: string
}

export interface Root {
  id: string
  /** Wurzelbuchstaben mit Bindestrich, z. B. ك-ت-ب */
  r: string
  tr: string
  meaning: string
  words: RootWord[]
}

export interface Pattern {
  id: string
  t: string
  tr: string
  meaning: string
  examples: RootWord[]
}

export interface VerbForm {
  n: string
  past: string
  present: string
  masdar: string
  tr: string
  meaning: string
  example: RootWord
}

export interface LanguagePack {
  words: Word[]
  dialogues: Dialogue[]
  grammar: GrammarTopic[]
  build: BuildSentence[]
  distractors: Token[]
  errors: ErrorSentence[]
  combine: CombineVerb[]
  explanations: Explanation[]
}
