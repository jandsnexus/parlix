import { useEffect, useRef, useState } from 'react'
import { Sphere } from './Sphere'

/* Auftakt im Schulbereich (beim Öffnen und nach der Rückkehr in die App):
 * dunkler Hintergrund, die Kugel schwebt in der Mitte, öffnet sich mit
 * Lichtringen – ohne Farbwechsel – und gleitet an ihren Platz oben. Dann
 * erscheint der Inhalt. */

const T_FLOAT = 1050
const T_OPEN = 650
const T_FLY = 900
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)'
const EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)'

type Stage = 'float' | 'open' | 'fly' | 'done'

export function SchoolIntro({ runKey, onDone }: { runKey: number; onDone: () => void }) {
  const fly = useRef<HTMLDivElement>(null)
  const grow = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<Stage>('float')
  const cb = useRef(onDone)
  useEffect(() => {
    cb.current = onDone
  }, [onDone])

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('intro-hold', 'intro-active')
    const timers: number[] = []
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
    at(T_FLOAT, () => {
      setStage('open')
      const g = grow.current
      if (g) {
        g.style.transition = `transform ${T_OPEN}ms ${EXPO}`
        g.style.transform = 'scale(1.16)'
      }
    })
    at(T_FLOAT + T_OPEN, () => {
      setStage('fly')
      const f = fly.current
      const g = grow.current
      if (!f || !g) return
      const hero = document.querySelector('.nf-hero-orb') as HTMLElement | null
      const hr = hero?.getBoundingClientRect()
      const useHero = hr && hr.width > 0 && hr.bottom > 0 && hr.top < window.innerHeight
      const target = useHero ? hero! : (document.querySelector('.brand .brand-orb') as HTMLElement | null)
      const box = f.getBoundingClientRect()
      const tb = target?.getBoundingClientRect()
      // Inhalt blendet ein, während die Kugel gleitet
      window.setTimeout(() => root.classList.remove('intro-hold'), T_FLY * 0.35)
      if (!tb || !tb.width) {
        f.style.transition = `opacity ${T_FLY}ms ease`
        f.style.opacity = '0'
        return
      }
      // sichtbare Kugel: Held-Kugel 0.34 × Breite, Logo 0.44 × Breite (Platz außen herum gleich)
      const vis = useHero ? 0.34 : 0.44
      const sc = (tb.width * vis) / (box.width * 0.34 * 1.16)
      const dx = tb.left + tb.width / 2 - (box.left + box.width / 2)
      const dy = tb.top + tb.height / 2 - (box.top + box.height / 2)
      f.style.transition = `transform ${T_FLY}ms ${EASE}`
      f.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sc})`
    })
    at(T_FLOAT + T_OPEN + T_FLY, () => {
      root.classList.remove('intro-active')
      setStage('done')
      window.setTimeout(() => cb.current(), 260)
    })
    return () => {
      timers.forEach(clearTimeout)
      root.classList.remove('intro-hold', 'intro-active')
    }
  }, [runKey])

  return (
    <div className={`s-intro si-${stage}`} aria-hidden="true">
      <div className="s-intro-bg" />
      {stage !== 'float' && stage !== 'done' && (
        <>
          <span className="s-intro-ring r1" />
          <span className="s-intro-ring r2" />
          <span className="s-intro-glow" />
        </>
      )}
      <div ref={fly} className="s-intro-fly">
        <div ref={grow} className="s-intro-grow">
          <div className="s-intro-float">
            <Sphere detail="grades" energy={stage === 'open' ? 1.6 : 1.1} label="" />
          </div>
        </div>
      </div>
    </div>
  )
}
