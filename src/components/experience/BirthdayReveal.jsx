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

export function BirthdayReveal({ onComplete, embedded = false }) {
  useEffect(() => { const timer = setTimeout(onComplete, 3600); return () => clearTimeout(timer) }, [onComplete])
  return <motion.section className="cinematic-scene birthday-reveal" exit={{opacity:0,y:-16}} transition={{duration:.4}}>{!embedded && <NightSky quiet />}<motion.div className="birthday-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}><motion.div className="birthday-date" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>{birthdayConfig.birthdayDate}</motion.div><motion.span className="birthday-ornament" aria-hidden="true" initial={{ opacity: 0, scale: .5, rotate: -30 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.2 }}>✧</motion.span><motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .25, duration: 1.1 }}>{birthdayConfig.birthdayTitle}</motion.p><motion.h1 initial={{ opacity: 0, y: 24, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: .55, duration: 1.4, ease: [.22,1,.36,1] }}>{birthdayConfig.name}</motion.h1><motion.div className="birthday-underline" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 1.25, duration: 1 }} /></motion.div><div className="shooting-stars" aria-hidden="true">{shootingStars.map((star) => <i key={star.id} style={star.style} />)}</div></motion.section>
}
