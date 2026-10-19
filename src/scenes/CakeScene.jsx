import { Mic, Wind } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Cake } from '../components/cake/Cake'
import { birthdayConfig } from '../config/birthdayConfig'
import { WishPaper } from '../components/letter/WishPaper'
import { useBlowDetection } from '../hooks/useBlowDetection'

export function CakeScene({ readyToBlow, onReady, onBlown }) {
  const [blown, setBlown] = useState(false)
  const [showFallback, setShowFallback] = useState(false)
  const [wishPhase, setWishPhase] = useState('idle')
  const wishTimer = useRef(0)

  const finish = useCallback(() => {
    if (blown) return
    setBlown(true)
    wishTimer.current = window.setTimeout(onBlown, 1600)
  }, [blown, onBlown])

  const microphone = useBlowDetection(finish)

  useEffect(() => {
    if (!readyToBlow) return undefined
    const timer = setTimeout(() => setShowFallback(true), 5500)
    return () => clearTimeout(timer)
  }, [readyToBlow])

  useEffect(() => () => window.clearTimeout(wishTimer.current), [])

  return <section className="cinematic-scene cake-scene" aria-labelledby="cake-title">
    <div className="cake-spotlight" aria-hidden="true" />
    <motion.div className="cake-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <p className="scene-kicker">Một điều ước</p>
      <h2 id="cake-title">{readyToBlow ? birthdayConfig.cakeBlowText : birthdayConfig.cakeWishText}</h2>
    </motion.div>

    <Cake blown={blown} />

    <AnimatePresence>
      {!readyToBlow && wishPhase === 'idle' && <motion.button key="wish-button" className="primary-action cake-ready wish-open-button" type="button" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} onClick={() => setWishPhase('writing')}>Your wishes <span aria-hidden="true">✧</span></motion.button>}
      {!readyToBlow && wishPhase === 'writing' && <WishPaper key="paper" onClose={() => { setWishPhase('idle'); requestAnimationFrame(() => document.querySelector('.wish-open-button')?.focus()) }} onSent={() => { setWishPhase('sent'); onReady() }} />}
    </AnimatePresence>

    {readyToBlow && <motion.div className="blow-controls" data-mic-status={microphone.status} data-media-error={microphone.errorCode} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      {microphone.status === 'idle' && <button className="primary-action" type="button" onClick={microphone.start}><Mic /> Thổi nến</button>}
      {microphone.status === 'requesting' && <p>Đang xin quyền microphone…</p>}
      {microphone.status === 'calibrating' && <p role="status">Đã kết nối mic, chờ một chút nhé…</p>}
      {microphone.status === 'listening' && <p className="listening"><i /> Đang lắng nghe hơi thổi…</p>}
      {['calibrating', 'listening'].includes(microphone.status) && <meter className="mic-level" min="0" max="1" value={microphone.level} aria-label="Mức âm thanh microphone" />}
      {microphone.error && !blown && <><p role="alert">{microphone.error}</p><button className="primary-action" type="button" onClick={microphone.start}><Mic /> Thử lại microphone</button></>}
      {(showFallback || microphone.error) && !blown && <button className="secondary-action tap-to-blow" type="button" onClick={() => { microphone.stop(); finish() }}><Wind /> Chạm để thổi nến</button>}
    </motion.div>}
  </section>
}
