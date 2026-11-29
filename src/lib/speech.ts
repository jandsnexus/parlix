/* Sprachausgabe (Text-to-Speech) und Spracherkennung über die Web Speech API */

let voicesCache: SpeechSynthesisVoice[] = []

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return []
  const v = window.speechSynthesis.getVoices()
  if (v.length) voicesCache = v
  return voicesCache
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices()
  window.speechSynthesis.onvoiceschanged = () => loadVoices()
}

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

function findVoice(lang: string): SpeechSynthesisVoice | undefined {
  const voices = loadVoices()
  const lower = lang.toLowerCase()
  const prefix = lower.split('-')[0]
  return (
    voices.find((v) => v.lang.toLowerCase() === lower) ??
    voices.find((v) => v.lang.toLowerCase().replace('_', '-') === lower) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix))
  )
}

export function hasVoiceFor(lang: string): boolean {
  return !!findVoice(lang)
}

/** Name der Stimme, die für eine Sprache benutzt wird (oder null, wenn keine installiert ist). */
export function voiceName(lang: string): string | null {
  return findVoice(lang)?.name ?? null
}

export function speak(text: string, lang: string, rate = 0.9): void {
  if (!canSpeak()) return
  const clean = text.replace(/[–]/g, ',')
  const u = new SpeechSynthesisUtterance(clean)
  u.lang = lang
  u.rate = rate
  const v = findVoice(lang)
  if (v) u.voice = v
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(u)
}

/* ---------- Spracherkennung ---------- */

interface RecognitionLike {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  start(): void
  stop(): void
  abort(): void
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}

function getRecognitionCtor(): (new () => RecognitionLike) | undefined {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as Record<string, unknown>
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition) as (new () => RecognitionLike) | undefined
}

export function canRecognize(): boolean {
  return !!getRecognitionCtor()
}

let active: RecognitionLike | null = null

export function stopListening(): void {
  active?.abort()
  active = null
}

/** Hört einmal zu und liefert die erkannten Varianten (beste zuerst). */
export function listen(lang: string, timeoutMs = 8000): Promise<string[]> {
  const Ctor = getRecognitionCtor()
  if (!Ctor) return Promise.reject(new Error('unsupported'))
  stopListening()
  return new Promise((resolve, reject) => {
    const rec = new Ctor()
    active = rec
    rec.lang = lang
    rec.interimResults = false
    rec.maxAlternatives = 5
    rec.continuous = false
    let done = false
    const timer = window.setTimeout(() => {
      if (!done) rec.stop()
    }, timeoutMs)
    rec.onresult = (e) => {
      done = true
      window.clearTimeout(timer)
      const alts: string[] = []
      const first = e.results[0]
      for (let i = 0; i < first.length; i++) alts.push(first[i].transcript)
      resolve(alts)
    }
    rec.onerror = (e) => {
      done = true
      window.clearTimeout(timer)
      reject(new Error(e.error))
    }
    rec.onend = () => {
      window.clearTimeout(timer)
      if (!done) resolve([])
      if (active === rec) active = null
    }
    rec.start()
  })
}

/* ---------- Vergleich ---------- */

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[ʿʾ'’`]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    prev = cur
  }
  return prev[b.length]
}

export function similarity(a: string, b: string): number {
  const x = normalize(a)
  const y = normalize(b)
  if (!x.length && !y.length) return 1
  const d = levenshtein(x, y)
  return Math.max(0, 1 - d / Math.max(x.length, y.length))
}

/** Bester Treffer über alle erkannten Varianten und alle Zielformen (Schrift + Umschrift). */
export function bestScore(heard: string[], targets: string[]): { score: number; heard: string } {
  let best = { score: 0, heard: heard[0] ?? '' }
  for (const h of heard) {
    for (const t of targets) {
      const s = similarity(h, t)
      if (s > best.score) best = { score: s, heard: h }
    }
  }
  return best
}

export function scoreLabel(score: number): { label: string; tone: 'great' | 'ok' | 'retry' } {
  if (score >= 0.85) return { label: 'Ausgezeichnet – klingt richtig gut!', tone: 'great' }
  if (score >= 0.6) return { label: 'Fast! Hör noch einmal genau hin.', tone: 'ok' }
  return { label: 'Noch nicht ganz – versuch es langsamer.', tone: 'retry' }
}
