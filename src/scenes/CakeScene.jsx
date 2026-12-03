import { Mic, Wind } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Cake } from '../components/cake/Cake'
import { CandleConfetti } from '../components/cake/CandleConfetti'
import { birthdayConfig } from '../config/birthdayConfig'
import { WishPaper } from '../components/letter/WishPaper'
import { LetterScene } from '../components/letter/LetterScene'
import { useBlowDetection } from '../hooks/useBlowDetection'
import { useExperienceMotion } from '../hooks/useExperienceMotion'
import { useStageSize } from '../hooks/useStageSize'
import { cakePlacement } from '../lib/storyGeometry'
import { sendKeepsake } from '../lib/sendKeepsake'

export function CakeScene({ capturedImage, readyToBlow, onReady, onBlown, reveal = false, letterState, onOpenLetter, onComplete, onRestart }) {
  const [blown,setBlown] = useState(!!letterState)
  const [revealed,setRevealed] = useState(!reveal)
  const [showFallback,setShowFallback] = useState(false)
  const [wishPhase,setWishPhase] = useState('idle')
  const extinguished = useRef(!!letterState)
  const [stage,size] = useStageSize()
  const placement = cakePlacement(size.width,size.height)
  const reduced = useExperienceMotion()
  const letterOpen = letterState && letterState !== 'LETTER_READY'
  const finish = useCallback(() => {
    if(extinguished.current) return
    extinguished.current=true; setBlown(true)
  },[])
  const microphone=useBlowDetection(finish)
  useEffect(() => {
    if(!readyToBlow) return
    const fallback=setTimeout(() => setShowFallback(true),5500)
    return () => clearTimeout(fallback)
  },[readyToBlow])

  return <section ref={stage} className="cinematic-scene cake-scene story-cake-stage" style={{'--cake-top':`${placement.top}px`,'--cake-size':`${placement.size}px`}} aria-label="Điều ước và lời nhắn sinh nhật">
    <div className="cake-spotlight" aria-hidden="true" />
    {!letterState && <motion.div className="cake-copy" initial={{opacity:0}} animate={{opacity:revealed&&!blown?1:0}}><p className="scene-kicker">Một điều ước</p><h2 id="cake-title">{readyToBlow?birthdayConfig.cakeBlowText:birthdayConfig.cakeWishText}</h2></motion.div>}
    <motion.div className="story-cake-object" style={{width:placement.size,top:placement.top,marginLeft:-placement.size/2}} animate={{x:0,y:0,scale:1,opacity:letterOpen?.12:1}} transition={{duration:reduced?.2:1,ease:[.22,1,.36,1]}}><Cake blown={blown} reveal={reveal} onRevealed={() => setRevealed(true)} /></motion.div>
    <AnimatePresence>
      {!letterState && revealed && !readyToBlow && wishPhase==='idle' && <motion.div key="wish-button" className="cake-action-anchor" initial={{y:12}} animate={{y:0}} exit={{opacity:0}}><button className="primary-action cake-ready wish-open-button" type="button" onClick={() => setWishPhase('writing')}>Your wishes <span aria-hidden="true">✧</span></button></motion.div>}
      {!letterState && !readyToBlow && wishPhase==='writing' && <WishPaper key="paper" onSubmitWish={wish => sendKeepsake(wish,capturedImage)} onClose={() => {setWishPhase('idle');requestAnimationFrame(() => document.querySelector('.wish-open-button')?.focus())}} onSent={() => {setWishPhase('sent');onReady()}} />}
    </AnimatePresence>
    {!letterState && readyToBlow && !blown && <div className="blow-controls" data-mic-status={microphone.status} data-media-error={microphone.errorCode}>
      {microphone.status==='idle' && <button className="primary-action" type="button" onClick={microphone.start}><Mic /> Thổi nến</button>}
      {microphone.status==='requesting' && <p role="status">Đang xin quyền microphone…</p>}
      {microphone.status==='calibrating' && <p role="status">Đã kết nối mic, chờ một chút nhé…</p>}
      {microphone.status==='listening' && <p className="listening"><i /> Đang lắng nghe hơi thổi…</p>}
      {['calibrating','listening'].includes(microphone.status) && <meter className="mic-level" min="0" max="1" value={microphone.level} aria-label="Mức âm thanh microphone" />}
      {microphone.error && <><p role="alert">{microphone.error}</p><button className="primary-action" type="button" onClick={microphone.start}><Mic /> Thử lại microphone</button></>}
      {(showFallback||microphone.error) && <button className="secondary-action tap-to-blow" type="button" onClick={() => {microphone.stop();finish()}}><Wind /> Chạm để thổi nến</button>}
    </div>}
    {readyToBlow && blown && !letterState && <CandleConfetti placement={placement} onComplete={onBlown} />}
    {letterState && <LetterScene open={letterOpen} ending={letterState==='ENDING'} onOpen={onOpenLetter} onComplete={onComplete} onRestart={onRestart} />}
  </section>
}
