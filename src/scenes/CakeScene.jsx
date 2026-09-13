import { Mic, Wind } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Cake } from '../components/cake/Cake'
import { birthdayConfig } from '../config/birthdayConfig'
import { useBlowDetection } from '../hooks/useBlowDetection'

export function CakeScene({ readyToBlow, onReady, onBlown }) {
  const [blown, setBlown] = useState(false)
  const [showFallback, setShowFallback] = useState(false)
  const [wishPhase, setWishPhase] = useState('idle')
  const [wish, setWish] = useState('')
  const wishTimer = useRef(0)

  const finish = useCallback(() => {
    if (blown) return
    setBlown(true)
    window.setTimeout(onBlown, 1050)
  }, [blown, onBlown])

  const microphone = useBlowDetection(finish)

  useEffect(() => {
    if (!readyToBlow) return undefined
    const timer = setTimeout(() => setShowFallback(true), 5500)
    return () => clearTimeout(timer)
  }, [readyToBlow])

  useEffect(() => () => window.clearTimeout(wishTimer.current), [])

  const sendWish = (event) => {
    event.preventDefault()
    if (!wish.trim() || wishPhase === 'sending') return
    setWishPhase('sending')
    wishTimer.current = window.setTimeout(() => {
      setWishPhase('sent')
      onReady()
    }, 3650)
  }

  const sending = wishPhase === 'sending'

  return <section className="cinematic-scene cake-scene" aria-labelledby="cake-title">
    <div className="cake-spotlight" aria-hidden="true" />
    <motion.div className="cake-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <p className="scene-kicker">Một điều ước</p>
      <h2 id="cake-title">{readyToBlow ? birthdayConfig.cakeBlowText : birthdayConfig.cakeWishText}</h2>
    </motion.div>

    <Cake blown={blown} />

    <MotionConfig reducedMotion="never">
      <AnimatePresence mode="wait">
        {!readyToBlow && wishPhase === 'idle' && <motion.button
          key="wish-button"
          className="primary-action cake-ready wish-open-button"
          type="button"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          onClick={() => setWishPhase('writing')}
        >Your wishes</motion.button>}

        {!readyToBlow && ['writing', 'sending'].includes(wishPhase) && <motion.form
          key="wish-paper"
          className={`wish-paper${sending ? ' is-sending' : ''}`}
          initial={{ opacity: 0, y: 72, scale: .78, rotateX: -68, rotateZ: -4, transformPerspective: 900 }}
          animate={sending ? {
            opacity: [1, 1, 1, 0],
            scaleX: [1, .96, .72, .68],
            scaleY: [1, .62, .1, .08],
            y: [0, -5, -18, -22],
            rotateX: [0, 48, 86, 88],
            rotateZ: [-1.5, -1, 2, 3],
          } : { opacity: 1, y: 0, scale: 1, rotateX: 0, rotateZ: -1.5, transformPerspective: 900 }}
          exit={{ opacity: 0 }}
          transition={sending
            ? { duration: .78, times: [0, .34, .8, 1], ease: [0.22, 1, 0.36, 1] }
            : { duration: .72, ease: [0.22, 1, 0.36, 1] }}
          onSubmit={sendWish}
        >
          <label htmlFor="birthday-wish">Điều ước của bạn</label>
          <textarea id="birthday-wish" value={wish} onChange={(event) => setWish(event.target.value)} placeholder="Viết một điều thật lòng…" maxLength={220} autoFocus disabled={sending} />
          <button className="wish-send" type="submit" disabled={!wish.trim() || sending}>{sending ? 'Đang gửi lên trời…' : 'Gửi lên trời'}</button>
        </motion.form>}
      </AnimatePresence>

      <AnimatePresence>
        {sending && <motion.div
          className="wish-paper-plane"
          initial={{ opacity: 0, scale: .78, x: 0, y: -24, rotateZ: -4 }}
          animate={{
            opacity: 1,
            scale: .58,
            x: '24vw',
            y: '-32vh',
            rotateZ: -18,
          }}
          exit={{ opacity: 1 }}
          transition={{
            opacity: { delay: .62, duration: .12 },
            x: { delay: .68, duration: 2.38, ease: [0.16, 1, 0.3, 1] },
            y: { delay: .68, duration: 2.38, ease: [0.16, 1, 0.3, 1] },
            scale: { delay: .68, duration: 2.38, ease: [0.16, 1, 0.3, 1] },
            rotateZ: { delay: .68, duration: 2.38, ease: [0.16, 1, 0.3, 1] },
          }}
          aria-hidden="true"
        />}
        {sending && <motion.div
          className="wish-flight-sparkles"
          initial={{ opacity: 0, scale: .4 }}
          animate={{ opacity: [0, 1, .75, 0], scale: [0, 1, 1.25, 1.6], y: [0, -14, -42, -86] }}
          exit={{ opacity: 0 }}
          transition={{ delay: .68, duration: 1.25, ease: 'easeOut' }}
          aria-hidden="true"
        >
          {Array.from({ length: 9 }, (_, index) => <motion.i
            key={index}
            animate={{ x: (index - 4) * 13, y: -18 - Math.abs(index - 4) * 7, scale: [0, 1, 0] }}
            transition={{ delay: .72 + index * .035, duration: .85, ease: 'easeOut' }}
          />)}
        </motion.div>}
      </AnimatePresence>
    </MotionConfig>

    {readyToBlow && <motion.div className="blow-controls" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      {microphone.status === 'idle' && <button className="primary-action" type="button" onClick={microphone.start}><Mic /> Thổi nến</button>}
      {microphone.status === 'requesting' && <p>Đang xin quyền microphone…</p>}
      {microphone.status === 'listening' && <p className="listening"><i /> Đang lắng nghe hơi thổi…</p>}
      {['denied', 'unsupported'].includes(microphone.status) && <p>Microphone không khả dụng — bạn vẫn có thể tiếp tục.</p>}
      {(showFallback || ['denied', 'unsupported'].includes(microphone.status)) && !blown && <button className="secondary-action tap-to-blow" type="button" onClick={finish}><Wind /> Chạm để thổi nến</button>}
    </motion.div>}
  </section>
}
