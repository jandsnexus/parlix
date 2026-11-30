import { useSyncExternalStore } from 'react'
import { todayStr, uid } from './util'

/* ============ Parlix Noten – Datenmodell, Speicher und Rechenlogik ============
 * Unterstützt die drei in Deutschland üblichen Systeme:
 *  - noten:  1–6 mit Tendenzen (1+, 2-, …)
 *  - punkte: 0–15 Punkte (Oberstufe, KMK-Schlüssel)
 *  - komma:  Kommanoten 1,0–6,0
 */

export type System = 'noten' | 'punkte' | 'komma'

export interface Period {
  id: string
  name: string
  system: System
  created: number
}

export interface Category {
  id: string
  name: string
  /** Anteil an der Fachnote in Prozent */
  share: number
}

export interface Subject {
  id: string
  periodId: string
  name: string
  color: number
  /** Gewicht im Gesamtschnitt (Hauptfach / LK = 2) */
  weight: number
  categories: Category[]
  /** Wunsch-Zeugnisnote (Note 1–6 bzw. Punkte 0–15 bzw. Kommanote) */
  target: number | null
  /** Fest eingetragene Zeugnis-/Halbjahresnote – überschreibt die Berechnung */
  final: number | null
}

export interface Grade {
  id: string
  subjectId: string
  categoryId: string
  value: number
  weight: number
  kind: string
  date: string
  title: string
  note: string
}

export interface Exam {
  id: string
  subjectId: string
  categoryId: string
  date: string
  kind: string
  title: string
  gradeId: string | null
}

export interface NotenSettings {
  /** Wert einer Tendenz im System 1–6: 1+ = 0,75 (0.25) oder 0,67 (0.33) */
  tendency: number
  /** Bei genau x,5 im System 1–6: zur besseren oder schlechteren Note runden */
  half: 'worse' | 'better'
  /** Gesamtschnitt aus gerundeten Zeugnisnoten oder aus den genauen Fachschnitten */
  overall: 'rounded' | 'exact'
}

export interface NotenState {
  v: 1
  periods: Period[]
  activePeriod: string
  subjects: Subject[]
  grades: Grade[]
  exams: Exam[]
  settings: NotenSettings
}

export const KINDS = ['Klassenarbeit', 'Klausur', 'Test', 'Mündlich', 'Referat', 'Hausaufgabe', 'Projekt', 'Sonstiges'] as const
const WRITTEN = new Set(['Klassenarbeit', 'Klausur', 'Test'])

export const SUBJECT_PRESETS = [
  'Deutsch', 'Mathematik', 'Englisch', 'Französisch', 'Spanisch', 'Latein', 'Arabisch', 'Biologie', 'Chemie', 'Physik',
  'Informatik', 'Geschichte', 'Erdkunde', 'Politik', 'Wirtschaft', 'Religion', 'Ethik', 'Philosophie', 'Kunst', 'Musik', 'Sport',
]
const MAIN = new Set(['Deutsch', 'Mathematik', 'Englisch'])

export const SUBJECT_COLORS = ['#f5c46b', '#a78bfa', '#60a5fa', '#34d399', '#f472b6', '#fb923c', '#22d3ee', '#facc15', '#c084fc', '#4ade80', '#f87171', '#94a3b8']

export const WEIGHT_TEMPLATES: { label: string; cats: { name: string; share: number }[] }[] = [
  { label: '50 / 50', cats: [{ name: 'Schriftlich', share: 50 }, { name: 'Mündlich', share: 50 }] },
  { label: '60 / 40', cats: [{ name: 'Schriftlich', share: 60 }, { name: 'Mündlich', share: 40 }] },
  { label: '⅔ / ⅓', cats: [{ name: 'Schriftlich', share: 66.67 }, { name: 'Mündlich', share: 33.33 }] },
  { label: '40 / 60', cats: [{ name: 'Schriftlich', share: 40 }, { name: 'Mündlich', share: 60 }] },
  { label: 'Alles gleich', cats: [{ name: 'Alle Noten', share: 100 }] },
]

export const SYSTEM_LABEL: Record<System, string> = {
  noten: 'Noten 1–6 (mit + / −)',
  punkte: 'Punkte 0–15 (Oberstufe)',
  komma: 'Kommanoten 1,0–6,0',
}

const WORDS = ['', 'sehr gut', 'gut', 'befriedigend', 'ausreichend', 'mangelhaft', 'ungenügend']

/* ---------------- Skalen ---------------- */

export interface Option {
  value: number
  label: string
}

export function options(system: System, t: number): Option[] {
  if (system === 'punkte') return Array.from({ length: 16 }, (_, i) => ({ value: 15 - i, label: String(15 - i) }))
  if (system === 'komma') {
    const out: Option[] = []
    for (let n = 1; n <= 6; n++) for (const d of n === 6 ? [0] : [0, 0.3, 0.7]) out.push({ value: round2(n + d), label: comma(n + d, 1) })
    return out
  }
  const out: Option[] = []
  for (let n = 1; n <= 5; n++) {
    out.push({ value: round2(n - t), label: `${n}+` })
    out.push({ value: n, label: `${n}` })
    out.push({ value: round2(n + t), label: `${n}-` })
  }
  out.push({ value: 6, label: '6' })
  return out
}

export const higherIsBetter = (s: System) => s === 'punkte'
export const bestValue = (s: System, t: number) => (s === 'punkte' ? 15 : s === 'komma' ? 1 : 1 - t)
export const worstValue = (s: System) => (s === 'punkte' ? 0 : 6)

/** 0 = schlechteste, 1 = beste Leistung */
export function quality(v: number, s: System): number {
  const q = s === 'punkte' ? v / 15 : (6 - v) / 5
  return Math.min(1, Math.max(0, q))
}

/** Farbton von Rot (schlecht) über Bernstein zu Grün (gut) */
export function tone(v: number | null, s: System): string {
  if (v == null || Number.isNaN(v)) return 'var(--muted)'
  const q = quality(v, s)
  const h = q < 0.5 ? 8 + q * 2 * 34 : 42 + (q - 0.5) * 2 * 100
  return `hsl(${h.toFixed(0)} 78% 64%)`
}

export function comma(n: number, digits = 2): string {
  return n.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}
const round2 = (n: number) => Math.round(n * 100) / 100

/** Einzelnote anzeigen: 2+, 11, 2,3 */
export function label(v: number, s: System, t: number): string {
  if (s === 'punkte') return String(Math.round(v))
  if (s === 'komma') return comma(v, 1)
  const o = options('noten', t).find((x) => Math.abs(x.value - v) < 0.01)
  return o ? o.label : comma(v, 2)
}

/** Durchschnitt anzeigen */
export function avgText(v: number | null, s: System): string {
  if (v == null) return '–'
  return s === 'punkte' ? comma(v, 1) : comma(v, 2)
}

/** Zeugnisnote (ganzzahlige Note bzw. Punkte; Kommanoten auf eine Stelle) */
export function roundFinal(v: number, s: System, half: NotenSettings['half']): number {
  if (s === 'punkte') return Math.min(15, Math.max(0, Math.floor(v + 0.5 + 1e-9)))
  if (s === 'komma') return Math.min(6, Math.max(1, Math.round(v * 10 + 1e-9) / 10))
  const f = Math.floor(v)
  const frac = v - f
  let r: number
  if (Math.abs(frac - 0.5) < 1e-9) r = half === 'better' ? f : f + 1
  else r = frac > 0.5 ? f + 1 : f
  return Math.min(6, Math.max(1, r))
}

/** Punkte ↔ Note */
export const pointsToNote = (p: number) => (p <= 0 ? 6 : (17 - p) / 3)
export const pointsBand = (p: number) => (p <= 0 ? 6 : Math.min(5, Math.ceil((16 - Math.round(p)) / 3)))
export function pointsLabel(p: number): string {
  const r = Math.round(p)
  if (r <= 0) return '6'
  const n = pointsBand(r)
  const pos = (16 - r) % 3 // 1 → "+", 2 → "", 0 → "-"
  return `${n}${pos === 1 ? '+' : pos === 0 ? '-' : ''}`
}
export function word(v: number, s: System): string {
  const n = s === 'punkte' ? pointsBand(v) : Math.min(6, Math.max(1, Math.round(v)))
  return WORDS[n]
}

/** Vergleichbare Note 1–6 (für Statistik über Systeme hinweg) */
export const asNote = (v: number, s: System) => (s === 'punkte' ? pointsToNote(v) : v)

/* ---------------- Notenschlüssel ---------------- */

/** KMK-Schlüssel der Oberstufe: Mindestprozent je Punktzahl 15 … 1 */
export const KMK_KEY = [95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 33, 27, 20]
export function percentToPoints(pct: number): number {
  const i = KMK_KEY.findIndex((min) => pct >= min - 1e-9)
  return i === -1 ? 0 : 15 - i
}
/** IHK-Schlüssel (Noten 1–6) */
export const IHK_KEY: [number, number][] = [
  [92, 1],
  [81, 2],
  [67, 3],
  [50, 4],
  [30, 5],
  [0, 6],
]
export function percentToIhk(pct: number): number {
  return (IHK_KEY.find(([min]) => pct >= min - 1e-9) ?? [0, 6])[1]
}

/** Abiturdurchschnittsnote aus der Gesamtpunktzahl (KMK, Anlage 4): N = 17/3 − P/180, auf eine Stelle abgeschnitten */
export function abiNote(points: number): number | null {
  if (!Number.isFinite(points) || points < 300 || points > 900) return null
  if (points >= 823) return 1
  const n = 17 / 3 - points / 180
  return Math.floor(n * 10 + 1e-9) / 10
}

/* ---------------- Berechnung ---------------- */

export interface SubjectCalc {
  avg: number | null
  final: number | null
  /** true = Zeugnisnote ist fest eingetragen */
  fixed: boolean
  count: number
  cats: { cat: Category; avg: number | null; count: number; grades: Grade[] }[]
}

export function gradesOf(st: NotenState, subjectId: string): Grade[] {
  return st.grades.filter((g) => g.subjectId === subjectId).sort((a, b) => a.date.localeCompare(b.date))
}

export function subjectAvg(sub: Subject, grades: Grade[]): number | null {
  return calcSubject(sub, grades, 'worse', 'noten').avg
}

export function calcSubject(sub: Subject, grades: Grade[], half: NotenSettings['half'], system: System): SubjectCalc {
  const first = sub.categories[0]
  const cats = sub.categories.map((cat) => {
    const gs = grades.filter((g) => g.categoryId === cat.id || (cat === first && !sub.categories.some((c) => c.id === g.categoryId)))
    const w = gs.reduce((s, g) => s + g.weight, 0)
    const avg = w > 0 ? gs.reduce((s, g) => s + g.value * g.weight, 0) / w : null
    return { cat, avg, count: gs.length, grades: gs }
  })
  const used = cats.filter((c) => c.avg != null && c.cat.share > 0)
  const shares = used.reduce((s, c) => s + c.cat.share, 0)
  let avg: number | null = shares > 0 ? used.reduce((s, c) => s + (c.avg as number) * c.cat.share, 0) / shares : null
  if (avg == null) {
    // nur Kategorien mit 0 % belegt → einfacher gewichteter Schnitt
    const w = grades.reduce((s, g) => s + g.weight, 0)
    avg = w > 0 ? grades.reduce((s, g) => s + g.value * g.weight, 0) / w : null
  }
  const fixed = sub.final != null
  const final = fixed ? sub.final : avg == null ? null : roundFinal(avg, system, half)
  return { avg, final, fixed, count: grades.length, cats }
}

export interface PeriodCalc {
  period: Period
  subjects: { sub: Subject; calc: SubjectCalc }[]
  overall: number | null
  count: number
}

export function calcPeriod(st: NotenState, periodId = st.activePeriod): PeriodCalc {
  const period = st.periods.find((p) => p.id === periodId) ?? st.periods[0]
  const subs = st.subjects.filter((s) => s.periodId === period.id)
  const subjects = subs.map((sub) => ({ sub, calc: calcSubject(sub, gradesOf(st, sub.id), st.settings.half, period.system) }))
  const graded = subjects.filter((x) => (st.settings.overall === 'rounded' || x.calc.fixed ? x.calc.final : x.calc.avg) != null)
  const w = graded.reduce((s, x) => s + x.sub.weight, 0)
  const overall =
    w > 0 ? graded.reduce((s, x) => s + ((st.settings.overall === 'rounded' || x.calc.fixed ? x.calc.final : x.calc.avg) as number) * x.sub.weight, 0) / w : null
  return { period, subjects, overall, count: subjects.reduce((s, x) => s + x.calc.count, 0) }
}

/** Erreicht dieser Schnitt das Ziel (Zeugnisnote)? */
export function meetsTarget(avg: number, target: number, s: System, half: NotenSettings['half']): boolean {
  const r = roundFinal(avg, s, half)
  return higherIsBetter(s) ? r >= target : r <= target + 1e-9
}

export interface WhatIf {
  option: Option
  avg: number
  final: number
  ok: boolean | null
}

/** Was-wäre-wenn: Ergebnis für jede mögliche nächste Note */
export function whatIf(st: NotenState, sub: Subject, system: System, categoryId: string, weight: number): WhatIf[] {
  const base = gradesOf(st, sub.id)
  return options(system, st.settings.tendency).map((option) => {
    const extra: Grade = { id: 'x', subjectId: sub.id, categoryId, value: option.value, weight, kind: '', date: todayStr(), title: '', note: '' }
    const c = calcSubject({ ...sub, final: null }, [...base, extra], st.settings.half, system)
    const avg = c.avg as number
    const final = c.final as number
    return { option, avg, final, ok: sub.target == null ? null : meetsTarget(avg, sub.target, system, st.settings.half) }
  })
}

/** Schlechteste Note, mit der das Ziel noch erreicht wird (null = unmöglich, 'safe' = klappt immer) */
export function needed(rows: WhatIf[]): Option | null | 'safe' {
  if (!rows.length || rows[0].ok == null) return null
  const passing = rows.filter((r) => r.ok)
  if (!passing.length) return null
  if (passing.length === rows.length) return 'safe'
  return passing[passing.length - 1].option // Optionen laufen von bester zu schlechtester Note
}

/** Verlauf des Gesamtschnitts nach jeder neuen Note */
export function overallTimeline(st: NotenState, periodId = st.activePeriod): { date: string; value: number }[] {
  const period = st.periods.find((p) => p.id === periodId)
  if (!period) return []
  const subIds = new Set(st.subjects.filter((s) => s.periodId === periodId).map((s) => s.id))
  const gs = st.grades.filter((g) => subIds.has(g.subjectId)).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
  const out: { date: string; value: number }[] = []
  for (let i = 0; i < gs.length; i++) {
    const partial: NotenState = { ...st, grades: gs.slice(0, i + 1), subjects: st.subjects.map((s) => ({ ...s, final: null })) }
    const v = calcPeriod({ ...partial, settings: { ...st.settings, overall: 'exact' } }, periodId).overall
    if (v != null) out.push({ date: gs[i].date, value: v })
  }
  return out
}

/* ---------------- Speicher ---------------- */

const KEY = 'parlix:noten:v1'

function schoolYear(d = new Date()): string {
  const y = d.getFullYear()
  const start = d.getMonth() >= 7 ? y : y - 1
  return `${start}/${String((start + 1) % 100).padStart(2, '0')}`
}
function halfName(d = new Date()): string {
  const m = d.getMonth()
  return `${m >= 7 || m === 0 ? '1' : '2'}. Halbjahr ${schoolYear(d)}`
}

function fresh(): NotenState {
  const p: Period = { id: uid('p'), name: halfName(), system: 'noten', created: Date.now() }
  return { v: 1, periods: [p], activePeriod: p.id, subjects: [], grades: [], exams: [], settings: { tendency: 0.25, half: 'worse', overall: 'rounded' } }
}

function load(): NotenState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as NotenState
      if (s && s.v === 1 && Array.isArray(s.periods) && s.periods.length) return sanitize(s)
    }
  } catch {
    /* defekte Daten → neu anfangen */
  }
  return fresh()
}

function sanitize(s: NotenState): NotenState {
  const d = fresh()
  return {
    v: 1,
    periods: s.periods,
    activePeriod: s.periods.some((p) => p.id === s.activePeriod) ? s.activePeriod : s.periods[0].id,
    subjects: s.subjects ?? [],
    grades: s.grades ?? [],
    exams: s.exams ?? [],
    settings: { ...d.settings, ...(s.settings ?? {}) },
  }
}

let state: NotenState = load()
const listeners = new Set<() => void>()

function set(next: NotenState) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* Speicher voll / privat */
  }
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = load()
      l()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener('storage', onStorage)
  }
}

export function useNoten(): NotenState {
  return useSyncExternalStore(subscribe, () => state)
}
export const getNoten = () => state

function makeCats(cats: { name: string; share: number }[]): Category[] {
  return cats.map((c) => ({ id: uid('c'), name: c.name, share: c.share }))
}

/** Passende Kategorie für eine Notenart */
export function categoryFor(sub: Subject, kind: string): string {
  const written = WRITTEN.has(kind)
  const byName = sub.categories.find((c) => (written ? /schrift|klausur|arbeit/i : /münd|mitarbeit|sonst/i).test(c.name))
  return (byName ?? sub.categories[0]).id
}

export const noten = {
  addSubjects(names: string[]) {
    const pid = state.activePeriod
    const existing = state.subjects.filter((s) => s.periodId === pid)
    const used = new Set(existing.map((s) => s.name.toLowerCase()))
    const add = names
      .filter((n) => n.trim() && !used.has(n.trim().toLowerCase()))
      .map<Subject>((n, i) => ({
        id: uid('s'),
        periodId: pid,
        name: n.trim(),
        color: (existing.length + i) % SUBJECT_COLORS.length,
        weight: 1,
        categories: makeCats(WEIGHT_TEMPLATES[MAIN.has(n) ? 0 : 1].cats.map((c) => ({ ...c }))),
        target: null,
        final: null,
      }))
    set({ ...state, subjects: [...state.subjects, ...add] })
    return add
  },
  saveSubject(sub: Subject) {
    const has = state.subjects.some((s) => s.id === sub.id)
    const subjects = has ? state.subjects.map((s) => (s.id === sub.id ? sub : s)) : [...state.subjects, sub]
    // Noten aus gelöschten Kategorien in die erste Kategorie verschieben
    const ids = new Set(sub.categories.map((c) => c.id))
    const grades = state.grades.map((g) => (g.subjectId === sub.id && !ids.has(g.categoryId) ? { ...g, categoryId: sub.categories[0].id } : g))
    set({ ...state, subjects, grades })
  },
  newSubject(): Subject {
    const n = state.subjects.filter((s) => s.periodId === state.activePeriod).length
    return { id: uid('s'), periodId: state.activePeriod, name: '', color: n % SUBJECT_COLORS.length, weight: 1, categories: makeCats(WEIGHT_TEMPLATES[0].cats), target: null, final: null }
  },
  makeCats,
  removeSubject(id: string) {
    set({ ...state, subjects: state.subjects.filter((s) => s.id !== id), grades: state.grades.filter((g) => g.subjectId !== id), exams: state.exams.filter((e) => e.subjectId !== id) })
  },
  saveGrade(g: Grade, examId?: string) {
    const has = state.grades.some((x) => x.id === g.id)
    const grades = has ? state.grades.map((x) => (x.id === g.id ? g : x)) : [...state.grades, g]
    const exams = examId ? state.exams.map((e) => (e.id === examId ? { ...e, gradeId: g.id } : e)) : state.exams
    set({ ...state, grades, exams })
  },
  removeGrade(id: string) {
    set({ ...state, grades: state.grades.filter((g) => g.id !== id), exams: state.exams.map((e) => (e.gradeId === id ? { ...e, gradeId: null } : e)) })
  },
  saveExam(e: Exam) {
    const has = state.exams.some((x) => x.id === e.id)
    set({ ...state, exams: has ? state.exams.map((x) => (x.id === e.id ? e : x)) : [...state.exams, e] })
  },
  removeExam(id: string) {
    set({ ...state, exams: state.exams.filter((e) => e.id !== id) })
  },
  setActive(id: string) {
    set({ ...state, activePeriod: id })
  },
  addPeriod(name: string, system: System, copyFrom: string | null) {
    const p: Period = { id: uid('p'), name: name.trim() || halfName(), system, created: Date.now() }
    const copied = copyFrom
      ? state.subjects
          .filter((s) => s.periodId === copyFrom)
          .map((s) => ({ ...s, id: uid('s'), periodId: p.id, final: null, target: null, categories: makeCats(s.categories) }))
      : []
    set({ ...state, periods: [...state.periods, p], activePeriod: p.id, subjects: [...state.subjects, ...copied] })
  },
  savePeriod(p: Period) {
    set({ ...state, periods: state.periods.map((x) => (x.id === p.id ? p : x)) })
  },
  removePeriod(id: string) {
    if (state.periods.length <= 1) return
    const subIds = new Set(state.subjects.filter((s) => s.periodId === id).map((s) => s.id))
    const periods = state.periods.filter((p) => p.id !== id)
    set({
      ...state,
      periods,
      activePeriod: state.activePeriod === id ? periods[periods.length - 1].id : state.activePeriod,
      subjects: state.subjects.filter((s) => !subIds.has(s.id)),
      grades: state.grades.filter((g) => !subIds.has(g.subjectId)),
      exams: state.exams.filter((e) => !subIds.has(e.subjectId)),
    })
  },
  setSettings(p: Partial<NotenSettings>) {
    set({ ...state, settings: { ...state.settings, ...p } })
  },
  exportJson(): string {
    return JSON.stringify({ app: 'parlix-noten', exported: new Date().toISOString(), data: state }, null, 2)
  },
  importJson(text: string): boolean {
    try {
      const parsed = JSON.parse(text)
      const data = (parsed?.data ?? parsed) as NotenState
      if (!data || data.v !== 1 || !Array.isArray(data.periods) || !data.periods.length) return false
      set(sanitize(data))
      return true
    } catch {
      return false
    }
  },
  reset() {
    set(fresh())
  },
  /** Nur für Tests */
  _replace(s: NotenState) {
    set(s)
  },
}

export function newGrade(sub: Subject, kind: string = 'Klassenarbeit'): Grade {
  return { id: uid('g'), subjectId: sub.id, categoryId: categoryFor(sub, kind), value: NaN, weight: 1, kind, date: todayStr(), title: '', note: '' }
}

export function daysUntil(date: string): number {
  const [y, m, d] = date.split('-').map(Number)
  const a = new Date(y, m - 1, d).getTime()
  const t = new Date()
  const b = new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime()
  return Math.round((a - b) / 86400000)
}

export function dateText(date: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('de-DE', opts)
}

/** Zeugnisnote anzeigen: „2“, „11 P“, „2,3“ */
export function finalText(v: number | null, s: System): string {
  if (v == null) return '–'
  if (s === 'punkte') return `${Math.round(v)} P`
  if (s === 'komma') return comma(v, 1)
  return String(Math.round(v))
}
