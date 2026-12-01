import { useEffect, useRef, useState } from 'react'
import type { Toast } from '../lib/toast'
import { onToast } from '../lib/toast'
import { Icon } from './Icon'

export function Toaster() {
  const [t, setT] = useState<Toast | null>(null)
  const [out, setOut] = useState(false)
  const timer = useRef(0)
  useEffect(
    () =>
      onToast((next) => {
        window.clearTimeout(timer.current)
        setOut(false)
        setT(next)
        timer.current = window.setTimeout(() => setOut(true), next.undo ? 6000 : 3200)
      }),
    [],
  )
  useEffect(() => {
    if (!out) return
    const id = window.setTimeout(() => setT(null), 260)
    return () => window.clearTimeout(id)
  }, [out])
  if (!t) return null
  return (
    <div className={`toast ${out ? 'out' : ''}`} role="status" aria-live="polite" key={t.id}>
      <span className="toast-ico">
        <Icon name={t.icon ?? (t.undo ? 'trash' : 'check')} size={16} />
      </span>
      <span className="toast-text">
        <strong>{t.text}</strong>
        {t.sub && <span>{t.sub}</span>}
      </span>
      {t.undo && (
        <button
          type="button"
          className="toast-undo"
          onClick={() => {
            t.undo?.()
            window.clearTimeout(timer.current)
            setT({ id: t.id + 1000, text: 'Rückgängig gemacht', icon: 'check' })
            timer.current = window.setTimeout(() => setOut(true), 1800)
          }}
        >
          Rückgängig
        </button>
      )}
    </div>
  )
}
