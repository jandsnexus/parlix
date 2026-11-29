import { addDays, todayStr } from './util'

/** Zustand einer Karteikarte im Spaced-Repetition-System (vereinfachtes SM-2) */
export interface SrsCard {
  ease: number
  interval: number
  reps: number
  due: string
  lapses: number
  seen: number
  correct: number
}

/** 0 = Nochmal, 1 = Schwer, 2 = Gut, 3 = Leicht */
export type Grade = 0 | 1 | 2 | 3

export const GRADE_LABELS: Record<Grade, string> = {
  0: 'Nochmal',
  1: 'Schwer',
  2: 'Gut',
  3: 'Leicht',
}

/** Ab diesem Intervall (Tage) gilt ein Wort als „gefestigt“ */
export const SOLID_DAYS = 7

export function newCard(): SrsCard {
  return { ease: 2.5, interval: 0, reps: 0, due: todayStr(), lapses: 0, seen: 0, correct: 0 }
}

export function review(card: SrsCard | undefined, grade: Grade, today = todayStr()): SrsCard {
  const c = { ...(card ?? newCard()) }
  c.seen += 1
  if (grade === 0) {
    c.reps = 0
    c.interval = 0
    c.lapses += 1
    c.ease = Math.max(1.3, c.ease - 0.2)
    c.due = today
    return c
  }
  c.correct += 1
  if (grade === 1) {
    c.interval = Math.max(1, Math.round(c.interval * 1.2))
    c.ease = Math.max(1.3, c.ease - 0.15)
  } else if (grade === 2) {
    c.interval = c.reps === 0 ? 1 : c.reps === 1 ? 3 : Math.round(c.interval * c.ease)
  } else {
    c.interval = c.reps === 0 ? 3 : Math.round(Math.max(c.interval, 1) * c.ease * 1.3)
    c.ease = Math.min(3.2, c.ease + 0.15)
  }
  c.reps += 1
  c.due = addDays(today, c.interval)
  return c
}

/** Vorschau: in wie vielen Tagen kommt die Karte wieder? */
export function previewInterval(card: SrsCard | undefined, grade: Grade): string {
  const next = review(card, grade)
  if (next.interval === 0) return '< 1 Min.'
  if (next.interval === 1) return '1 Tag'
  if (next.interval < 30) return `${next.interval} Tage`
  return `${Math.round(next.interval / 30)} Mon.`
}

export function isDue(card: SrsCard | undefined, today = todayStr()): boolean {
  return !!card && card.due <= today
}

export function isSolid(card: SrsCard | undefined): boolean {
  return !!card && card.interval >= SOLID_DAYS
}
