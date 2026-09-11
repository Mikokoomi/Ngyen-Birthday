import { RotateCcw } from 'lucide-react'
import { motion } from 'motion/react'
import { birthdayConfig } from '../../config/birthdayConfig'
import { NightSky } from './NightSky'

export function EndingScene({ onRestart }) {
  return <section className="cinematic-scene ending-scene"><NightSky quiet /><motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.8 }}><p>{birthdayConfig.finalText}</p><button className="secondary-action" type="button" onClick={onRestart}><RotateCcw /> Xem lại từ đầu</button></motion.div></section>
}
