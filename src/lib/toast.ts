/* Kurze Rückmeldungen unten am Bildschirm, optional mit „Rückgängig“. */
export interface Toast {
  id: number
  text: string
  sub?: string
  undo?: () => void
  icon?: string
}
type Listener = (t: Toast) => void
const listeners = new Set<Listener>()
let n = 0

export function toast(text: string, opts: Omit<Toast, 'id' | 'text'> = {}) {
  const t: Toast = { id: ++n, text, ...opts }
  listeners.forEach((l) => l(t))
}

export function onToast(l: Listener) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
