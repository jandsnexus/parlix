import type { Category, Language, LangId, ModuleId, Word } from './types'

export const LANGUAGES: Record<LangId, Language> = {
  fusha: {
    id: 'fusha',
    name: 'Fuṣḥā',
    native: 'الفُصْحَى',
    short: 'MSA',
    tagline: 'Hocharabisch – verstanden von Marokko bis Oman',
    rtl: true,
    speechLang: 'ar-SA',
    hasTranslit: true,
  },
  fr: {
    id: 'fr',
    name: 'Französisch',
    native: 'Français',
    short: 'FR',
    tagline: 'Die Sprache von Paris, Montréal und Dakar',
    rtl: false,
    speechLang: 'fr-FR',
    hasTranslit: false,
  },
  darija: {
    id: 'darija',
    name: 'Darija',
    native: 'الدارجة',
    short: 'MA',
    tagline: 'Marokkanisches Arabisch – so spricht man auf der Straße',
    rtl: true,
    speechLang: 'ar-MA',
    hasTranslit: true,
  },
}

export const LANG_ORDER: LangId[] = ['fusha', 'fr', 'darija']

export const PERSONS = ['ich', 'du', 'er', 'sie', 'wir', 'ihr', 'sie (Pl.)']

export const CATEGORIES: Category[] = [
  { id: 'basics', name: 'Begrüßung & Höflichkeit', icon: 'wave', level: 'A1' },
  { id: 'people', name: 'Menschen & Familie', icon: 'users', level: 'A1' },
  { id: 'daily', name: 'Zuhause & Alltag', icon: 'home', level: 'A1' },
  { id: 'food', name: 'Essen & Trinken', icon: 'cup', level: 'A1' },
  { id: 'verbs', name: 'Wichtige Verben', icon: 'bolt', level: 'A1' },
  { id: 'numbers', name: 'Zahlen', icon: 'hash', level: 'A1' },
  { id: 'time', name: 'Zeit & Kalender', icon: 'clock', level: 'A1' },
  { id: 'adj', name: 'Eigenschaften', icon: 'sparkle', level: 'A1' },
  { id: 'colors', name: 'Farben', icon: 'palette', level: 'A1' },
  { id: 'questions', name: 'Fragewörter & kleine Wörter', icon: 'help', level: 'A1' },
  { id: 'verbs2', name: 'Mehr Verben', icon: 'bolt', level: 'A2' },
  { id: 'city', name: 'Stadt & Unterwegs', icon: 'map', level: 'A2' },
  { id: 'body', name: 'Körper & Gesundheit', icon: 'heart', level: 'A2' },
  { id: 'work', name: 'Lernen & Arbeit', icon: 'book', level: 'A2' },
  { id: 'feelings', name: 'Gefühle & Meinung', icon: 'smile', level: 'A2' },
  { id: 'nature', name: 'Natur & Wetter', icon: 'sun', level: 'A2' },
  { id: 'phrases', name: 'Sätze für jeden Tag', icon: 'chat', level: 'A1' },
  { id: 'shopping', name: 'Restaurant & Einkaufen', icon: 'cup', level: 'A2' },
  { id: 'travel', name: 'Reisen & Wohnen', icon: 'map', level: 'A2' },
  { id: 'timeexp', name: 'Zeitangaben', icon: 'clock', level: 'A2' },
  { id: 'connectors', name: 'Verbindungswörter', icon: 'blocks', level: 'B1' },
  { id: 'verbs3', name: 'Verben für Fortgeschrittene', icon: 'bolt', level: 'B1' },
  { id: 'expressions', name: 'Redewendungen', icon: 'sparkle', level: 'B1' },
]

export const MODULES: { id: ModuleId; name: string; short: string; desc: string; icon: string }[] = [
  { id: 'vocab', name: 'Vokabeln', short: 'Vokabeln', desc: 'Karteikarten, Spaced Repetition und eigene Wortlisten', icon: 'cards' },
  { id: 'grammar', name: 'Grammar Lab', short: 'Grammatik', desc: 'Regeln, Konjugationen, Satzbau und Sprechübungen', icon: 'flask' },
  { id: 'builder', name: 'Sentence Builder', short: 'Sätze', desc: 'Sätze bauen, Wörter kombinieren, Fehler erkennen', icon: 'blocks' },
  { id: 'roots', name: 'Wurzeln', short: 'Wurzeln', desc: 'Wurzeln, Muster und Verbstämme – das Bauprinzip des Arabischen', icon: 'roots' },
  { id: 'progress', name: 'Progress', short: 'Progress', desc: 'Statistik, Wiederholungen und erreichte Lernziele', icon: 'chart' },
  { id: 'coach', name: 'Language Coach', short: 'Coach', desc: 'Dein Tagesplan, Sprech-Challenges und Erklärungen', icon: 'coach' },
]

/** Module, die eine Sprache anbietet (Wurzeln nur für Fuṣḥā) */
export function modulesFor(lang: LangId) {
  return MODULES.filter((m) => m.id !== 'roots' || lang === 'fusha')
}

/** Wörter im kompakten Format einlesen: „# kategorie“ und dann „Deutsch | Ziel | Umschrift | Hinweis“ */
export function parseWords(raw: string): Word[] {
  const out: Word[] = []
  let cat = ''
  let i = 0
  for (const line0 of raw.split('\n')) {
    const line = line0.trim()
    if (!line) continue
    if (line.startsWith('#')) {
      cat = line.slice(1).trim()
      i = 0
      continue
    }
    const [de, t, tr, note] = line.split('|').map((x) => x.trim())
    i += 1
    out.push({ id: `${cat}-${i}`, cat, de, t, tr: tr || undefined, note: note || undefined })
  }
  return out
}

/** Farbton (--c1 … --c6) je Modul */
export const MODULE_COLOR: Record<ModuleId, number> = { vocab: 1, grammar: 2, builder: 3, roots: 6, progress: 4, coach: 5 }
