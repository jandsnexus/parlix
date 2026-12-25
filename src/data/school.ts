/* Parlix ist für genau eine Schule gemacht:
 * Städtische Rainer-Werner-Fassbinder-Fachoberschule für Sozialwesen, München.
 *
 * Quellen (Stand Dezember 2026):
 * - rwf-fos.de/kontakt, Schulhandbuch der RWF-FOS, fpA-Handbuch 2026/27
 * - Ferien: Bayerisches Ministerialblatt 2022 Nr. 747 (Ferienordnung bis 2029/30)
 * Personen und Räume stammen aus dem Schulhandbuch und können sich ändern. */

export const SCHOOL = {
  name: 'Städtische Rainer-Werner-Fassbinder-Fachoberschule für Sozialwesen',
  short: 'RWF-FOS München',
  type: 'Fachoberschule',
  direction: 'Sozialwesen',
  carrier: 'Landeshauptstadt München · Referat für Bildung und Sport',
  street: 'Schlierseestraße 47',
  zip: '81539',
  city: 'München',
  district: 'Obergiesing · Anton-Fingerle-Zentrum',
  phone: '089 233 43800',
  phoneHref: 'tel:+498923343800',
  fax: '089 233 43803',
  email: 'fos-sozialwesen@muenchen.de',
  web: 'https://rwf-fos.de',
  webLabel: 'rwf-fos.de',
  maps: 'https://www.google.com/maps/search/?api=1&query=Schlierseestra%C3%9Fe+47%2C+81539+M%C3%BCnchen',
  photo: './schule-rwf.webp',
  secretariat: {
    room: '2. Stock, rechter Treppenaufgang, Raum 257',
    hours: [
      ['Montag', '7:30 – 12:00 · 13:00 – 15:00'],
      ['Dienstag', '7:30 – 12:00'],
      ['Mittwoch', '7:30 – 12:00 · 13:00 – 15:00'],
      ['Donnerstag', '7:30 – 12:00'],
      ['Freitag', '7:30 – 14:00'],
    ] as [string, string][],
    note: 'Für Schüler*innen nur in den Pausen. In den Ferien geschlossen – außer in der ersten und letzten Sommerferienwoche, Mo–Fr 8–12 Uhr.',
  },
  /** Unterrichtszeiten laut Schulhandbuch */
  periods: [
    ['1.', '08:00', '08:45'],
    ['2.', '08:45', '09:30'],
    ['Pause', '09:30', '09:50'],
    ['3.', '09:50', '10:35'],
    ['4.', '10:35', '11:20'],
    ['Pause', '11:20', '11:40'],
    ['5.', '11:40', '12:25'],
    ['6.', '12:25', '13:10'],
    ['Mittagspause', '13:10', '13:45'],
    ['7.', '13:45', '14:30'],
    ['8.', '14:30', '15:15'],
    ['Pause', '15:15', '15:30'],
    ['9.', '15:30', '16:15'],
    ['10.', '16:15', '17:00'],
  ] as [string, string, string][],
  leadership: [
    ['Schulleiter', 'Anton Steiger'],
    ['Stellvertretung', 'Torsten Vierke'],
    ['Leitung fachpraktische Ausbildung', 'Bettina Sterr'],
    ['fpA-Team', 'Sandra Ilg'],
  ] as [string, string][],
  /** Beratung – vertraulich und kostenlos */
  help: [
    { title: 'Schulsozialarbeit', who: 'Ahmad Ismail', where: 'Raum 180 · Mi 8–14 Uhr', phone: '089 233 43804', tel: 'tel:+498923343804' },
    { title: 'Schulpsychologie', who: 'Jana Schmid', where: 'Raum 354A · auch bei Suchtfragen', phone: '089 233 43819', tel: 'tel:+498923343819' },
    { title: 'Schullaufbahn-, Studien- & Berufsberatung', who: 'Sirin Tektas', where: 'Raum 180', phone: '089 233 43804', tel: 'tel:+498923343804' },
    { title: 'Vertrauenslehrkräfte', who: 'Frau Perlinger · Herr Negenborn', where: 'Lehrkräftezimmer' },
  ],
  /** Kurz & wichtig aus dem Schulhandbuch */
  rules: [
    { title: 'Krank?', text: 'Kein Anruf nötig – am 1. Krankheitstag Entschuldigung oder Attest an die Schule schicken (mit Klasse/Lehrkraft).' },
    { title: 'Selbst entschuldigen', text: 'Schriftlich mit Grund, innerhalb von 2 Tagen nach Rückkehr in den Klassenordner. 11. Klasse: 4 Tage pro Schuljahr, 12./13.: 6 Tage – höchstens 3 am Stück.' },
    { title: 'Attest', text: 'Ab dem 4. Krankheitstag und immer bei Schulaufgabe, Referat oder Projekt – innerhalb von 10 Tagen.' },
    { title: 'Verspätung', text: 'Bis 90 Minuten zählt als Verspätung. Ab 5 Verspätungen in 3 Wochen (spätestens bei 10) gibt es einen Verweis. Fehlzeiten selbst in WebUntis prüfen.' },
    { title: 'Schulaufgaben & Kurzarbeiten', text: 'Mindestens eine Woche vorher angekündigt. Höchstens eine Schulaufgabe pro Tag und zwei pro Woche.' },
  ],
}

/* ---------- Fachpraktische Ausbildung 2026/27 ---------- */

export interface FpaBlock {
  start: string
  end: string
}
/** Praktikumszeiten 2026/27 laut fpA-Handbuch: Zeitgruppe A = 11A–F, B = 11G–L */
export const FPA_2026: Record<'A' | 'B', { h1: FpaBlock[]; h2: FpaBlock[] }> = {
  A: {
    h1: [
      { start: '2026-09-22', end: '2026-10-09' },
      { start: '2026-11-09', end: '2026-11-27' },
      { start: '2027-01-11', end: '2027-01-22' },
    ],
    h2: [
      { start: '2027-02-22', end: '2027-03-12' },
      { start: '2027-04-19', end: '2027-05-14' },
      { start: '2027-06-21', end: '2027-07-09' },
    ],
  },
  B: {
    h1: [
      { start: '2026-10-12', end: '2026-10-30' },
      { start: '2026-11-30', end: '2026-12-22' },
      { start: '2027-01-25', end: '2027-02-19' },
    ],
    h2: [
      { start: '2027-03-15', end: '2027-04-16' },
      { start: '2027-05-31', end: '2027-06-18' },
      { start: '2027-07-12', end: '2027-07-23' },
    ],
  },
}
export const FPA_RULES = [
  '38 Stunden pro Woche: 32 in der Praktikumsstelle, 3 Eigenarbeit, 3 fpA/fpV in der Schule.',
  'Krank: Praktikumsstelle vor Dienstbeginn anrufen. Höchstens 2 Tage Selbstentschuldigung pro Halbjahr, sonst Attest bis zum 10. Tag.',
  'Bis zu 5 Krankheitstage pro Halbjahr – weitere müssen nachgeholt werden. Mehr als 5 unentschuldigte Tage = fpA nicht bestanden.',
  'Berichte am ersten Montag der nächsten Schulphase abgeben – in der Mittagspause im Lehrkräftezimmer.',
  'Zum zweiten Halbjahr Praktikumsstelle und Bereich wechseln.',
]

/** Zeitgruppe aus der Klasse: 11A–F → A, 11G–L → B */
export function fpaGroup(klasse: string): 'A' | 'B' | null {
  const m = klasse.trim().toUpperCase().match(/^11\s*([A-L])/)
  if (!m) return null
  return m[1] <= 'F' ? 'A' : 'B'
}

/* ---------- Ferien & Feiertage (Bayern) ---------- */

export interface Holiday {
  name: string
  start: string
  end: string
  kind: 'ferien' | 'frei'
}

/** Ferienordnung Bayern (BayMBl. 2022 Nr. 747) + schulfreier Buß- und Bettag */
export const FERIEN: Holiday[] = [
  { name: 'Frühjahrsferien', start: '2026-02-16', end: '2026-02-20', kind: 'ferien' },
  { name: 'Osterferien', start: '2026-03-30', end: '2026-04-10', kind: 'ferien' },
  { name: 'Pfingstferien', start: '2026-05-26', end: '2026-06-05', kind: 'ferien' },
  { name: 'Sommerferien', start: '2026-08-03', end: '2026-09-14', kind: 'ferien' },
  { name: 'Herbstferien', start: '2026-11-02', end: '2026-11-06', kind: 'ferien' },
  { name: 'Buß- und Bettag', start: '2026-11-18', end: '2026-11-18', kind: 'frei' },
  { name: 'Weihnachtsferien', start: '2026-12-24', end: '2027-01-08', kind: 'ferien' },
  { name: 'Frühjahrsferien', start: '2027-02-08', end: '2027-02-12', kind: 'ferien' },
  { name: 'Osterferien', start: '2027-03-22', end: '2027-04-02', kind: 'ferien' },
  { name: 'Pfingstferien', start: '2027-05-18', end: '2027-05-28', kind: 'ferien' },
  { name: 'Sommerferien', start: '2027-08-02', end: '2027-09-13', kind: 'ferien' },
  { name: 'Herbstferien', start: '2027-11-02', end: '2027-11-05', kind: 'ferien' },
  { name: 'Buß- und Bettag', start: '2027-11-17', end: '2027-11-17', kind: 'frei' },
  { name: 'Weihnachtsferien', start: '2027-12-24', end: '2028-01-07', kind: 'ferien' },
  { name: 'Frühjahrsferien', start: '2028-02-28', end: '2028-03-03', kind: 'ferien' },
  { name: 'Osterferien', start: '2028-04-10', end: '2028-04-21', kind: 'ferien' },
  { name: 'Pfingstferien', start: '2028-06-06', end: '2028-06-16', kind: 'ferien' },
]

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Ostersonntag (gregorianisch, Meeus/Jones/Butcher) */
function easter(y: number): Date {
  const a = y % 19
  const b = Math.floor(y / 100)
  const c = y % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(y, month - 1, day)
}

const feiertagCache = new Map<number, Map<string, string>>()
/** Gesetzliche Feiertage in München (Bayern, inkl. Mariä Himmelfahrt) */
export function feiertage(y: number): Map<string, string> {
  let m = feiertagCache.get(y)
  if (m) return m
  const e = easter(y)
  const plus = (n: number) => iso(new Date(e.getFullYear(), e.getMonth(), e.getDate() + n))
  m = new Map<string, string>([
    [`${y}-01-01`, 'Neujahr'],
    [`${y}-01-06`, 'Heilige Drei Könige'],
    [plus(-2), 'Karfreitag'],
    [plus(1), 'Ostermontag'],
    [`${y}-05-01`, 'Tag der Arbeit'],
    [plus(39), 'Christi Himmelfahrt'],
    [plus(50), 'Pfingstmontag'],
    [plus(60), 'Fronleichnam'],
    [`${y}-08-15`, 'Mariä Himmelfahrt'],
    [`${y}-10-03`, 'Tag der Deutschen Einheit'],
    [`${y}-11-01`, 'Allerheiligen'],
    [`${y}-12-25`, '1. Weihnachtsfeiertag'],
    [`${y}-12-26`, '2. Weihnachtsfeiertag'],
  ])
  feiertagCache.set(y, m)
  return m
}

export function feiertagOn(date: string): string | undefined {
  return feiertage(Number(date.slice(0, 4))).get(date)
}

export function ferienOn(date: string): Holiday | undefined {
  return FERIEN.find((f) => f.start <= date && date <= f.end)
}

/** Schulfrei wegen Ferien/Feiertag? (Wochenenden nicht mitgezählt) */
export function freeReason(date: string): string | undefined {
  return ferienOn(date)?.name ?? feiertagOn(date)
}

const shiftDay = (date: string, n: number) => {
  const [y, m, d] = date.split('-').map(Number)
  return iso(new Date(y, m - 1, d + n))
}
const isWeekend = (date: string) => {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d).getDay() % 6 === 0
}

/** Sind gerade Ferien? Angrenzende Wochenenden zählen mit. `back` = erster Schultag danach */
export function currentFerien(today: string): (Holiday & { back: string; left: number }) | null {
  for (const f of FERIEN) {
    if (f.kind !== 'ferien') continue
    let from = f.start
    while (isWeekend(shiftDay(from, -1))) from = shiftDay(from, -1)
    let back = shiftDay(f.end, 1)
    while (isWeekend(back) || freeReason(back)) back = shiftDay(back, 1)
    if (today < from || today >= back) continue
    let left = 0
    for (let d = today; d < back; d = shiftDay(d, 1)) left++
    return { ...f, back, left }
  }
  return null
}

/** Laufende oder nächste Ferien (ohne einzelne freie Tage) */
export function nextFerien(today: string): Holiday | undefined {
  return FERIEN.find((f) => f.kind === 'ferien' && f.end >= today)
}

/** Unterrichtstage (Mo–Fr ohne Ferien/Feiertage) von heute bis vor `end` */
export function schoolDaysUntil(today: string, end: string): number {
  const [y, mo, d] = today.split('-').map(Number)
  const cur = new Date(y, mo - 1, d)
  let n = 0
  for (let i = 0; i < 400; i++) {
    const s = iso(cur)
    if (s >= end) break
    const wd = cur.getDay()
    if (wd !== 0 && wd !== 6 && !freeReason(s)) n++
    cur.setDate(cur.getDate() + 1)
  }
  return n
}
