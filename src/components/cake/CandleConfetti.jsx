import { confetti, range } from 'party-js'
import { useEffect, useRef } from 'react'

const colors = ['#ffd37a', '#ff7eae', '#c49aff', '#ff9f7f', '#82e2d1']

export function CandleConfetti({ placement, onComplete }) {
  const origin = useRef(null)
  const completion = useRef(onComplete)

  useEffect(() => {
    completion.current = onComplete
  }, [onComplete])

  useEffect(() => {
    const { left, top } = origin.current.getBoundingClientRect()
    const x = left + window.scrollX
    const y = top + window.scrollY
    const width = document.documentElement.clientWidth
    const speed = Math.min(2, Math.max(1, width / 650))
    const options = {
      count: 60,
      size: range(14, 28),
      lifetime: range(1.9, 2.6),
      startVelocity: range(700 * speed, 1450 * speed),
      drag: range(280, 460),
      spread: 54,
      colors,
      reducedMotion: 'play',
    }
    const effects = [
      confetti({ x, y }, { ...options, angle: 90 }),
      confetti({ x: x - width * .16, y }, { ...options, angle: 145 }),
      confetti({ x: x + width * .16, y }, { ...options, angle: 35 }),
    ]
    let active = true
    Promise.all(effects.map(effect => effect.finished)).then(() => {
      if (active) completion.current()
    })
    return () => {
      active = false
      effects.forEach(effect => effect.stop())
    }
  }, [])

  return <span ref={origin} className="candle-confetti-origin" style={{ top: placement.flame.y }} aria-hidden="true" />
}
