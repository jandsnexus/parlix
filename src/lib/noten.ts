import { useSyncExternalStore } from 'react'
import { todayStr, uid } from './util'
import { deleteBlob, listBlobIds } from './files'
import { toast } from './toast'
import { SCHOOL, freeReason } from '../data/school'

/* ============ Parlix Schule – Datenmodell, Speicher und Rechenlogik ============
 * Notensysteme:
 *  - noten:  1–6 mit Tendenzen (1+, 2-, …)
 *  - punkte: 0–15 Punkte (Oberstufe, KMK-Schlüssel)
 *  - komma:  Kommanoten 1,0–6,0
 * Halbjahresergebnis nach § 21 FOBOSO: Aus allen Leistungen außer den Schulaufgaben
 * entsteht ein Schnitt (Gewichte in den Einstellungen änderbar). Dieser Schnitt und jede
 * einzelne Schulaufgabe zählen gleich viel.
 */

export type System = 'noten' | 'punkte' | 'komma'

export const KINDS = ['Schulaufgabe', 'Kurzarbeit', 'Mündlich', 'Praktikum'] as const
export type Kind = (typeof KINDS)[number]
export const EXAM_KINDS = [...KINDS, 'Sonstiges'] as const
export const DEFAULT_WEIGHTS: Record<Kind, number> = { Schulaufgabe: 1, Kurzarbeit: 1, Mündlich: 1, Praktikum: 1 }

export interface Period {
  id: string
  name: string
  system: System
  created: number
  /** Beginn/Ende (sonst aus dem Namen geschätzt, z. B. „1. Halbjahr 2026/27“) */
  start?: string
  end?: string
}

export interface Subject {
  id: string
  periodId: string
  name: string
  color: number
  teacher: string
  /** Fest eingetragene Zeugnisnote – überschreibt die Berechnung */
  final: number | null
}

export interface Grade {
  id: string
  subjectId: string
  kind: Kind
  value: number
  date: string
  title: string
  note: string
  /** optionale Fotos (z. B. die korrigierte Schulaufgabe) */
  files?: FileMeta[]
}

export interface Exam {
  id: string
  subjectId: string
  date: string
  kind: string
  title: string
  gradeId: string | null
}

export interface School {
  /** Name der Schülerin / des Schülers */
  student: string
  name: string
  type: string
  town: string
  klasse: string
}

export interface FileMeta {
  id: string
  name: string
  type: string
  size: number
  added: string
  /** deckblatt + seite = Praktikumsbericht als Fotos; bericht = alte Bericht-Datei; foto; datei */
  kind: 'deckblatt' | 'seite' | 'bericht' | 'foto' | 'datei'
}

export interface PraktikumPhase {
  id: string
  nr: number
  title: string
  start: string
  end: string
  /** Wochentage 1 = Mo … 7 = So */
  days: number[]
  /** von Hand als abgeschlossen markiert */
  done: boolean
  grade: number | null
  note: string
  files: FileMeta[]
}

export interface PraktikumEntry {
  id: string
  date: string
  hours: number
  /** true = Fehltag */
  absent: boolean
  /** Grund des Fehltags */
  text: string
  excused?: boolean
}

export interface Praktikum {
  periodId: string
  company: string
  department: string
  town: string
  contact: string
  phone: string
  email: string
  /** übliche Stunden pro Praktikumstag */
  dailyHours: number
  phases: PraktikumPhase[]
  entries: PraktikumEntry[]
}

export interface NotenSettings {
  tendency: number
  half: 'worse' | 'better'
  weights: Record<Kind, number>
  /** Praktikumsnote als eigenes Fach im Gesamtschnitt */
  praktikumInOverall: boolean
}

export interface NotenState {
  v: 4
  school: School
  periods: Period[]
  activePeriod: string
  subjects: Subject[]
  grades: Grade[]
  exams: Exam[]
  /** ein Praktikum je Halbjahr */
  praktika: Praktikum[]
  timetable: Timetable
  library: Library
  settings: NotenSettings
}

/* ---------------- Bibliothek (Parlix Galaxy) ---------------- */

/** eigener Stern in der Galaxy (z. B. „Allgemein“, „Elternbriefe“) */
export interface LibCat {
  id: string
  name: string
  color: string
}
export interface LibItem {
  id: string
  kind: 'foto' | 'datei' | 'notiz'
  title: string
  text: string
  file: FileMeta | null
  /** 's:<Fachname>' (bleibt über Halbjahre erhalten) oder 'c:<Bereich-ID>' */
  star: string
  /** optionales Datum (Termin, Elternbrief …) */
  date: string
  added: number
}
export interface Library {
  cats: LibCat[]
  items: LibItem[]
}
export const LIB_DEFAULT_CAT: LibCat = { id: 'c-allgemein', name: 'Allgemein', color: '#e7d3a8' }

function normLibrary(raw: unknown): Library {
  const l = raw as Partial<Library> | null | undefined
  const cats = Array.isArray(l?.cats) && l!.cats.length ? l!.cats.map((c) => ({ id: String(c.id), name: String(c.name ?? ''), color: String(c.color ?? '#e7d3a8') })) : [LIB_DEFAULT_CAT]
  const items = Array.isArray(l?.items)
    ? l!.items.map((x) => ({
        id: String(x.id),
        kind: (['foto', 'datei', 'notiz'] as const).includes(x.kind) ? x.kind : 'notiz',
        title: String(x.title ?? ''),
        text: String(x.text ?? ''),
        file: x.file ?? null,
        star: String(x.star ?? `c:${LIB_DEFAULT_CAT.id}`),
        date: String(x.date ?? ''),
        added: Number(x.added ?? Date.now()),
      }))
    : []
  return { cats, items }
}

/* ---------------- Stundenplan ---------------- */

export interface TTSlot {
  start: string
  end: string
}
/** ein Fach im Stundenplan (Kürzel, Lehrkraft, Raum, Farbe) */
export interface TTCourse {
  id: string
  short: string
  name: string
  teacher: string
  room: string
  color: string
  /** verknüpftes Notenfach (sonst automatisch über den Namen) */
  subjectId: string | null
}
export interface TTLesson {
  id: string
  /** 0 = Montag … 4 = Freitag */
  day: number
  slot: number
  courseId: string
  /** abweichender Raum */
  room: string
}
export interface Timetable {
  slots: TTSlot[]
  courses: TTCourse[]
  lessons: TTLesson[]
}

export const TT_COLORS = [
  '#3b82f6', '#ef4444', '#5eead4', '#facc15', '#cfe3d6', '#e879f9', '#4ade80', '#fb923c', '#a78bfa', '#f472b6', '#38bdf8', '#94a3b8',
  '#a3e635', '#2dd4bf', '#fb7185', '#818cf8', '#22d3ee', '#10b981', '#fdba74', '#c4b5fd', '#f5b544', '#e7d3a8', '#b08968', '#e2e8f0',
]
export const TT_DAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag']
export const TT_DAYS_SHORT = ['Mo', 'Di', 'Mi', 'Do', 'Fr']

export function defaultTimetable(): Timetable {
  return {
    slots: [
      { start: '08:00', end: '09:30' },
      { start: '09:50', end: '11:20' },
      { start: '11:40', end: '13:10' },
      { start: '13:45', end: '15:15' },
      { start: '15:30', end: '17:00' },
    ],
    courses: [],
    lessons: [],
  }
}

function normTimetable(raw: unknown): Timetable {
  const t = raw as Partial<Timetable> | null | undefined
  const d = defaultTimetable()
  if (!t || typeof t !== 'object') return d
  const slots = Array.isArray(t.slots) && t.slots.length ? t.slots.map((x) => ({ start: String(x.start ?? ''), end: String(x.end ?? '') })) : d.slots
  const courses = Array.isArray(t.courses)
    ? t.courses.map((c) => ({ id: String(c.id), short: String(c.short ?? ''), name: String(c.name ?? ''), teacher: String(c.teacher ?? ''), room: String(c.room ?? ''), color: String(c.color ?? TT_COLORS[0]), subjectId: c.subjectId ? String(c.subjectId) : null }))
    : []
  const ids = new Set(courses.map((c) => c.id))
  const lessons = Array.isArray(t.lessons)
    ? t.lessons
        .filter((l) => ids.has(String(l.courseId)))
        .map((l) => ({ id: String(l.id), day: Number(l.day), slot: Number(l.slot), courseId: String(l.courseId), room: String(l.room ?? '') }))
    : []
  return { slots, courses, lessons }
}

const tnorm = (x: string) => x.toLowerCase().normalize('NFC').replace(/[^a-zäöüß]/g, '')

/** passendes Notenfach zu einem Stundenplan-Fach (im aktiven Halbjahr) */
export function courseSubject(c: TTCourse, subjects: Subject[]): Subject | undefined {
  if (c.subjectId) {
    const s = subjects.find((x) => x.id === c.subjectId)
    if (s) return s
  }
  const a = tnorm(c.name)
  if (!a) return undefined
  return subjects.find((x) => {
    const b = tnorm(x.name)
    if (!b) return false
    if (a === b) return true
    const [short, long] = a.length < b.length ? [a, b] : [b, a]
    return short.length >= 4 && long.startsWith(short)
  })
}

export function minutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

/** Wochentag 0–4 (Mo–Fr) oder -1 am Wochenende */
export function weekday(d = new Date()): number {
  const w = (d.getDay() + 6) % 7
  return w > 4 ? -1 : w
}

/** Montag der Woche zu einem Datum */
export function mondayOf(d = new Date()): Date {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7))
  return m
}

/** Stundenplan als kurzer Code zum Teilen */
export function encodeTimetable(t: Timetable): string {
  const idx = new Map(t.courses.map((c, i) => [c.id, i]))
  const data = {
    v: 1,
    s: t.slots.map((x) => [x.start, x.end]),
    c: t.courses.map((c) => [c.short, c.name, c.teacher, c.room, c.color]),
    l: t.lessons.map((l) => (l.room ? [l.day, l.slot, idx.get(l.courseId), l.room] : [l.day, l.slot, idx.get(l.courseId)])),
  }
  const bytes = new TextEncoder().encode(JSON.stringify(data))
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeTimetable(code: string): Timetable | null {
  try {
    const m = code.trim().match(/([A-Za-z0-9_-]{16,})\s*$/)
    if (!m) return null
    const b64 = m[1].replace(/-/g, '+').replace(/_/g, '/')
    const bin = atob(b64 + '==='.slice((b64.length + 3) % 4))
    const json = new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)))
    const d = JSON.parse(json) as { s: string[][]; c: string[][]; l: (number | string)[][] }
    if (!Array.isArray(d.s) || !Array.isArray(d.c) || !Array.isArray(d.l)) return null
    const courses: TTCourse[] = d.c.map((c) => ({ id: uid('c'), short: String(c[0] ?? ''), name: String(c[1] ?? ''), teacher: String(c[2] ?? ''), room: String(c[3] ?? ''), color: String(c[4] ?? TT_COLORS[0]), subjectId: null }))
    const lessons: TTLesson[] = d.l
      .filter((l) => courses[Number(l[2])])
      .map((l) => ({ id: uid('l'), day: Number(l[0]), slot: Number(l[1]), courseId: courses[Number(l[2])].id, room: String(l[3] ?? '') }))
    return { slots: d.s.map((x) => ({ start: String(x[0]), end: String(x[1]) })), courses, lessons }
  } catch {
    return null
  }
}

export const SCHOOL_TYPES = ['Gymnasium', 'Realschule', 'Mittelschule', 'Gesamtschule', 'FOS', 'BOS', 'Berufsschule', 'Berufsfachschule', 'Fachschule', 'Andere']

export const SUBJECT_PRESETS = [
  'Deutsch', 'Englisch', 'Mathematik', 'Französisch', 'Spanisch', 'Latein', 'Physik', 'Chemie', 'Biologie', 'Informatik',
  'Geschichte', 'Sozialkunde', 'Sozialwirtschaft und Recht', 'Geografie', 'Wirtschaft', 'BWR', 'Pädagogik', 'Psychologie', 'Technologie', 'Religion', 'Ethik', 'Kunst', 'Musik', 'Sport',
]

/** Gedämpfte Fachfarben passend zu Dunkelblau / Grau / Beige */
export const SUBJECT_COLORS = [
  // Reihenfolge der ersten zwölf bleibt (gespeichert wird der Index), nur kräftiger
  '#4f8cff', '#f5b544', '#4ade80', '#fb7185', '#a78bfa', '#2dd4bf', '#fb923c', '#94a3b8', '#facc15', '#38bdf8', '#f0875a', '#a3e635',
  '#ef4444', '#f472b6', '#e879f9', '#818cf8', '#22d3ee', '#10b981', '#6ee7b7', '#fdba74', '#c4b5fd', '#e7d3a8', '#b08968', '#e2e8f0',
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

/** 0 = schlechteste, 1 = beste Leistung */
export function quality(v: number, s: System): number {
  const q = s === 'punkte' ? v / 15 : (6 - v) / 5
  return Math.min(1, Math.max(0, q))
}

/* Gedämpfte Skala: Ton (schlecht) → Sand → Salbei (gut) */
const CLAY = [212, 145, 122]
const SAND = [216, 196, 160]
const SAGE = [160, 196, 152]
function mix(a: number[], b: number[], k: number) {
  return a.map((x, i) => Math.round(x + (b[i] - x) * k))
}
export function tone(v: number | null, s: System): string {
  if (v == null || Number.isNaN(v)) return 'var(--muted)'
  const q = quality(v, s)
  const c = q < 0.55 ? mix(CLAY, SAND, q / 0.55) : mix(SAND, SAGE, (q - 0.55) / 0.45)
  return `rgb(${c[0]} ${c[1]} ${c[2]})`
}

export function comma(n: number, digits = 2): string {
  return n.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}
const round2 = (n: number) => Math.round(n * 100) / 100

export function label(v: number, s: System, t: number): string {
  if (s === 'punkte') return String(Math.round(v))
  if (s === 'komma') return comma(v, 1)
  const o = options('noten', t).find((x) => Math.abs(x.value - v) < 0.01)
  return o ? o.label : comma(v, 2)
}

export function avgText(v: number | null, _s: System): string {
  if (v == null) return '–'
  return comma(v, 2)
}

export function roundFinal(v: number, s: System, half: NotenSettings['half']): number {
  // § 19 Abs. 6 FOBOSO: ab ,50 aufrunden, aber alles unter 1,00 ergibt 0 Punkte
  if (s === 'punkte') return v < 1 - 1e-9 ? 0 : Math.min(15, Math.floor(v + 0.5 + 1e-9))
  if (s === 'komma') return Math.min(6, Math.max(1, Math.round(v * 10 + 1e-9) / 10))
  const f = Math.floor(v)
  const frac = v - f
  let r: number
  if (Math.abs(frac - 0.5) < 1e-9) r = half === 'better' ? f : f + 1
  else r = frac > 0.5 ? f + 1 : f
  return Math.min(6, Math.max(1, r))
}

export function finalText(v: number | null, s: System): string {
  if (v == null) return '–'
  if (s === 'punkte') return `${Math.round(v)} P`
  if (s === 'komma') return comma(v, 1)
  return String(Math.round(v))
}

export const pointsToNote = (p: number) => (p <= 0 ? 6 : (17 - p) / 3)
export const pointsBand = (p: number) => (p <= 0 ? 6 : Math.min(5, Math.ceil((16 - Math.round(p)) / 3)))
export function pointsLabel(p: number): string {
  const r = Math.round(p)
  if (r <= 0) return '6'
  const n = pointsBand(r)
  const pos = (16 - r) % 3
  return `${n}${pos === 1 ? '+' : pos === 0 ? '-' : ''}`
}
export function word(v: number, s: System): string {
  const n = s === 'punkte' ? pointsBand(v) : Math.min(6, Math.max(1, Math.round(v)))
  return WORDS[n]
}
export const asNote = (v: number, s: System) => (s === 'punkte' ? pointsToNote(v) : v)

/* ---------------- Notenschlüssel ---------------- */

export const KMK_KEY = [95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 33, 27, 20]
export function percentToPoints(pct: number): number {
  const i = KMK_KEY.findIndex((min) => pct >= min - 1e-9)
  return i === -1 ? 0 : 15 - i
}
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
export function abiNote(points: number): number | null {
  if (!Number.isFinite(points) || points < 300 || points > 900) return null
  if (points >= 823) return 1
  return Math.floor((17 / 3 - points / 180) * 10 + 1e-9) / 10
}

/* ---------------- Berechnung ---------------- */

export interface SubjectCalc {
  avg: number | null
  final: number | null
  fixed: boolean
  count: number
  byKind: { kind: Kind; avg: number | null; count: number; weight: number }[]
}

export function gradesOf(st: NotenState, subjectId: string): Grade[] {
  return st.grades.filter((g) => g.subjectId === subjectId).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
}

export function weightOf(kind: string, w: NotenSettings['weights']): number {
  return (w as Record<string, number>)[kind] ?? 1
}

/** Halbjahresergebnis (ungerundet) nach § 21 Abs. 1 FOBOSO */
export function weightedAvg(grades: { kind: string; value: number }[], w: NotenSettings['weights']): number | null {
  let sum = 0
  let ws = 0
  const parts: number[] = []
  for (const g of grades) {
    if (g.kind === 'Schulaufgabe') {
      parts.push(g.value)
      continue
    }
    const k = weightOf(g.kind, w)
    sum += g.value * k
    ws += k
  }
  if (ws > 0) parts.push(sum / ws)
  return parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : null
}

export function calcSubject(sub: Subject, grades: Grade[], settings: NotenSettings, system: System): SubjectCalc {
  const avg = weightedAvg(grades, settings.weights)
  const fixed = sub.final != null
  const final = fixed ? sub.final : avg == null ? null : roundFinal(avg, system, settings.half)
  const byKind = KINDS.map((kind) => {
    const gs = grades.filter((g) => g.kind === kind)
    return { kind, avg: gs.length ? gs.reduce((s, g) => s + g.value, 0) / gs.length : null, count: gs.length, weight: settings.weights[kind] }
  })
  return { avg, final, fixed, count: grades.length, byKind }
}

export interface PeriodCalc {
  period: Period
  subjects: { sub: Subject; calc: SubjectCalc }[]
  /** Schnitt aus den Zeugnisnoten aller benoteten Fächer */
  overall: number | null
  /** genauer Schnitt aus den ungerundeten Fachschnitten */
  exact: number | null
  count: number
  praktikum: number | null
}

export function praktikumAvg(st: NotenState, periodId = st.activePeriod): number | null {
  const g = praktikumFor(st, periodId)
    .phases.map((p) => p.grade)
    .filter((v): v is number => v != null)
  return g.length ? g.reduce((s, x) => s + x, 0) / g.length : null
}

export function calcPeriod(st: NotenState, periodId = st.activePeriod): PeriodCalc {
  const period = st.periods.find((p) => p.id === periodId) ?? st.periods[0]
  const subs = st.subjects.filter((s) => s.periodId === period.id)
  const subjects = subs.map((sub) => ({ sub, calc: calcSubject(sub, gradesOf(st, sub.id), st.settings, period.system) }))
  const finals = subjects.map((x) => x.calc.final).filter((v): v is number => v != null)
  const exacts = subjects.map((x) => (x.calc.fixed ? x.calc.final : x.calc.avg)).filter((v): v is number => v != null)
  const pr = st.settings.praktikumInOverall ? praktikumAvg(st, period.id) : null
  if (pr != null) {
    finals.push(roundFinal(pr, period.system, st.settings.half))
    exacts.push(pr)
  }
  const mean = (a: number[]) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : null)
  return { period, subjects, overall: mean(finals), exact: mean(exacts), count: subjects.reduce((s, x) => s + x.calc.count, 0), praktikum: praktikumAvg(st, period.id) }
}

/** Verlauf des genauen Gesamtschnitts nach jeder neuen Note */
export function overallTimeline(st: NotenState, periodId = st.activePeriod): { date: string; value: number }[] {
  const subIds = new Set(st.subjects.filter((s) => s.periodId === periodId).map((s) => s.id))
  const gs = st.grades.filter((g) => subIds.has(g.subjectId)).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
  const out: { date: string; value: number }[] = []
  for (let i = 0; i < gs.length; i++) {
    const partial: NotenState = { ...st, grades: gs.slice(0, i + 1), subjects: st.subjects.map((s) => ({ ...s, final: null })), settings: { ...st.settings, praktikumInOverall: false } }
    const v = calcPeriod(partial, periodId).exact
    if (v != null) out.push({ date: gs[i].date, value: v })
  }
  return out
}

/** Verlauf des Fachschnitts nach jeder Note */
export function subjectTimeline(st: NotenState, sub: Subject): { date: string; value: number }[] {
  const gs = gradesOf(st, sub.id)
  const out: { date: string; value: number }[] = []
  for (let i = 0; i < gs.length; i++) {
    const v = weightedAvg(gs.slice(0, i + 1), st.settings.weights)
    if (v != null) out.push({ date: gs[i].date, value: v })
  }
  return out
}

/** Veränderung des Gesamtschnitts in den letzten Tagen (positiv = besser) */
export function overallTrend(st: NotenState, days = 14): { delta: number; since: string } | null {
  const tl = overallTimeline(st)
  if (tl.length < 2) return null
  const last = tl[tl.length - 1]
  const cut = todayStr(new Date(Date.now() - days * 86400000))
  const before = [...tl].reverse().find((p) => p.date < cut) ?? tl[0]
  if (before === last) return null
  const period = st.periods.find((p) => p.id === st.activePeriod)
  const better = period?.system === 'punkte' ? last.value - before.value : before.value - last.value
  return { delta: better, since: before.date }
}

/* ---------------- Praktikum ---------------- */

export function parseDate(d: string): Date {
  const [y, m, day] = d.split('-').map(Number)
  return new Date(y, m - 1, day)
}
export const isoWeekday = (d: Date) => ((d.getDay() + 6) % 7) + 1

/** Alle Praktikumstage einer Phase */
export function blockDays(b: { start: string; end: string; days: number[] }): string[] {
  const out: string[] = []
  if (!b.start || !b.end || b.end < b.start) return out
  const d = parseDate(b.start)
  const end = parseDate(b.end)
  let guard = 0
  while (d <= end && guard++ < 800) {
    // Ferien und Feiertage gelten auch im Praktikum (fpA-Handbuch)
    const iso = todayStr(d)
    if (b.days.includes(isoWeekday(d)) && !freeReason(iso)) out.push(iso)
    d.setDate(d.getDate() + 1)
  }
  return out
}

export function praktikumDays(p: Praktikum): Set<string> {
  const s = new Set<string>()
  for (const b of p.phases) for (const d of blockDays(b)) s.add(d)
  return s
}

const newPhase = (periodId: string, nr: number): PraktikumPhase => ({ id: `ph${nr}-${periodId}`, nr, title: '', start: '', end: '', days: [1, 2, 3, 4, 5], done: false, grade: null, note: '', files: [] })

export function defaultPraktikum(periodId: string): Praktikum {
  return { periodId, company: '', department: '', town: '', contact: '', phone: '', email: '', dailyHours: 8, phases: [1, 2, 3].map((n) => newPhase(periodId, n)), entries: [] }
}

/** Praktikum eines Halbjahrs (wird erst beim Speichern angelegt) */
export function praktikumFor(st: NotenState, periodId = st.activePeriod): Praktikum {
  return st.praktika.find((p) => p.periodId === periodId) ?? defaultPraktikum(periodId)
}

export type PhaseStatus = 'fertig' | 'läuft' | 'geplant' | 'offen'
export function phaseStatus(ph: PraktikumPhase, today = todayStr()): PhaseStatus {
  if (ph.done) return 'fertig'
  if (ph.start && ph.end) {
    if (ph.end < today) return 'fertig'
    if (ph.start <= today) return 'läuft'
    return 'geplant'
  }
  return 'offen'
}
export const STATUS_LABEL: Record<PhaseStatus, string> = { fertig: 'Abgeschlossen', läuft: 'Läuft gerade', geplant: 'Geplant', offen: 'Noch offen' }

export function phaseName(ph: PraktikumPhase): string {
  return ph.title.trim() || `${ph.nr}. Phase`
}

/** Phase, zu der ein Datum gehört */
export function phaseOfDate(p: Praktikum, date: string): PraktikumPhase | undefined {
  return p.phases.find((ph) => ph.start && ph.end && ph.start <= date && date <= ph.end)
}

/* ---------------- Speicher ---------------- */

const KEY = 'parlix:noten:v1'

function schoolYear(d = new Date()): string {
  const y = d.getFullYear()
  const start = d.getMonth() >= 7 ? y : y - 1
  return `${start}/${String((start + 1) % 100).padStart(2, '0')}`
}
/** Zeitraum eines Halbjahrs (eingetragen oder aus dem Namen abgeleitet) */
export function periodRange(p: Period): { start: string; end: string; guessed: boolean } {
  if (p.start && p.end) return { start: p.start, end: p.end, guessed: false }
  const m = p.name.match(/(\d{4})\s*\/\s*(\d{2,4})/)
  const y = m ? Number(m[1]) : new Date(p.created).getFullYear() - (new Date(p.created).getMonth() < 7 ? 1 : 0)
  const second = /^\s*2\b|2\.\s*halbjahr|zweite/i.test(p.name)
  return second
    ? { start: p.start ?? `${y + 1}-02-16`, end: p.end ?? `${y + 1}-07-31`, guessed: true }
    : { start: p.start ?? `${y}-09-15`, end: p.end ?? `${y + 1}-02-13`, guessed: true }
}

/** Fortschritt im Halbjahr für die Übersicht */
export function periodProgress(p: Period, today = todayStr()) {
  const { start, end } = periodRange(p)
  const a = parseDate(start).getTime()
  const b = parseDate(end).getTime()
  const t = parseDate(today).getTime()
  const week = 7 * 86400000
  const total = Math.max(1, Math.round((b - a) / week))
  if (t < a) return { state: 'before' as const, start, end, pct: 0, week: 0, total, left: total }
  if (t > b) return { state: 'after' as const, start, end, pct: 1, week: total, total, left: 0 }
  const wk = Math.min(total, Math.floor((t - a) / week) + 1)
  return { state: 'running' as const, start, end, pct: (t - a) / (b - a), week: wk, total, left: Math.max(0, Math.ceil((b - t) / week)) }
}

export function halfName(d = new Date()): string {
  const m = d.getMonth()
  return `${m >= 7 || m === 0 ? '1' : '2'}. Halbjahr ${schoolYear(d)}`
}

function fresh(): NotenState {
  const p: Period = { id: uid('p'), name: halfName(), system: 'punkte', created: Date.now() }
  return {
    v: 4,
    school: { student: '', name: SCHOOL.name, type: SCHOOL.type, town: SCHOOL.city, klasse: '' },
    periods: [p],
    activePeriod: p.id,
    subjects: [],
    grades: [],
    exams: [],
    praktika: [],
    timetable: defaultTimetable(),
    library: { cats: [LIB_DEFAULT_CAT], items: [] },
    settings: { tendency: 0.25, half: 'worse', weights: { ...DEFAULT_WEIGHTS }, praktikumInOverall: false },
  }
}

/** Alte Notenarten auf die neuen abbilden */
function mapKind(k: string): Kind {
  if ((KINDS as readonly string[]).includes(k)) return k as Kind
  if (/klassenarbeit|klausur|schulaufgabe/i.test(k)) return 'Schulaufgabe'
  if (/test|kurz|stegreif/i.test(k)) return 'Kurzarbeit'
  if (/praktikum/i.test(k)) return 'Praktikum'
  return 'Mündlich'
}

type Loose = Record<string, unknown>

/** Note (1–6 mit Tendenz oder Kommanote) → Punkte: 1+ = 15, 1 = 14, 1− = 13, 2+ = 12 … 5− = 1, 6 = 0 */
export function noteToPoints(v: number): number {
  if (v >= 5.5) return 0
  return Math.min(15, Math.max(1, Math.round(17 - 3 * v)))
}

/** Alle Halbjahre auf Punkte umstellen (die FOS bewertet mit 0–15 Punkten) */
function toPoints(st: NotenState): NotenState {
  const old = new Set(st.periods.filter((p) => p.system !== 'punkte').map((p) => p.id))
  if (!old.size) return st
  const subs = new Set(st.subjects.filter((s) => old.has(s.periodId)).map((s) => s.id))
  return {
    ...st,
    periods: st.periods.map((p) => (old.has(p.id) ? { ...p, system: 'punkte' as const } : p)),
    subjects: st.subjects.map((s) => (subs.has(s.id) && s.final != null ? { ...s, final: noteToPoints(s.final) } : s)),
    grades: st.grades.map((g) => (subs.has(g.subjectId) ? { ...g, value: noteToPoints(g.value) } : g)),
    praktika: st.praktika.map((p) => (old.has(p.periodId) ? { ...p, phases: p.phases.map((ph) => (ph.grade != null ? { ...ph, grade: noteToPoints(ph.grade) } : ph)) } : p)),
  }
}

function migrate(raw: unknown): NotenState | null {
  const s = raw as Loose | null
  if (!s || !Array.isArray(s.periods) || !s.periods.length) return null
  const d = fresh()
  const periods = s.periods as Period[]
  const settings = (s.settings ?? {}) as Partial<NotenSettings>
  const list = (k: string) => (Array.isArray(s[k]) ? (s[k] as Loose[]) : [])
  const active = periods.some((p) => p.id === s.activePeriod) ? (s.activePeriod as string) : periods[0].id
  const next: NotenState = {
    v: 4,
    // Parlix gehört fest zur RWF-FOS – Schule, Art und Ort sind nicht wählbar
    school: { ...d.school, ...((s.school ?? {}) as Partial<School>), name: SCHOOL.name, type: SCHOOL.type, town: SCHOOL.city },
    periods,
    activePeriod: active,
    subjects: list('subjects').map((x) => ({
      id: String(x.id),
      periodId: String(x.periodId),
      name: String(x.name ?? ''),
      color: Number(x.color ?? 0) % SUBJECT_COLORS.length,
      teacher: String(x.teacher ?? ''),
      final: x.final == null ? null : Number(x.final),
    })),
    grades: list('grades')
      .filter((g) => g.value != null && Number.isFinite(Number(g.value)))
      .map((g) => ({ id: String(g.id), subjectId: String(g.subjectId), kind: mapKind(String(g.kind ?? '')), value: Number(g.value), date: String(g.date), title: String(g.title ?? ''), note: String(g.note ?? ''), ...(Array.isArray(g.files) && g.files.length ? { files: g.files as FileMeta[] } : {}) })),
    exams: list('exams').map((e) => {
      const k = String(e.kind ?? '')
      return { id: String(e.id), subjectId: String(e.subjectId), date: String(e.date), kind: (EXAM_KINDS as readonly string[]).includes(k) ? k : mapKind(k), title: String(e.title ?? ''), gradeId: e.gradeId ? String(e.gradeId) : null }
    }),
    praktika: Array.isArray(s.praktika) ? (s.praktika as Praktikum[]).map((p) => ({ ...defaultPraktikum(p.periodId), ...p })) : migratePraktikum(s.praktikum as Loose | undefined, active),
    timetable: normTimetable(s.timetable),
    library: normLibrary(s.library),
    settings: {
      tendency: settings.tendency ?? 0.25,
      half: settings.half ?? 'worse',
      weights: { ...DEFAULT_WEIGHTS, ...(settings.weights ?? {}), Schulaufgabe: 1 },
      praktikumInOverall: settings.praktikumInOverall ?? false,
    },
  }
  return Number(s.v ?? 0) < 4 ? toPoints(next) : next
}

/** Altes einzelnes Praktikum (Zeiträume + Bewertungen) in Phasen umwandeln */
function migratePraktikum(old: Loose | undefined, periodId: string): Praktikum[] {
  if (!old) return []
  const p = defaultPraktikum(periodId)
  const blocks = Array.isArray(old.blocks) ? (old.blocks as Loose[]) : []
  const grades = Array.isArray(old.grades) ? (old.grades as Loose[]) : []
  p.phases = p.phases.map((ph, i) => {
    const b = blocks[i]
    const g = grades[i]
    return { ...ph, title: b ? String(b.title ?? '') : '', start: b ? String(b.start ?? '') : '', end: b ? String(b.end ?? '') : '', days: b && Array.isArray(b.days) ? (b.days as number[]) : ph.days, grade: g ? Number(g.value) : null }
  })
  for (const k of ['company', 'department', 'town', 'contact', 'phone', 'email'] as const) p[k] = String(old[k] ?? '')
  p.entries = Array.isArray(old.entries) ? (old.entries as unknown as PraktikumEntry[]) : []
  const used = p.company || p.entries.length || blocks.length || grades.length
  return used ? [p] : []
}

/** unveränderte Kopie der Noten von vor der Umstellung auf Punkte */
const OLD_KEY = `${KEY}:vor-punkten`
/** unlesbare Daten – werden aufgehoben statt überschrieben */
const BROKEN_KEY = `${KEY}:defekt`
const NOTICE_KEY = 'parlix:hinweis:punkte'

export interface StorageState {
  /** letzte Änderung konnte nicht gespeichert werden */
  failed: boolean
  /** gespeicherte Daten waren nicht lesbar */
  broken: boolean
  /** Hinweis „Noten sind jetzt Punkte“ zeigen */
  notice: boolean
}
const stored = (k: string) => {
  try {
    return localStorage.getItem(k) != null
  } catch {
    return false
  }
}
let storage: StorageState = { failed: false, broken: stored(BROKEN_KEY), notice: stored(NOTICE_KEY) }

function load(): NotenState {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
  } catch {
    /* kein Zugriff */
  }
  if (!raw) return fresh()
  let m: NotenState | null = null
  let before: Loose | null = null
  try {
    before = JSON.parse(raw) as Loose
    m = migrate(before)
  } catch {
    /* defekt – siehe unten */
  }
  if (!m) {
    storage = { ...storage, broken: true }
    try {
      localStorage.setItem(BROKEN_KEY, raw)
    } catch {
      /* Speicher voll */
    }
    return fresh()
  }
  if (Number(before?.v ?? 0) < 4) {
    // Umstellung: erst das Original sichern, dann den neuen Stand schreiben
    const changed = (before!.periods as Period[]).some((p) => p.system !== 'punkte') && (m.grades.length > 0 || m.subjects.some((s) => s.final != null) || m.praktika.some((p) => p.phases.some((ph) => ph.grade != null)))
    try {
      if (!stored(OLD_KEY)) localStorage.setItem(OLD_KEY, raw)
      localStorage.setItem(KEY, JSON.stringify(m))
      if (changed) localStorage.setItem(NOTICE_KEY, '1')
    } catch {
      /* Speicher voll – beim nächsten Start erneut */
    }
    if (changed) storage = { ...storage, notice: true }
  }
  return m
}

let state: NotenState = load()
const listeners = new Set<() => void>()

function set(next: NotenState) {
  state = next
  let failed = false
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    failed = true
    // nach der „Gespeichert“-Meldung des Formulars anzeigen, damit sie nicht stehen bleibt
    queueMicrotask(() => toast('Nicht gespeichert', { sub: 'Der Speicher ist voll. Erstelle jetzt unter „Mehr“ eine Sicherung.', icon: 'x' }))
  }
  if (failed !== storage.failed) storage = { ...storage, failed }
  listeners.forEach((l) => l())
}

export function useStorageState(): StorageState {
  return useSyncExternalStore(subscribe, () => storage)
}
export function dismissNotice() {
  try {
    localStorage.removeItem(NOTICE_KEY)
  } catch {
    /* egal */
  }
  storage = { ...storage, notice: false }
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

export const noten = {
  setSchool(p: Partial<School>) {
    set({ ...state, school: { ...state.school, ...p, name: SCHOOL.name, type: SCHOOL.type, town: SCHOOL.city } })
  },
  addSubjects(names: string[]) {
    const pid = state.activePeriod
    const existing = state.subjects.filter((s) => s.periodId === pid)
    const used = new Set(existing.map((s) => s.name.toLowerCase()))
    const add = names
      .filter((n) => n.trim() && !used.has(n.trim().toLowerCase()))
      .map<Subject>((n, i) => ({ id: uid('s'), periodId: pid, name: n.trim(), color: (existing.length + i) % SUBJECT_COLORS.length, teacher: '', final: null }))
    set({ ...state, subjects: [...state.subjects, ...add] })
    return add
  },
  newSubject(): Subject {
    const n = state.subjects.filter((s) => s.periodId === state.activePeriod).length
    return { id: uid('s'), periodId: state.activePeriod, name: '', color: n % SUBJECT_COLORS.length, teacher: '', final: null }
  },
  saveSubject(sub: Subject) {
    const has = state.subjects.some((s) => s.id === sub.id)
    set({ ...state, subjects: has ? state.subjects.map((s) => (s.id === sub.id ? sub : s)) : [...state.subjects, sub] })
  },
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
    const copied = copyFrom ? state.subjects.filter((s) => s.periodId === copyFrom).map((s) => ({ ...s, id: uid('s'), periodId: p.id, final: null })) : []
    set({ ...state, periods: [...state.periods, p], activePeriod: p.id, subjects: [...state.subjects, ...copied] })
  },
  savePeriod(p: Period) {
    set({ ...state, periods: state.periods.map((x) => (x.id === p.id ? p : x)) })
  },
  removePeriod(id: string) {
    if (state.periods.length <= 1) return
    const prak = state.praktika.filter((p) => p.periodId !== id)
    const subIds = new Set(state.subjects.filter((s) => s.periodId === id).map((s) => s.id))
    const periods = state.periods.filter((p) => p.id !== id)
    set({
      ...state,
      periods,
      activePeriod: state.activePeriod === id ? periods[periods.length - 1].id : state.activePeriod,
      subjects: state.subjects.filter((s) => !subIds.has(s.id)),
      grades: state.grades.filter((g) => !subIds.has(g.subjectId)),
      exams: state.exams.filter((e) => !subIds.has(e.subjectId)),
      praktika: prak,
    })
  },
  setSettings(p: Partial<NotenSettings>) {
    set({ ...state, settings: { ...state.settings, ...p } })
  },
  /** Praktikum des aktiven Halbjahrs ändern */
  setPraktikum(p: Partial<Praktikum>, periodId = state.activePeriod) {
    const cur = praktikumFor(state, periodId)
    const next = { ...cur, ...p, periodId }
    const has = state.praktika.some((x) => x.periodId === periodId)
    set({ ...state, praktika: has ? state.praktika.map((x) => (x.periodId === periodId ? next : x)) : [...state.praktika, next] })
  },
  savePhase(ph: PraktikumPhase, periodId = state.activePeriod) {
    const cur = praktikumFor(state, periodId)
    noten.setPraktikum({ phases: cur.phases.map((x) => (x.id === ph.id ? ph : x)) }, periodId)
  },
  saveEntry(e: PraktikumEntry, periodId = state.activePeriod) {
    const list = praktikumFor(state, periodId).entries
    noten.setPraktikum({ entries: list.some((x) => x.id === e.id) ? list.map((x) => (x.id === e.id ? e : x)) : [...list, e] }, periodId)
  },
  /** mehrere Tage auf einmal setzen (z. B. alle vergangenen Tage mit Standardstunden füllen) */
  saveEntries(list: PraktikumEntry[], periodId = state.activePeriod) {
    const cur = praktikumFor(state, periodId).entries
    const byId = new Map(cur.map((e) => [e.id, e]))
    for (const e of list) byId.set(e.id, e)
    noten.setPraktikum({ entries: [...byId.values()] }, periodId)
  },
  removeEntry(id: string, periodId = state.activePeriod) {
    noten.setPraktikum({ entries: praktikumFor(state, periodId).entries.filter((e) => e.id !== id) }, periodId)
  },
  exportJson(files?: Record<string, string>): string {
    return JSON.stringify({ app: 'parlix-schule', exported: new Date().toISOString(), data: state, files: files ?? {} })
  },
  importJson(text: string): boolean {
    try {
      const parsed = JSON.parse(text)
      const m = migrate(parsed?.data ?? parsed)
      if (!m) return false
      set(m)
      return true
    } catch {
      return false
    }
  },
  saveCourse(c: TTCourse) {
    const tt = state.timetable
    const courses = tt.courses.some((x) => x.id === c.id) ? tt.courses.map((x) => (x.id === c.id ? c : x)) : [...tt.courses, c]
    set({ ...state, timetable: { ...tt, courses } })
  },
  removeCourse(id: string) {
    const tt = state.timetable
    set({ ...state, timetable: { ...tt, courses: tt.courses.filter((x) => x.id !== id), lessons: tt.lessons.filter((l) => l.courseId !== id) } })
  },
  /** Stunde setzen (ersetzt, was in diesem Feld stand) */
  setLesson(day: number, slot: number, courseId: string, room = '') {
    const tt = state.timetable
    const rest = tt.lessons.filter((l) => !(l.day === day && l.slot === slot))
    set({ ...state, timetable: { ...tt, lessons: [...rest, { id: uid('l'), day, slot, courseId, room }] } })
  },
  clearLesson(day: number, slot: number) {
    const tt = state.timetable
    set({ ...state, timetable: { ...tt, lessons: tt.lessons.filter((l) => !(l.day === day && l.slot === slot)) } })
  },
  saveSlots(slots: TTSlot[]) {
    const tt = state.timetable
    set({ ...state, timetable: { ...tt, slots, lessons: tt.lessons.filter((l) => l.slot < slots.length) } })
  },
  setTimetable(t: Timetable) {
    set({ ...state, timetable: t })
  },
  /** wirklich alles löschen – auch Sprachen-Fortschritt, alte Kopien und Hinweise */
  reset() {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('parlix:')) localStorage.removeItem(k)
    } catch {
      /* kein Zugriff */
    }
    storage = { failed: false, broken: false, notice: false }
    set(fresh())
  },
  libAdd(items: LibItem[]) {
    set({ ...state, library: { ...state.library, items: [...items, ...state.library.items] } })
  },
  libSave(item: LibItem) {
    set({ ...state, library: { ...state.library, items: state.library.items.map((x) => (x.id === item.id ? item : x)) } })
  },
  libRemove(id: string) {
    set({ ...state, library: { ...state.library, items: state.library.items.filter((x) => x.id !== id) } })
  },
  libSaveCat(c: LibCat) {
    const l = state.library
    const cats = l.cats.some((x) => x.id === c.id) ? l.cats.map((x) => (x.id === c.id ? c : x)) : [...l.cats, c]
    set({ ...state, library: { ...l, cats } })
  },
  /** Bereich löschen – seine Einträge wandern nach „Allgemein“ */
  libRemoveCat(id: string) {
    const l = state.library
    if (id === LIB_DEFAULT_CAT.id) return
    const fallback = `c:${l.cats.find((c) => c.id === LIB_DEFAULT_CAT.id)?.id ?? LIB_DEFAULT_CAT.id}`
    set({ ...state, library: { cats: l.cats.filter((c) => c.id !== id), items: l.items.map((x) => (x.star === `c:${id}` ? { ...x, star: fallback } : x)) } })
  },
  /** Zustand merken / wiederherstellen (für „Rückgängig“) */
  snapshot(): NotenState {
    undoable = { state, at: Date.now() }
    return state
  },
  restore(s: NotenState) {
    set(s)
  },
  _replace(s: NotenState) {
    set(s)
  },
}

export function newGrade(sub: Subject, kind: Kind = 'Schulaufgabe'): Grade {
  return { id: uid('g'), subjectId: sub.id, kind, value: NaN, date: todayStr(), title: '', note: '' }
}

let undoable: { state: NotenState; at: number } | null = null
let importing = false
export function setImporting(on: boolean) {
  importing = on
}

/** Fotos/Dateien, auf die nichts mehr verweist, aus dem Gerätespeicher räumen.
 * Junge Dateien (< 30 Min) bleiben – sie können gerade in einem offenen
 * Formular hängen oder per „Rückgängig“ zurückkommen. */
export async function gcFiles() {
  // Daten nicht lesbar oder Sicherung wird gerade geladen → nichts anfassen
  if (storage.broken || importing) return
  const used = new Set<string>()
  // solange „Rückgängig“ möglich ist, zählen auch die Dateien des vorigen Stands
  for (const st of undoable && Date.now() - undoable.at < 8000 ? [state, undoable.state] : [state]) {
    for (const g of st.grades) for (const f of g.files ?? []) used.add(f.id)
    for (const p of st.praktika) for (const ph of p.phases) for (const f of ph.files) used.add(f.id)
    for (const it of st.library.items) if (it.file) used.add(it.file.id)
  }
  const ids = await listBlobIds().catch(() => [] as string[])
  const now = Date.now()
  for (const id of ids) {
    if (used.has(id)) continue
    const t = parseInt(id.split('-')[1] ?? '', 36)
    if (!Number.isFinite(t) || now - t < 30 * 60_000) continue
    await deleteBlob(id).catch(() => undefined)
  }
}

export function daysUntil(date: string): number {
  const a = parseDate(date).getTime()
  const t = new Date()
  const b = new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime()
  return Math.round((a - b) / 86400000)
}

export function dateText(date: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }): string {
  return parseDate(date).toLocaleDateString('de-DE', opts)
}

export function firstName(s: School): string {
  return s.student.trim().split(/\s+/)[0] ?? ''
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return ''
  return ((parts[0][0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

export function schoolLine(s: School): string {
  return [SCHOOL.short, s.klasse ? `Klasse ${s.klasse}` : ''].filter(Boolean).join(' · ')
}
