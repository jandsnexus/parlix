import type { Category, Language, LangId, ModuleId } from './types'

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
  { id: 'basics', name: 'Begrüßung & Basics', icon: 'wave' },
  { id: 'people', name: 'Menschen & Familie', icon: 'users' },
  { id: 'daily', name: 'Alltag', icon: 'home' },
  { id: 'verbs', name: 'Wichtige Verben', icon: 'bolt' },
  { id: 'numbers', name: 'Zahlen', icon: 'hash' },
  { id: 'adj', name: 'Eigenschaften', icon: 'sparkle' },
]

export const MODULES: { id: ModuleId; name: string; short: string; desc: string; icon: string }[] = [
  { id: 'vocab', name: 'Vokabeln', short: 'Vokabeln', desc: 'Karteikarten, Spaced Repetition und eigene Wortlisten', icon: 'cards' },
  { id: 'grammar', name: 'Grammar Lab', short: 'Grammatik', desc: 'Regeln, Konjugationen, Satzbau und Sprechübungen', icon: 'flask' },
  { id: 'builder', name: 'Sentence Builder', short: 'Sätze', desc: 'Sätze bauen, Wörter kombinieren, Fehler erkennen', icon: 'blocks' },
  { id: 'progress', name: 'Progress', short: 'Progress', desc: 'Statistik, Wiederholungen und erreichte Lernziele', icon: 'chart' },
  { id: 'coach', name: 'Language Coach', short: 'Coach', desc: 'Dein Tagesplan, Sprech-Challenges und Erklärungen', icon: 'coach' },
]
