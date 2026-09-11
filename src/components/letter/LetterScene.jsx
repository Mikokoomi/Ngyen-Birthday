import { Volume2 } from 'lucide-react'
import { motion } from 'motion/react'
import { birthdayConfig } from '../../config/birthdayConfig'
import { Cake } from '../cake/Cake'
import { Envelope } from './Envelope'

export function LetterScene({ open, onOpen, onListen }) {
  return <section className={`cinematic-scene letter-scene${open ? ' is-open' : ''}`} aria-labelledby="letter-title"><div className="letter-cake"><Cake blown /></div><motion.div className="letter-focus" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><p className="scene-kicker">Sau ánh nến</p><h2 id="letter-title">{birthdayConfig.letterHint}</h2><button className="envelope-button" type="button" onClick={open ? onListen : onOpen} aria-label={open ? 'Nghe lời nhắn' : 'Mở phong thư'}><Envelope open={open} /></button>{open && <motion.button className="primary-action listen-button" type="button" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .8 }} onClick={onListen}><Volume2 /> Nghe nhé</motion.button>}</motion.div></section>
}
