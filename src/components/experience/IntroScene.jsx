import { useState } from 'react'
import { motion } from 'motion/react'
import { ChibiStar } from './ChibiStar'
import { NightSky } from './NightSky'
import { birthdayConfig } from '../../config/birthdayConfig'
import { useExperienceMotion } from '../../hooks/useExperienceMotion'

export function IntroScene({ onContinue }) {
  const [leaving,setLeaving] = useState(false)
  const reduced = useExperienceMotion()
  return <section className="cinematic-scene intro-scene" aria-labelledby="intro-title"><NightSky />
    <div className="intro-copy">
      <motion.h1 id="intro-title" initial={{opacity:reduced?1:0}} animate={{opacity:leaving?0:1}} transition={{type:'tween',duration:reduced?.2:leaving?.65:1.4,ease:'easeInOut'}}>{birthdayConfig.introText}</motion.h1>
      <motion.div className="intro-guide" animate={{scale:leaving?(reduced?.9:.12):1,y:leaving&&!reduced?-100:0}} transition={{duration:reduced?.2:.75,ease:[.45,0,.2,1]}} onAnimationComplete={() => {if(leaving) onContinue()}}>
        <button className="star-button intro-star" type="button" disabled={leaving} aria-label="Bắt đầu xem những ký ức" onClick={() => setLeaving(true)}><ChibiStar /></button>
      </motion.div>
      <motion.p animate={{opacity:leaving?0:.58}}>Chạm vào ngôi sao</motion.p>
    </div>
  </section>
}
