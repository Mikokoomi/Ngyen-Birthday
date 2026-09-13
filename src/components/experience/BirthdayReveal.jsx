import { motion } from 'motion/react'
import { useEffect } from 'react'
import { birthdayConfig } from '../../config/birthdayConfig'
import { NightSky } from './NightSky'

const shootingStars = Array.from({ length: 9 }, (_, index) => {
  const duration = 3.1 + Math.random() * 1.5
  const peakOpacity = .48 + Math.random() * .32
  return {
    id: index,
    style: {
      '--top': `${-6 + Math.random() * 62}%`,
      '--right': `${-8 - Math.random() * 18}%`,
      '--length': `${58 + Math.random() * 68}px`,
      '--angle': `${-19 - Math.random() * 19}deg`,
      '--travel-x': `${-104 - Math.random() * 24}vw`,
      '--travel-y': `${54 + Math.random() * 34}vh`,
      '--duration': `${duration}s`,
      '--reduced-duration': `${duration * 1.24}s`,
      '--delay': `${-Math.random() * duration}s`,
      '--peak-opacity': peakOpacity,
      '--reduced-opacity': peakOpacity * .78,
    },
  }
})

export function BirthdayReveal({ onComplete }) {
  useEffect(() => { const timer = setTimeout(onComplete, 3600); return () => clearTimeout(timer) }, [onComplete])
  return <section className="cinematic-scene birthday-reveal"><NightSky quiet /><motion.div className="birthday-copy" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.3 }}><p>{birthdayConfig.birthdayTitle}</p><h1>{birthdayConfig.name}</h1></motion.div><div className="shooting-stars" aria-hidden="true">{shootingStars.map((star) => <i key={star.id} style={star.style} />)}</div></section>
}
