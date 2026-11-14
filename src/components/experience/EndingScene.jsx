import { RotateCcw } from 'lucide-react'
import { motion } from 'motion/react'
import { birthdayConfig } from '../../config/birthdayConfig'
import { NightSky } from './NightSky'

export function EndingScene({ onRestart, embedded = false }) {
  return <section className="cinematic-scene ending-scene">{!embedded && <NightSky quiet />}<motion.div initial={embedded?false:{opacity:0}} animate={{opacity:1}} transition={{duration:.8}}><p>{birthdayConfig.finalText}</p><button className="secondary-action" type="button" onClick={onRestart}><RotateCcw /> Xem lại từ đầu</button></motion.div></section>
}
