/* WebUntis-Anbindung (optional).
 * - Zugangsdaten liegen auf diesem Gerät (localStorage, nicht in der Sicherungsdatei) und
 *   gehen bei jedem Abruf über den Verbindungsserver an WebUntis.
 * - Anfragen laufen über den kleinen Parlix-Verbindungsserver (WebUntis erlaubt
 *   keine direkten Anfragen von Webseiten), der nur an die RWF-FOS weiterleitet.
 * - Geholt werden: Stundenplan dieser + nächster Woche (mit Ausfällen/Vertretungen)
 *   und die Nachrichten des Tages. Persönliche Nachrichten bewusst nicht. */
import { useSyncExternalStore } from 'react'
import type { Timetable, TTCourse, TTLesson, TTSlot } from './noten'
import { TT_COLORS, minutes, mondayOf } from './noten'
import { todayStr, uid } from './util'

/** Adresse des Verbindungsservers (Cloudflare Worker). Leer = noch nicht eingerichtet. */
export const UNTIS_PROXY_DEFAULT = 'https://parlix-untis.singhsamreen500.workers.dev'
export const UNTIS_SCHOOL = { server: 'fos-fassbinder.webuntis.com', school: 'fos-fassbinder', label: 'R.W.Fassbinder FOS München' }

const KEY = 'parlix:untis'
const DATA_KEY = 'parlix:untis:data'
const MIN_GAP = 5 * 60_000

export interface UntisAccount {
  user: string
  pass: string
  proxy: string
  personType: number
  personId: number
  klasseId: number
  connectedAt: number
  /** WebUntis hat das Passwort abgelehnt → nicht mehr automatisch versuchen (sonst droht eine Kontosperre) */
  rejected?: boolean
}
export interface UntisPeriod {
  id: number
  date: string
  start: string
  end: string
  subject: string
  subjectLong: string
  teacher: string
  teacherOrig: string
  room: string
  roomOrig: string
  /** '' normal · 'cancelled' Entfall · 'irregular' Vertretung/Verlegung */
  code: '' | 'cancelled' | 'irregular'
  text: string
}
export interface UntisNews {
  id: string
  subject: string
  text: string
}
export interface UntisData {
  fetched: number
  from: string
  to: string
  periods: UntisPeriod[]
  news: UntisNews[]
  newsDate: string
}
interface UntisState {
  account: UntisAccount | null
  data: UntisData | null
  syncing: boolean
  error: string
  proxy: string
}

function read<T>(k: string): T | null {
  try {
    const raw = localStorage.getItem(k)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}
function write(k: string, v: unknown) {
  try {
    if (v == null) localStorage.removeItem(k)
    else localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* Speicher voll */
  }
}

let state: UntisState = {
  account: read<UntisAccount>(KEY),
  data: read<UntisData>(DATA_KEY),
  syncing: false,
  error: '',
  proxy: read<string>(`${KEY}:proxy`) ?? UNTIS_PROXY_DEFAULT,
}
const listeners = new Set<() => void>()
function set(p: Partial<UntisState>) {
  state = { ...state, ...p }
  listeners.forEach((l) => l())
}
export function useUntis(): UntisState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}
export const getUntis = () => state

export function setProxy(url: string) {
  const clean = url.trim().replace(/\/+$/, '')
  write(`${KEY}:proxy`, clean || null)
  set({ proxy: clean || UNTIS_PROXY_DEFAULT })
}

/* ---------------- Netzwerk ---------------- */

class UntisError extends Error {
  code: number
  constructor(message: string, code = 0) {
    super(message)
    this.code = code
  }
}

const ymd = (iso: string) => Number(iso.replace(/-/g, ''))
const isoOf = (n: number) => {
  const s = String(n)
  return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`
}
const hm = (n: number) => {
  const s = String(n).padStart(4, '0')
  return `${s.slice(0, 2)}:${s.slice(2)}`
}
const addDaysIso = (iso: string, n: number) => {
  const [y, m, d] = iso.split('-').map(Number)
  return todayStr(new Date(y, m - 1, d + n))
}

async function call<T>(proxy: string, method: string, params: unknown, session?: string): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${proxy}/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(session ? { 'X-Untis-Session': session } : {}) },
      body: JSON.stringify({ id: uid('r'), method, params, jsonrpc: '2.0' }),
    })
  } catch {
    throw new UntisError('Keine Verbindung zum Server. Bist du online?')
  }
  let body: { result?: T; error?: { code: number; message: string } }
  try {
    body = await res.json()
  } catch {
    throw new UntisError('WebUntis hat unerwartet geantwortet.')
  }
  if (body.error) {
    const c = body.error.code
    if (c === -8504) throw new UntisError('Benutzername oder Passwort stimmt nicht.', c)
    if (c === -8520) throw new UntisError('Die Anmeldung ist abgelaufen.', c)
    if (c === -8509 || c === -8501) throw new UntisError('Dafür hat dein Konto in WebUntis keine Berechtigung.', c)
    throw new UntisError(body.error.message || 'WebUntis meldet einen Fehler.', c)
  }
  return body.result as T
}

interface AuthResult {
  sessionId: string
  personType: number
  personId: number
  klasseId: number
}
interface RawEl {
  id: number
  name?: string
  longname?: string
  orgid?: number
  orgname?: string
}
interface RawPeriod {
  id: number
  date: number
  startTime: number
  endTime: number
  su?: RawEl[]
  te?: RawEl[]
  ro?: RawEl[]
  code?: string
  substText?: string
  lstext?: string
  info?: string
}

function mapPeriod(p: RawPeriod): UntisPeriod {
  const su = p.su?.[0]
  const te = p.te ?? []
  const ro = p.ro ?? []
  return {
    id: p.id,
    date: isoOf(p.date),
    start: hm(p.startTime),
    end: hm(p.endTime),
    subject: su?.name ?? p.lstext ?? '',
    subjectLong: su?.longname ?? su?.name ?? p.lstext ?? '',
    teacher: te.map((t) => t.name ?? '').filter(Boolean).join(', '),
    teacherOrig: te.map((t) => t.orgname ?? '').filter(Boolean).join(', '),
    room: ro.map((r) => r.name ?? '').filter(Boolean).join(', '),
    roomOrig: ro.map((r) => r.orgname ?? '').filter(Boolean).join(', '),
    code: p.code === 'cancelled' ? 'cancelled' : p.code === 'irregular' ? 'irregular' : '',
    text: [p.substText, p.info].filter(Boolean).join(' · '),
  }
}

/** HTML aus WebUntis sicher in reinen Text verwandeln */
function plain(html: string): string {
  const safe = html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
  const doc = new DOMParser().parseFromString(`<div>${safe.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n')}</div>`, 'text/html')
  return (doc.body.textContent ?? '').replace(/\n{3,}/g, '\n\n').trim()
}

async function fetchNews(proxy: string, session: string, iso: string): Promise<UntisNews[]> {
  try {
    const res = await fetch(`${proxy}/news?date=${ymd(iso)}`, { headers: { 'X-Untis-Session': session } })
    if (!res.ok) return []
    const body = await res.json()
    const list = (body?.data?.messagesOfDay ?? []) as { id: number; subject?: string; text?: string }[]
    return list.map((m) => ({ id: String(m.id), subject: plain(m.subject ?? ''), text: plain(m.text ?? '') })).filter((m) => m.subject || m.text)
  } catch {
    return []
  }
}

/** Anmelden, Daten holen, wieder abmelden */
async function session<T>(acc: Pick<UntisAccount, 'user' | 'pass' | 'proxy'>, fn: (sid: string, auth: AuthResult) => Promise<T>): Promise<T> {
  const auth = await call<AuthResult>(acc.proxy, 'authenticate', { user: acc.user, password: acc.pass, client: 'Parlix' })
  if (!auth?.sessionId) throw new UntisError('Anmeldung fehlgeschlagen.')
  try {
    return await fn(auth.sessionId, auth)
  } finally {
    call(acc.proxy, 'logout', {}, auth.sessionId).catch(() => undefined)
  }
}

async function load(acc: UntisAccount, sid: string, auth: AuthResult): Promise<UntisData> {
  const today = todayStr()
  const from = todayStr(mondayOf(new Date()))
  const to = addDaysIso(from, 13)
  const element = auth.personType === 5 || acc.personType === 5 ? { id: auth.personId || acc.personId, type: 5 } : { id: auth.klasseId || acc.klasseId, type: 1 }
  const fields = ['id', 'name', 'longname']
  const raw = await call<RawPeriod[]>(
    acc.proxy,
    'getTimetable',
    { options: { element, startDate: ymd(from), endDate: ymd(to), showInfo: true, showSubstText: true, showLsText: true, subjectFields: fields, teacherFields: fields, roomFields: fields, klasseFields: fields } },
    sid,
  )
  const periods = (raw ?? []).map(mapPeriod).sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start))
  const news = await fetchNews(acc.proxy, sid, today)
  return { fetched: Date.now(), from, to, periods, news, newsDate: today }
}

/* ---------------- Aktionen ---------------- */

export async function connect(user: string, pass: string): Promise<boolean> {
  const proxy = state.proxy
  if (!proxy) {
    set({ error: 'Der Verbindungsserver ist noch nicht eingerichtet.' })
    return false
  }
  set({ syncing: true, error: '' })
  try {
    const result = await session({ user, pass, proxy }, async (sid, auth) => {
      const acc: UntisAccount = { user, pass, proxy, personType: auth.personType, personId: auth.personId, klasseId: auth.klasseId, connectedAt: Date.now() }
      const data = await load(acc, sid, auth)
      return { acc, data }
    })
    write(KEY, result.acc)
    write(DATA_KEY, result.data)
    set({ account: result.acc, data: result.data, syncing: false })
    return true
  } catch (e) {
    set({ syncing: false, error: (e as Error).message })
    return false
  }
}

let running: Promise<void> | null = null
let lastTry = 0
export function sync(force = false): Promise<void> {
  const acc = state.account
  if (!acc || acc.rejected || !state.proxy) return Promise.resolve()
  // auch fehlgeschlagene Versuche zählen, sonst meldet sich Parlix bei jedem App-Wechsel neu an
  if (!force && Date.now() - Math.max(lastTry, state.data?.fetched ?? 0) < MIN_GAP) return Promise.resolve()
  if (running) return running
  lastTry = Date.now()
  set({ syncing: true, error: '' })
  running = session({ ...acc, proxy: state.proxy }, (sid, auth) => load(acc, sid, auth))
    .then((data) => {
      // inzwischen getrennt oder neu angemeldet → altes Ergebnis verwerfen
      if (state.account !== acc) return
      write(DATA_KEY, data)
      set({ data, syncing: false })
    })
    .catch((e) => {
      if (state.account !== acc) return
      if (e instanceof UntisError && e.code === -8504) {
        const account = { ...acc, rejected: true }
        write(KEY, account)
        set({ account, syncing: false, error: 'WebUntis hat dein Passwort abgelehnt. Bitte melde dich neu an.' })
      } else set({ syncing: false, error: (e as Error).message })
    })
    .finally(() => {
      running = null
    })
  return running
}

export function disconnect() {
  write(KEY, null)
  write(DATA_KEY, null)
  set({ account: null, data: null, syncing: false, error: '' })
}

/* ---------------- Auswertung ---------------- */

export interface BlockInfo {
  state: 'normal' | 'cancelled' | 'changed'
  periods: UntisPeriod[]
  note: string
  /** kurz für enge Felder im Wochenplan */
  short: string
}

/** Was WebUntis für einen Block (z. B. 08:00–09:30) an einem Tag meldet */
export function blockInfo(data: UntisData | null, date: string, start: string, end: string): BlockInfo | null {
  if (!data || date < data.from || date > data.to) return null
  const s = minutes(start)
  const e = minutes(end)
  const ps = data.periods.filter((p) => p.date === date && minutes(p.start) < e && minutes(p.end) > s)
  if (!ps.length) return null
  const live = ps.filter((p) => p.code !== 'cancelled')
  if (!live.length) return { state: 'cancelled', periods: ps, note: ps.find((p) => p.text)?.text ?? 'Entfällt', short: 'Entfall' }
  const changed = ps.find((p) => p.code === 'irregular' || p.roomOrig || p.teacherOrig || (p.code === 'cancelled' && live.length))
  if (!changed) return { state: 'normal', periods: ps, note: '', short: '' }
  const short = changed.code === 'cancelled' ? 'teils Entfall' : changed.roomOrig && changed.room ? `→ ${changed.room}` : changed.teacherOrig && changed.teacher ? `Vertr. ${changed.teacher}` : 'Änderung'
  return { state: 'changed', periods: ps, note: changeText(changed, ps), short }
}

function changeText(p: UntisPeriod, all: UntisPeriod[]): string {
  if (p.code === 'cancelled') return `${p.start} – ${p.end} entfällt`
  const parts: string[] = []
  if (p.roomOrig && p.room) parts.push(`Raum ${p.room} statt ${p.roomOrig}`)
  if (p.teacherOrig && p.teacher) parts.push(`Vertretung: ${p.teacher}`)
  if (!parts.length && p.code === 'irregular') parts.push(all.length > 1 ? `${p.start} geändert` : 'Geändert')
  if (p.text) parts.push(p.text)
  return parts.join(' · ')
}

export interface UntisChange {
  date: string
  start: string
  end: string
  subject: string
  kind: 'cancelled' | 'changed'
  text: string
}

/** Alle Änderungen ab heute (zusammengefasste Doppelstunden) */
export function changes(data: UntisData | null, from = todayStr()): UntisChange[] {
  if (!data) return []
  const out: UntisChange[] = []
  for (const p of data.periods) {
    if (p.date < from) continue
    const kind = p.code === 'cancelled' ? 'cancelled' : p.code === 'irregular' || p.roomOrig || p.teacherOrig ? 'changed' : null
    if (!kind) continue
    const text = kind === 'cancelled' ? p.text || 'Entfällt' : changeText(p, [p])
    const last = out[out.length - 1]
    if (last && last.date === p.date && last.subject === (p.subjectLong || p.subject) && last.kind === kind && last.end === p.start && last.text === text) {
      last.end = p.end
      continue
    }
    out.push({ date: p.date, start: p.start, end: p.end, subject: p.subjectLong || p.subject, kind, text })
  }
  return out
}

/** Grundplan aus einer WebUntis-Woche bauen (ohne Ausfälle), passend zu Parlix-Blöcken */
export function baseTimetable(data: UntisData, slots: TTSlot[]): Timetable | null {
  const weekStart = data.from
  const days = [0, 1, 2, 3, 4].map((i) => addDaysIso(weekStart, i))
  const courses = new Map<string, TTCourse>()
  const lessons: TTLesson[] = []
  days.forEach((date, day) => {
    slots.forEach((sl, slot) => {
      const s = minutes(sl.start)
      const e = minutes(sl.end)
      // auch abgesagte Stunden zählen für den Grundplan – es ist ja das reguläre Fach
      const ps = data.periods.filter((p) => p.date === date && minutes(p.start) < e && minutes(p.end) > s)
      const p = ps[0]
      if (!p || !(p.subject || p.subjectLong)) return
      const key = p.subject || p.subjectLong
      let c = courses.get(key)
      if (!c) {
        c = { id: uid('c'), short: (p.subject || p.subjectLong).slice(0, 6), name: p.subjectLong || p.subject, teacher: p.teacherOrig || p.teacher, room: p.roomOrig || p.room, color: TT_COLORS[courses.size % TT_COLORS.length], subjectId: null }
        courses.set(key, c)
      }
      lessons.push({ id: uid('l'), day, slot, courseId: c.id, room: (p.roomOrig || p.room) !== c.room ? p.roomOrig || p.room : '' })
    })
  })
  if (!lessons.length) return null
  return { slots, courses: [...courses.values()], lessons }
}

/** Beim Öffnen und alle paar Minuten (nur sichtbar) aktualisieren */
let auto = false
export function startAutoSync() {
  if (auto) return
  auto = true
  const tick = () => {
    if (!document.hidden && state.account) void sync()
  }
  tick()
  document.addEventListener('visibilitychange', tick)
  window.setInterval(tick, 10 * 60_000)
}
