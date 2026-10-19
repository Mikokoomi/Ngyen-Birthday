import { ChibiStar } from './ChibiStar'
import { motion } from 'motion/react'
import { birthdayConfig } from '../../config/birthdayConfig'
import { NightSky } from './NightSky'

export function IntroScene({ onContinue }) {
  return <section className="cinematic-scene intro-scene" aria-labelledby="intro-title"><NightSky /><motion.div className="intro-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 1.4 }}><h1 id="intro-title">{birthdayConfig.introText}</h1><motion.button className="star-button intro-star" type="button" aria-label="Bắt đầu xem những ký ức" onClick={onContinue} initial={{ opacity: 0, scale: .55 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.4, duration: 1.2 }}><ChibiStar /></motion.button><motion.p initial={{ opacity: 0 }} animate={{ opacity: .58 }} transition={{ delay: 3.1 }}>Chạm vào ngôi sao</motion.p></motion.div></section>
}
