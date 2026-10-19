import { animate, MotionConfig, motion, useMotionValue, useTransform } from 'motion/react'
import { useExperienceMotion } from '../../hooks/useExperienceMotion'
import { useEffect, useRef, useState } from 'react'
import { Send, X } from 'lucide-react'

// One paper, one flight origin. The flight follows a continuous cubic curve;
// it stays opaque and is removed only once it has left the viewport.
export function WishPaper({ onSent, onClose }) {
  const [wish, setWish] = useState('')
  const [sending, setSending] = useState(false)
  const [departed, setDeparted] = useState(false)
  const formRef = useRef(null)
  const sentRef = useRef(onSent)
  const reduced = useExperienceMotion()
  const progress = useMotionValue(0)
  const [viewport] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }))
  const x = useTransform(progress, t => 3 * (1-t)**2 * t * -viewport.width * .24 + 3 * (1-t) * t*t * viewport.width * .44 + t**3 * viewport.width * .32)
  const y = useTransform(progress, t => -viewport.height * (.15 * 3 * (1-t)**2 * t + .5 * 3 * (1-t) * t*t + 1.2 * t**3))
  const rotate = useTransform(progress, [0, .3, .7, 1], [0, 6, -14, -28])
  const scale = useTransform(progress, [0, 1], [1, .58])

  useEffect(() => { sentRef.current = onSent }, [onSent])
  useEffect(() => {
    formRef.current?.querySelector('textarea')?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    if (!sending) return undefined
    const flight = animate(progress, 1, { delay: 1.15, duration: 3.4, ease: 'easeIn', onComplete: () => setDeparted(true) })
    return () => flight.stop()
  }, [sending, progress])

  const submit = event => {
    event.preventDefault()
    if (!wish.trim() || sending) return
    formRef.current?.querySelector('textarea')?.blur()
    setSending(true)
  }
  const handleKeys = event => {
    if (event.key === 'Escape' && !sending) onClose()
    if (event.key !== 'Tab') return
    const controls = [...formRef.current.querySelectorAll('button:not(:disabled),textarea:not(:disabled)')]
    if (!controls.length) { event.preventDefault(); return }
    const first = controls[0], last = controls.at(-1)
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  }

  return <MotionConfig reducedMotion="never"><div className={`wish-stage${sending ? ' is-flying' : ''}`} data-phase={departed ? 'returning' : sending ? 'flying' : 'writing'}>
    <motion.div className="wish-scrim" initial={{ opacity: 0 }} animate={{ opacity: departed ? 0 : 1 }} transition={{ duration: .6 }} onAnimationComplete={() => { if (departed) sentRef.current() }} />
    <motion.div className="wish-flight-origin" style={sending ? { x, y, rotate, scale } : {}}>
      <motion.form ref={formRef} className={`wish-stationery${sending ? ' is-folding' : ''}`} role="dialog" aria-modal="true" aria-labelledby="wish-label" onSubmit={submit} onKeyDown={handleKeys}
        initial={{ opacity: 0, y: reduced ? 0 : 100, rotate: reduced ? 0 : 8, scale: .9 }}
        animate={sending ? { opacity: 1, y: 0, rotate: 0, scale: .6 } : { opacity: 1, y: 0, rotate: -2, scale: 1 }}
        transition={{ duration: sending ? .95 : .85, ease: [.22,1,.36,1] }}>
        <motion.div className="wish-sheet-surface" initial={{ clipPath: 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)' }} animate={{ clipPath: sending ? ['polygon(0% 0%,100% 0%,100% 100%,0% 100%)','polygon(0% 28%,100% 0%,76% 100%,20% 74%)','polygon(0% 45%,100% 10%,58% 92%,42% 60%)'] : 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)' }} transition={{ duration: 1, ease: [.45,0,.2,1] }} />
        <motion.div className="wish-writing" animate={{ opacity: sending ? 0 : 1 }} transition={{ duration: .22 }}>
          <button className="wish-close" type="button" onClick={onClose} disabled={sending} aria-label="Đóng điều ước"><X size={18} /></button>
          <span className="stationery-mark" aria-hidden="true">✧</span>
          <p className="paper-eyebrow">A LITTLE WISH, A LITTLE MAGIC</p>
          <label id="wish-label" htmlFor="birthday-wish">Gửi một điều ước…</label>
          <textarea id="birthday-wish" value={wish} onChange={e => setWish(e.target.value)} placeholder="Mong rằng…" maxLength={220} disabled={sending} />
          <div className="wish-footer"><span>{wish.length} / 220</span><button className="wish-send" type="submit" disabled={!wish.trim() || sending}>Gửi lên trời <Send size={15} /></button></div>
        </motion.div>
        <motion.svg className="folded-wish" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: sending ? 1 : 0 }} transition={{ delay: .7, duration: .3 }}>
          <path d="M0 45 100 10 42 60Z" fill="#fff0dc" /><path d="M42 60 100 10 58 92Z" fill="#efbdc1" /><path d="M42 60 100 10 51 69Z" fill="#d995a5" />
          <path d="m52 44 3-3 3 1-1 3-5 4-1-4Z" fill="#c5748b" />
        </motion.svg>
      </motion.form>
    </motion.div>
    <span className="sr-only" role="status">{sending ? 'Điều ước đang bay lên bầu trời.' : ''}</span>
  </div></MotionConfig>
}
