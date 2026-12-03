import { motion } from 'motion/react'
import { useEffect } from 'react'
import { birthdayConfig } from '../../config/birthdayConfig'
import { NightSky } from './NightSky'

import { ShootingStars } from './ShootingStars'

export function BirthdayReveal({ onComplete, embedded = false }) {
  useEffect(() => { const timer = setTimeout(onComplete, 3600); return () => clearTimeout(timer) }, [onComplete])
  return <motion.section className="cinematic-scene birthday-reveal" exit={{opacity:0,y:-16}} transition={{duration:.4}}>{!embedded && <NightSky quiet />}<motion.div className="birthday-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}><motion.div className="birthday-date" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>{birthdayConfig.birthdayDate}</motion.div><motion.span className="birthday-ornament" aria-hidden="true" initial={{ opacity: 0, scale: .5, rotate: -30 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.2 }}>✧</motion.span><motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .25, duration: 1.1 }}>{birthdayConfig.birthdayTitle}</motion.p><motion.h1 initial={{ opacity: 0, y: 24, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: .55, duration: 1.4, ease: [.22,1,.36,1] }}>{birthdayConfig.name}</motion.h1><motion.div className="birthday-underline" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 1.25, duration: 1 }} /></motion.div>{!embedded && <ShootingStars />}</motion.section>
}
