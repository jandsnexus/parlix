import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { LangId, Word } from '../data'
import { CATEGORIES, LANG_ORDER, PACKS } from '../data'
import type { Grade, SrsCard } from './srs'
import { isDue, isSolid, review } from './srs'
import { addDays, todayStr } from './util'

export interface DayLog {
  reviews: number
  correct: number
  speaking: number
  grammar: number
  sentences: number
  newCards: number
  roots: number
  dialogues: number
  xp: number
}

export interface WordList {
  id: string
  name: string
  wordIds: string[]
}

export interface LangState {
  cards: Record<string, SrsCard>
  custom: Word[]
  lists: WordList[]
  grammar: Record<string, { best: number; attempts: number; done: boolean }>
  history: Record<string, DayLog>
  /** Wurzeln: 1 = entdeckt, jeder richtige Quiz-Treffer +1 */
  roots: Record<string, number>
  /** Dialoge: wie oft durchgespielt */
  dialogues: Record<string, number>
}

export interface Settings {
  dailyGoal: number
  showTranslit: boolean
  rate: number
  autoPlay: boolean
  newPerDay: number
  lastLang?: LangId
}

export interface AppState {
  version: 1
  langs: Record<LangId, LangState>
  settings: Settings
}

const KEY = 'parlix:v1'

function emptyLang(): LangState {
  return { cards: {}, custom: [], lists: [], grammar: {}, history: {}, roots: {}, dialogues: {} }
}

function emptyDay(): DayLog {
  return { reviews: 0, correct: 0, speaking: 0, grammar: 0, sentences: 0, newCards: 0, roots: 0, dialogues: 0, xp: 0 }
}

const DEFAULT_SETTINGS: Settings = { dailyGoal: 30, showTranslit: true, rate: 0.9, autoPlay: true, newPerDay: 10 }

function initial(): AppState {
  const base: AppState = {
    version: 1,
    langs: { fusha: emptyLang(), fr: emptyLang(), darija: emptyLang() },
    settings: DEFAULT_SETTINGS,
  }
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return base
    const parsed = JSON.parse(raw) as Partial<AppState>
    for (const id of LANG_ORDER) {
      base.langs[id] = { ...emptyLang(), ...(parsed.langs?.[id] ?? {}) }
    }
    base.settings = { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) }
    return base
  } catch {
    return base
  }
}

export type ActivityKind = 'review' | 'speaking' | 'grammar' | 'sentence' | 'root' | 'dialogue'

interface StoreApi {
  state: AppState
  updateLang: (lang: LangId, fn: (s: LangState) => LangState) => void
  updateSettings: (patch: Partial<Settings>) => void
  rateCard: (lang: LangId, wordId: string, grade: Grade) => void
  logActivity: (lang: LangId, kind: ActivityKind, opts?: { correct?: boolean; xp?: number }) => void
  resetLang: (lang: LangId) => void
}

const Ctx = createContext<StoreApi | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initial)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* Speicher voll oder deaktiviert – App läuft trotzdem weiter */
    }
  }, [state])

  const updateLang = useCallback((lang: LangId, fn: (s: LangState) => LangState) => {
    setState((prev) => ({ ...prev, langs: { ...prev.langs, [lang]: fn(prev.langs[lang]) } }))
  }, [])

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
  }, [])

  const logActivity = useCallback(
    (lang: LangId, kind: ActivityKind, opts: { correct?: boolean; xp?: number } = {}) => {
      const day = todayStr()
      updateLang(lang, (s) => {
        const d = { ...emptyDay(), ...(s.history[day] ?? {}) }
        const ok = opts.correct ?? true
        if (kind === 'review') {
          d.reviews += 1
          if (ok) d.correct += 1
        }
        if (kind === 'speaking') d.speaking += 1
        if (kind === 'grammar') {
          d.grammar += 1
          if (ok) d.correct += 1
        }
        if (kind === 'sentence') d.sentences += 1
        if (kind === 'root') {
          d.roots = (d.roots ?? 0) + 1
          if (ok) d.correct += 1
        }
        if (kind === 'dialogue') d.dialogues = (d.dialogues ?? 0) + 1
        const xpBase = kind === 'review' ? 1 : kind === 'sentence' ? 3 : kind === 'dialogue' ? 5 : 2
        d.xp += opts.xp ?? (ok ? xpBase + (kind === 'review' ? 1 : 0) : 1)
        return { ...s, history: { ...s.history, [day]: d } }
      })
    },
    [updateLang],
  )

  const rateCard = useCallback(
    (lang: LangId, wordId: string, grade: Grade) => {
      const day = todayStr()
      updateLang(lang, (s) => {
        const isNew = !s.cards[wordId]
        const history = isNew
          ? { ...s.history, [day]: { ...emptyDay(), ...s.history[day], newCards: (s.history[day]?.newCards ?? 0) + 1 } }
          : s.history
        return { ...s, history, cards: { ...s.cards, [wordId]: review(s.cards[wordId], grade) } }
      })
      logActivity(lang, 'review', { correct: grade > 0 })
    },
    [updateLang, logActivity],
  )

  const resetLang = useCallback((lang: LangId) => updateLang(lang, () => emptyLang()), [updateLang])

  const api = useMemo(
    () => ({ state, updateLang, updateSettings, rateCard, logActivity, resetLang }),
    [state, updateLang, updateSettings, rateCard, logActivity, resetLang],
  )
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useStore(): StoreApi {
  const c = useContext(Ctx)
  if (!c) throw new Error('StoreProvider fehlt')
  return c
}

/* ---------- abgeleitete Werte ---------- */

export function allWords(lang: LangId, s: LangState): Word[] {
  return [...PACKS[lang].words, ...s.custom]
}

export function dueWords(lang: LangId, s: LangState): Word[] {
  const today = todayStr()
  return allWords(lang, s).filter((w) => isDue(s.cards[w.id], today))
}

export function newWords(lang: LangId, s: LangState, limit: number): Word[] {
  const left = Math.max(0, limit - (todayLog(s).newCards ?? 0))
  const rank = (cat: string) => {
    const c = CATEGORIES.find((x) => x.id === cat)
    return c ? { A1: 0, A2: 1, B1: 2 }[c.level] : 3
  }
  return allWords(lang, s)
    .filter((w) => !s.cards[w.id])
    .map((w, i) => ({ w, i }))
    .sort((a, b) => rank(a.w.cat) - rank(b.w.cat) || a.i - b.i)
    .map((x) => x.w)
    .slice(0, left)
}

export function streak(s: LangState): number {
  let n = 0
  let day = todayStr()
  if (!s.history[day]?.xp) day = addDays(day, -1)
  while (s.history[day]?.xp) {
    n += 1
    day = addDays(day, -1)
  }
  return n
}

export function totals(s: LangState) {
  const t = emptyDay()
  for (const d of Object.values(s.history)) {
    t.reviews += d.reviews
    t.correct += d.correct
    t.speaking += d.speaking
    t.grammar += d.grammar
    t.sentences += d.sentences
    t.newCards += d.newCards ?? 0
    t.roots += d.roots ?? 0
    t.dialogues += d.dialogues ?? 0
    t.xp += d.xp
  }
  return t
}

export function todayLog(s: LangState): DayLog {
  return { ...emptyDay(), ...(s.history[todayStr()] ?? {}) }
}

export function wordStats(lang: LangId, s: LangState) {
  const words = allWords(lang, s)
  let seen = 0
  let solid = 0
  for (const w of words) {
    const c = s.cards[w.id]
    if (c) seen += 1
    if (isSolid(c)) solid += 1
  }
  return { total: words.length, seen, solid, due: dueWords(lang, s).length }
}

export function langProgress(lang: LangId, s: LangState): number {
  const ws = wordStats(lang, s)
  const g = PACKS[lang].grammar
  const gDone = g.filter((t) => s.grammar[t.id]?.done).length
  const seenPart = ws.total ? (ws.seen * 0.4 + ws.solid * 0.6) / ws.total : 0
  return Math.round((seenPart * 0.65 + (gDone / g.length) * 0.35) * 100)
}
