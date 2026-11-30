import { useSyncExternalStore } from 'react'
import { todayStr, uid } from './util'

/* ============ Parlix Schule – Datenmodell, Speicher und Rechenlogik ============
 * Notensysteme:
 *  - noten:  1–6 mit Tendenzen (1+, 2-, …)
 *  - punkte: 0–15 Punkte (Oberstufe, KMK-Schlüssel)
 *  - komma:  Kommanoten 1,0–6,0
 * Gewichtung über die Notenart: Schulaufgabe zählt doppelt, Kurzarbeit, Mündlich
 * und Praktikum einfach (in den Einstellungen änderbar).
 */

export type System = 'noten' | 'punkte' | 'komma'

export const KINDS = ['Schulaufgabe', 'Kurzarbeit', 'Mündlich', 'Praktikum'] as const
export type Kind = (typeof KINDS)[number]
export const EXAM_KINDS = [...KINDS, 'Sonstiges'] as const
export const DEFAULT_WEIGHTS: Record<Kind, number> = { Schulaufgabe: 2, Kurzarbeit: 1, Mündlich: 1, Praktikum: 1 }

export interface Period {
  id: string
  name: string
  system: System
  created: number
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
  v: 3
  school: School
  periods: Period[]
  activePeriod: string
  subjects: Subject[]
  grades: Grade[]
  exams: Exam[]
  /** ein Praktikum je Halbjahr */
  praktika: Praktikum[]
  settings: NotenSettings
}

export const SCHOOL_TYPES = ['Gymnasium', 'Realschule', 'Mittelschule', 'Gesamtschule', 'FOS', 'BOS', 'Berufsschule', 'Berufsfachschule', 'Fachschule', 'Andere']

export const SUBJECT_PRESETS = [
  'Deutsch', 'Englisch', 'Mathematik', 'Französisch', 'Spanisch', 'Latein', 'Physik', 'Chemie', 'Biologie', 'Informatik',
  'Geschichte', 'Sozialkunde', 'Geografie', 'Wirtschaft', 'BWR', 'Pädagogik', 'Psychologie', 'Technologie', 'Religion', 'Ethik', 'Kunst', 'Musik', 'Sport',
]

/** Gedämpfte Fachfarben passend zu Dunkelblau / Grau / Beige */
export const SUBJECT_COLORS = ['#9fb1c9', '#d8c4a0', '#a8c3a0', '#c9a9a6', '#b5abc8', '#8fb3b0', '#d4b483', '#a3a9b5', '#c2b59b', '#93a7c0', '#c6a58f', '#b0bfa3']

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

export function avgText(v: number | null, s: System): string {
  if (v == null) return '–'
  return s === 'punkte' ? comma(v, 1) : comma(v, 2)
}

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

/** Gewichteter Schnitt: jede Note zählt mit dem Gewicht ihrer Art */
export function weightedAvg(grades: { kind: string; value: number }[], w: NotenSettings['weights']): number | null {
  let sum = 0
  let ws = 0
  for (const g of grades) {
    const k = weightOf(g.kind, w)
    sum += g.value * k
    ws += k
  }
  return ws > 0 ? sum / ws : null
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
    if (b.days.includes(isoWeekday(d))) out.push(todayStr(d))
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
export function halfName(d = new Date()): string {
  const m = d.getMonth()
  return `${m >= 7 || m === 0 ? '1' : '2'}. Halbjahr ${schoolYear(d)}`
}

function fresh(): NotenState {
  const p: Period = { id: uid('p'), name: halfName(), system: 'noten', created: Date.now() }
  return {
    v: 3,
    school: { student: '', name: '', type: '', town: '', klasse: '' },
    periods: [p],
    activePeriod: p.id,
    subjects: [],
    grades: [],
    exams: [],
    praktika: [],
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

function migrate(raw: unknown): NotenState | null {
  const s = raw as Loose | null
  if (!s || !Array.isArray(s.periods) || !s.periods.length) return null
  const d = fresh()
  const periods = s.periods as Period[]
  const settings = (s.settings ?? {}) as Partial<NotenSettings>
  const list = (k: string) => (Array.isArray(s[k]) ? (s[k] as Loose[]) : [])
  const active = periods.some((p) => p.id === s.activePeriod) ? (s.activePeriod as string) : periods[0].id
  return {
    v: 3,
    school: { ...d.school, ...((s.school ?? {}) as Partial<School>) },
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
      .map((g) => ({ id: String(g.id), subjectId: String(g.subjectId), kind: mapKind(String(g.kind ?? '')), value: Number(g.value), date: String(g.date), title: String(g.title ?? ''), note: String(g.note ?? '') })),
    exams: list('exams').map((e) => {
      const k = String(e.kind ?? '')
      return { id: String(e.id), subjectId: String(e.subjectId), date: String(e.date), kind: (EXAM_KINDS as readonly string[]).includes(k) ? k : mapKind(k), title: String(e.title ?? ''), gradeId: e.gradeId ? String(e.gradeId) : null }
    }),
    praktika: Array.isArray(s.praktika) ? (s.praktika as Praktikum[]).map((p) => ({ ...defaultPraktikum(p.periodId), ...p })) : migratePraktikum(s.praktikum as Loose | undefined, active),
    settings: {
      tendency: settings.tendency ?? 0.25,
      half: settings.half ?? 'worse',
      weights: { ...DEFAULT_WEIGHTS, ...(settings.weights ?? {}) },
      praktikumInOverall: settings.praktikumInOverall ?? false,
    },
  }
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

function load(): NotenState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const m = migrate(JSON.parse(raw))
      if (m) return m
    }
  } catch {
    /* defekte Daten → neu anfangen */
  }
  return fresh()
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

export const noten = {
  setSchool(p: Partial<School>) {
    set({ ...state, school: { ...state.school, ...p } })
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
  reset() {
    set(fresh())
  },
  _replace(s: NotenState) {
    set(s)
  },
}

export function newGrade(sub: Subject, kind: Kind = 'Schulaufgabe'): Grade {
  return { id: uid('g'), subjectId: sub.id, kind, value: NaN, date: todayStr(), title: '', note: '' }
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
  return [s.name, s.klasse ? `Klasse ${s.klasse}` : ''].filter(Boolean).join(' · ')
}
