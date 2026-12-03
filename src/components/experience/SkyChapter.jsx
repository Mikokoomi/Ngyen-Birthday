import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { CameraCapture } from '../camera/CameraCapture'
import { ConstellationScene } from '../constellation/ConstellationScene'
import { BirthdayReveal } from './BirthdayReveal'
import { useExperienceMotion } from '../../hooks/useExperienceMotion'
import { useStageSize } from '../../hooks/useStageSize'
import { constellationPointById } from '../../config/constellation'
import { skyPlacement } from '../../lib/storyGeometry'

// This single map stays mounted through camera, completion and the birthday.
export function SkyChapter({ experience, send }) {
  const state=experience.state
  const [stage,size]=useStageSize()
  const [arrival,setArrival]=useState(null)
  const [arrived,setArrived]=useState(false)
  const reduced=useExperienceMotion()
  const birthday=state==='BIRTHDAY_REVEAL'
  const gathering=state==='LIGHT_GATHER'
  const complete=state==='CONSTELLATION_COMPLETE'
  const point=skyPlacement(size.width,size.height,constellationPointById.C)
  useEffect(() => {
    if (!gathering) return
    const timer = setTimeout(() => send('SHOW_CAKE'), reduced ? 150 : 500)
    return () => clearTimeout(timer)
  }, [gathering, reduced, send])
  const mode=(complete&&(arrived||!arrival))?'complete':complete?'arriving':state==='CONSTELLATION_REVEAL'?'reveal':'missing'
  return <div ref={stage} className="sky-chapter">
    {!birthday && !gathering && <motion.div className="sky-map-host" animate={{opacity:state==='CAMERA_CAPTURE'?.28:1}} transition={{duration:reduced?.2:.9}}>
      <ConstellationScene mode={mode} stagedReveal starsAlreadyVisible capturedImage={experience.capturedImage} onReady={() => send('SHOW_MISSING_STAR')} onMissingStar={() => {if(['CONSTELLATION_REVEAL','EMPTY_STAR'].includes(state)) send('OPEN_CAMERA')}} onComplete={() => {if(complete) send('SHOW_BIRTHDAY')}} />
    </motion.div>}
    {state==='CAMERA_CAPTURE' && <motion.div className="sky-camera-overlay" initial={reduced?{opacity:0}:{clipPath:`circle(0px at ${point.x}px ${point.y}px)`}} animate={reduced?{opacity:1}:{clipPath:`circle(150% at ${point.x}px ${point.y}px)`}} transition={{duration:reduced?.2:.75,ease:[.22,1,.36,1]}}><CameraCapture onComplete={(image,origin) => {setArrival(origin?{image,...origin}:null);setArrived(false);send('COMPLETE_STAR',{image})}} /></motion.div>}
    {complete && arrival && !arrived && <motion.div className="sky-photo-arrival" style={{width:arrival.width,height:arrival.height}} initial={{x:arrival.x,y:arrival.y,scaleX:1,scaleY:1,borderRadius:18}} animate={{x:point.x-arrival.width/2,y:point.y-arrival.height/2,scaleX:28/arrival.width,scaleY:28/arrival.height,borderRadius:'50%'}} transition={{duration:reduced?.2:1.4,ease:[.45,0,.2,1]}} onAnimationComplete={() => setArrived(true)}><img src={arrival.image} alt="Khoảnh khắc hôm nay trở thành ngôi sao" /></motion.div>}
    <AnimatePresence>{birthday && <BirthdayReveal key="birthday" embedded onComplete={() => send('GATHER_LIGHT')} />}</AnimatePresence>
  </div>
}
