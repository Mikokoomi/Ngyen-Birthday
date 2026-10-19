import { MotionConfig, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { NightSky } from '../components/experience/NightSky'
import { memories } from '../config/memories'
import { ChibiStar } from '../components/experience/ChibiStar'

export function MemoryScene({ index, collected, onCollected }) {
  const [opened, setOpened] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [photoReady, setPhotoReady] = useState(false)
  const [starArrived, setStarArrived] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const transitionTimer = useRef(0)
  const memory = memories[index]

  const finish = useCallback(() => {
    if (leaving) return
    setLeaving(true)
    window.clearTimeout(transitionTimer.current)
    transitionTimer.current = window.setTimeout(() => onCollected(memories.length), 520)
  }, [leaving, onCollected])

  useEffect(() => {
    if (opened) return undefined
    const timer = window.setTimeout(() => setOpened(true), 700)
    return () => window.clearTimeout(timer)
  }, [opened])

  useEffect(() => {
    if (!photoReady || !imageLoaded || leaving) return undefined
    const timer = window.setTimeout(finish, 1500)
    return () => window.clearTimeout(timer)
  }, [finish, leaving, photoReady, imageLoaded])

  useEffect(() => () => window.clearTimeout(transitionTimer.current), [])

  return <section className="cinematic-scene memory-scene" aria-label={`Ký ức ${index + 1} trên ${memories.length}`}>
    <NightSky />
    <div className="collected-sky" aria-hidden="true">
      {memories.slice(0, collected).map((item) => <i key={item.id} style={{ left: `${item.position.x * 100}%`, top: `${item.position.y * 100}%` }} />)}
    </div>

    <MotionConfig reducedMotion="never">
      <motion.div className="memory-story" animate={leaving ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }} transition={{ duration: .5, ease: [0.22, 1, 0.36, 1] }}>
        <motion.div
          className={`memory-star-stage${opened ? ' is-opened' : ''}`}
          initial={{ y: '28vh' }}
          animate={{ y: opened ? '0vh' : '28vh' }}
          transition={{ duration: 2.2, ease: [.42, 0, .22, 1] }}
          onAnimationComplete={() => { if (opened) setStarArrived(true) }}
        >
          <motion.p className="scene-kicker" animate={{ opacity: opened ? 1 : .72 }}>Ký ức {String(index + 1).padStart(2, '0')}</motion.p>
          <button className="star-button memory-star" type="button" onClick={() => setOpened(true)} aria-label={`Mở ký ức ${index + 1}`}>
            <ChibiStar />
          </button>
          <motion.p className="quiet-hint" style={{ height: 18 }} animate={{ opacity: opened ? 0 : 1 }}>Ký ức đang tự tìm đường trở lại.</motion.p>
        </motion.div>

        <motion.article
          className="memory-photo"
          initial={{ opacity: 0, y: 28, scale: .985 }}
          animate={starArrived && imageLoaded ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 28, scale: .985 }}
          transition={{ duration: .9, ease: [0.22, 1, 0.36, 1] }}
          onAnimationComplete={() => { if (starArrived && imageLoaded && !leaving) setPhotoReady(true) }}
          aria-hidden={!starArrived || !imageLoaded}
        >
          <img src={memory.image} alt="Kỷ niệm có thể thay bằng ảnh cá nhân" loading="eager" onLoad={() => setImageLoaded(true)} onError={() => setImageLoaded(true)} />
          <p>{memory.caption}</p>
          <button className="text-action" type="button" onClick={finish} tabIndex={starArrived && imageLoaded ? 0 : -1}>Xem ký ức tiếp theo <span aria-hidden="true">→</span></button>
        </motion.article>
      </motion.div>
    </MotionConfig>

    <div className="memory-progress" aria-label={`Đã xem ${collected} trong ${memories.length} ký ức`}>
      {memories.map((item, itemIndex) => <i key={item.id} className={itemIndex < collected ? 'is-complete' : itemIndex === index ? 'is-current' : ''} />)}
    </div>
  </section>
}
