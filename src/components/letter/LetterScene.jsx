import { MotionConfig, motion } from 'motion/react'
import { useState } from 'react'
import { birthdayConfig } from '../../config/birthdayConfig'
import { NightSky } from '../experience/NightSky'
import { Envelope } from './Envelope'
import { EndingScene } from '../experience/EndingScene'
import { useExperienceMotion } from '../../hooks/useExperienceMotion'

export function LetterScene({ open, onOpen, onComplete, ending = false, onRestart }) {
  const [started, setStarted] = useState(false)
  const reduced = useExperienceMotion()

  const openLetter = () => {
    if (open || started) return
    setStarted(true)
    onOpen()
  }

  return <section className={`cinematic-scene letter-scene${open || started ? ' is-open' : ''}`} aria-labelledby="letter-title">
    <NightSky quiet />
    <MotionConfig reducedMotion="never"><motion.div layout className="letter-focus" initial={open ? false : {opacity:0}} animate={{opacity:1}} transition={{duration:reduced?.25:.85,ease:'easeInOut'}}>
      <motion.div className="letter-leaf" animate={{rotateY:ending?-180:0}} transition={{duration:reduced?.15:.9,ease:[.45,0,.2,1]}}>
      <div className="letter-front" aria-hidden={ending} inert={ending}>
      <h2 id="letter-title">{open || started ? birthdayConfig.letterTitle : birthdayConfig.letterHint}</h2>
      <div className="envelope-interaction">
        <Envelope open={open || started} onComplete={onComplete} />
        {!open && !started && <button className="envelope-open-target" type="button" onClick={openLetter} aria-label="Mở phong thư" />}
      </div>
      </div>
      <div className="letter-back" aria-hidden={!ending} inert={!ending}>{ending && <EndingScene embedded onRestart={onRestart} />}</div>
      </motion.div>
    </motion.div></MotionConfig>
  </section>
}
