/*
 * Zugangssperre.
 * Der Code steht NICHT im Klartext im Quelltext – nur ein PBKDF2-Hash davon.
 * Wichtig: Das ist ein Sichtschutz für eine statische Webseite, kein Server-Login.
 * Wer sich gut auskennt, kann eine reine Browser-Sperre umgehen.
 */

const SALT = 'parlix:zugang:v1:7f3a9c2e5b81'
const ITERATIONS = 150000
const HASH = 'ba5b6a33e6dd52038fc47ffff14e71c69963aa37b099108d2ea81508ec63a77f'
/** Entsperrt nur für diese Sitzung im Arbeitsspeicher – nach Neuladen ist wieder der Code nötig */
let unlocked = false

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function checkCode(code: string): Promise<boolean> {
  const normalized = code.trim().toLowerCase()
  if (!normalized) return false
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(normalized), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(SALT), iterations: ITERATIONS, hash: 'SHA-256' }, key, 256)
  return toHex(bits) === HASH
}

export function isUnlocked(): boolean {
  return unlocked
}

export function setUnlocked(on: boolean): void {
  unlocked = on
}

/** Alte, dauerhaft gespeicherte Freischaltung aus früheren Versionen entfernen */
try {
  localStorage.removeItem('parlix:zugang')
} catch {
  /* egal */
}

/* Einfache Bremse gegen Durchprobieren */
const TRIES_KEY = 'parlix:zugang:versuche'

export function failedTries(): { count: number; until: number } {
  try {
    return JSON.parse(sessionStorage.getItem(TRIES_KEY) ?? '') as { count: number; until: number }
  } catch {
    return { count: 0, until: 0 }
  }
}

export function registerFail(): { count: number; until: number } {
  const f = failedTries()
  const count = f.count + 1
  const until = count >= 5 ? Date.now() + Math.min(300, 15 * 2 ** (count - 5)) * 1000 : 0
  const next = { count, until }
  try {
    sessionStorage.setItem(TRIES_KEY, JSON.stringify(next))
  } catch {
    /* egal */
  }
  return next
}

export function resetTries(): void {
  try {
    sessionStorage.removeItem(TRIES_KEY)
  } catch {
    /* egal */
  }
}
