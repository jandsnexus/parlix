import { useEffect, useRef, useState } from 'react'
import type React from 'react'
import { Icon } from './Icon'
import { avgText, calcPeriod, schoolLine, useNoten } from '../lib/noten'
import { startMorph } from './Morph'
import { isUnlocked } from '../lib/lock'
import { href, nhref } from '../lib/router'

interface Anchor {
  x: number
  y: number
  /** halbe Kantenlänge des Elements */
  r: number
  /** sichtbarer Kugelradius */
  vr: number
}

/** Öffnet das Bereichs-Menü an der angetippten Kugel */
export function openModes(el: Element | null) {
  const b = el?.getBoundingClientRect()
  const frac = el?.classList.contains('brand-orb') ? 0.44 : 0.34
  const size = b ? Math.min(b.width, b.height) : 36
  const detail: Anchor = b ? { x: b.left + b.width / 2, y: b.top + b.height / 2, r: size / 2, vr: size * frac } : { x: 40, y: 40, r: 18, vr: 16 }
  window.dispatchEvent(new CustomEvent<Anchor>('parlix:modes', { detail }))
}

const W = 320

export function ModeMenu({ area }: { area: 'lang' | 'noten' }) {
  const [anchor, setAnchor] = useState<Anchor | null>(null)
  const [closing, setClosing] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const st = useNoten()
  const pc = calcPeriod(st)

  useEffect(() => {
    const on = (e: Event) => {
      setClosing(false)
      setAnchor((e as CustomEvent<Anchor>).detail)
    }
    window.addEventListener('parlix:modes', on)
    return () => window.removeEventListener('parlix:modes', on)
  }, [])

  useEffect(() => {
    if (!anchor) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', key)
    window.setTimeout(() => panel.current?.querySelector<HTMLElement>('.mode-tile.is-current, .mode-tile')?.focus(), 60)
    return () => window.removeEventListener('keydown', key)
  }, [anchor])

  useEffect(() => {
    const onHash = () => setAnchor(null)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  function close() {
    setClosing(true)
    window.setTimeout(() => {
      setAnchor(null)
      setClosing(false)
    }, 180)
  }

  if (!anchor) return null

  const go = (e: React.MouseEvent, to: 'lang' | 'noten', target: string) => {
    if (to === area) return
    e.preventDefault()
    const a = anchor
    setAnchor(null)
    // Sprachen sind gesperrt: erst Code eingeben (die Sperre erscheint automatisch)
    if (to === 'lang' && !isUnlocked()) {
      window.location.hash = target
      return
    }
    startMorph({ x: a.x, y: a.y, r: a.vr, to, href: target })
  }

  const vw = window.innerWidth
  const vh = window.innerHeight
  const w = Math.min(W, vw - 24)
  // unter der Kugel, sonst darüber; immer im Bild
  let left = anchor.x - w / 2
  left = Math.max(12, Math.min(vw - w - 12, left))
  const below = anchor.y + anchor.r + 12
  const top = below + 300 < vh ? below : Math.max(12, anchor.y - anchor.r - 12 - 300)
  const origin = `${anchor.x - left}px ${anchor.y - top}px`

  return (
    <div className={`mode-layer ${closing ? 'closing' : ''}`} onClick={close}>
      <span className="mode-pulse" style={{ left: anchor.x, top: anchor.y, width: anchor.r * 2, height: anchor.r * 2 }} aria-hidden="true" />
      <div
        ref={panel}
        className="mode-panel"
        role="dialog"
        aria-label="Bereich wählen"
        style={{ left, top, width: w, transformOrigin: origin }}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="mode-eyebrow">Parlix · Bereich</p>
        <a className={`mode-tile mode-lang ${area === 'lang' ? 'is-current' : ''}`} href={href({})} onClick={(e) => go(e, 'lang', href({}))}>
          <span className="mode-ico">
            <Icon name={isUnlocked() ? 'globe' : 'lock'} size={22} />
          </span>
          <span className="mode-text">
            <strong>{isUnlocked() ? 'Sprachen' : 'Unbekannt'}</strong>
            <span className="mode-sub">
              {isUnlocked() ? (
                <>
                  <i className="d-fusha" /> Fuṣḥā <i className="d-fr" /> Französisch <i className="d-darija" /> Darija
                </>
              ) : (
                'Gesperrt'
              )}
            </span>
          </span>
          {area === 'lang' ? <span className="mode-here">aktiv</span> : <Icon name="next" size={18} />}
        </a>
        <a className={`mode-tile mode-noten ${area === 'noten' ? 'is-current' : ''}`} href={nhref()} onClick={(e) => go(e, 'noten', nhref())}>
          <span className="mode-ico">
            <Icon name="grade" size={22} />
          </span>
          <span className="mode-text">
            <strong>Schule</strong>
            <span className="mode-sub">
              {[schoolLine(st.school), pc.overall != null ? `Ø ${avgText(pc.overall, pc.period.system)}` : ''].filter(Boolean).join(' · ') || 'Noten · Kalender · Praktikum'}
            </span>
          </span>
          {area === 'noten' ? <span className="mode-here">aktiv</span> : <Icon name="next" size={18} />}
        </a>
        <div className="mode-foot">
          {isUnlocked() ? (
            <button
              type="button"
              className="mode-lock"
              onClick={() => {
                setAnchor(null)
                window.dispatchEvent(new Event('parlix:lock'))
              }}
            >
              <Icon name="lock" size={15} /> Sprachen sperren
            </button>
          ) : (
            <span />
          )}
          <button type="button" className="mode-close" onClick={close}>
            Schließen
          </button>
        </div>
      </div>
    </div>
  )
}
