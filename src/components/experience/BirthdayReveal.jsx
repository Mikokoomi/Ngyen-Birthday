import { motion } from 'motion/react'
import { useEffect } from 'react'
import { birthdayConfig } from '../../config/birthdayConfig'
import { NightSky } from './NightSky'

export function BirthdayReveal({ onComplete }) {
  useEffect(() => { const timer = setTimeout(onComplete, 3600); return () => clearTimeout(timer) }, [onComplete])
  return <section className="cinematic-scene birthday-reveal"><NightSky quiet /><motion.div initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.3 }}><p>{birthdayConfig.birthdayTitle}</p><h1>{birthdayConfig.name}</h1></motion.div><div className="falling-light" aria-hidden="true">{Array.from({ length: 16 }, (_, index) => <i key={index} style={{ '--i': index }} />)}</div></section>
}
