import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useExperienceMotion } from '../../hooks/useExperienceMotion'
import { useEffect, useRef, useState } from 'react'
import { Send, X } from 'lucide-react'

// One paper, one flight origin. The flight follows a continuous cubic curve;
// it stays opaque and is removed only once it has left the viewport.
export function WishPaper({ onSent, onClose, onSubmitWish }) {
  const [wish, setWish] = useState('')
  const [sending, setSending] = useState(false)
  const [departed, setDeparted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const requestPending = useRef(false)
  const mounted = useRef(true)
  const formRef = useRef(null)
  const noseAngleRef = useRef(-45)
  const sentRef = useRef(onSent)
  const reduced = useExperienceMotion()
  const progress = useMotionValue(0)
  const [viewport] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }))
  // Launch forward, then bank upward. Keep the nose aligned with the
  // curve's tangent instead of translating a fixed, upright sheet.
  const x = useTransform(progress, t => viewport.width * (3 * (1-t)**2 * t * .26 + 3 * (1-t) * t*t * .55 + t**3 * .95))
  const y = useTransform(progress, t => viewport.height * (3 * (1-t)**2 * t * .08 - 3 * (1-t) * t*t * .18 - t**3))
  const rotate = useTransform(progress, t => {
    const dx = viewport.width * (3 * (1-t)**2 * .26 + 6 * (1-t)*t * .29 + 3*t*t * .4)
    const dy = viewport.height * (3 * (1-t)**2 * .08 - 6 * (1-t)*t * .26 - 3*t*t * .82)
    return (Math.atan2(dy, dx) * 180 / Math.PI - noseAngleRef.current) * Math.min(1, t / .12)
  })
  const scale = useTransform(progress, [0, .2, 1], [1, .9, .3])

  useEffect(() => { sentRef.current = onSent }, [onSent])
  useEffect(() => {
    mounted.current = true
    formRef.current?.querySelector('textarea')?.focus({ preventScroll: true })
    return () => { mounted.current = false }
  }, [])
  useEffect(() => {
    if (!sending) return undefined
    const flight = animate(progress, 1, { delay: 1.15, duration: 2.6, ease: [.42, 0, .8, .6], onComplete: () => setDeparted(true) })
    return () => flight.stop()
  }, [sending, progress, reduced])

  const submit = async event => {
    event.preventDefault()
    if (!wish.trim() || sending || requestPending.current) return
    requestPending.current = true
    setSubmitting(true)
    setError('')
    try {
      if (!onSubmitWish) throw new Error('Chưa kết nối dịch vụ gửi mail.')
      await onSubmitWish(wish.trim())
    } catch (failure) {
      if (mounted.current) {
        setError(failure.name === 'TimeoutError' ? 'Gửi mail hơi lâu. Bạn thử lại nhé.' : failure.message)
        setSubmitting(false)
      }
      requestPending.current = false
      return
    }
    if (!mounted.current) return
    const sheet = formRef.current
    noseAngleRef.current = Math.atan2(sheet.offsetHeight * -.5, sheet.offsetWidth * .58) * 180 / Math.PI
    formRef.current?.querySelector('textarea')?.blur()
    setSending(true)
  }
  const handleKeys = event => {
    if (event.key === 'Escape' && !sending && !submitting) onClose()
    if (event.key !== 'Tab') return
    const controls = [...formRef.current.querySelectorAll('button:not(:disabled),textarea:not(:disabled)')]
    if (!controls.length) { event.preventDefault(); return }
    const first = controls[0], last = controls.at(-1)
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  }

  return <div className={`wish-stage${sending ? ' is-flying' : ''}`} data-phase={departed ? 'returning' : sending ? 'flying' : 'writing'}>
    <motion.div className="wish-scrim" initial={{ opacity: 0 }} animate={{ opacity: departed ? 0 : 1 }} transition={{ duration: .6 }} onAnimationComplete={() => { if (departed) sentRef.current() }} />
    <motion.div className="wish-flight-origin" style={sending ? { x, y, rotate, scale } : {}}>
      <motion.form ref={formRef} className={`wish-stationery${sending ? ' is-folding' : ''}`} role="dialog" aria-modal="true" aria-labelledby="wish-label" onSubmit={submit} onKeyDown={handleKeys}
        style={{transformOrigin:'50% 100%'}}
        initial={{ rotateX:reduced?0:75,rotate:0,scale:1 }}
        animate={sending ? { rotateX:0,rotate:0,scale:reduced?1:.6 } : { rotateX:0,rotate:reduced?0:-2,scale:1 }}
        transition={{ duration: sending ? .95 : .85, ease: [.22,1,.36,1] }}>
        <motion.div className="wish-sheet-surface" initial={{ clipPath: 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)' }} animate={{ clipPath: sending ? ['polygon(0% 0%,100% 0%,100% 100%,0% 100%)','polygon(0% 28%,100% 0%,76% 100%,20% 74%)','polygon(0% 45%,100% 10%,58% 92%,42% 60%)'] : 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)' }} transition={{ duration: 1, ease: [.45,0,.2,1] }} />
        <motion.div className="wish-writing" animate={{ opacity: sending ? 0 : 1 }} transition={{ duration: .22 }}>
          <button className="wish-close" type="button" onClick={onClose} disabled={sending || submitting} aria-label="Đóng điều ước"><X size={18} /></button>
          <span className="stationery-mark" aria-hidden="true">✧</span>
          <label id="wish-label" htmlFor="birthday-wish">Gửi một điều ước…</label>
          <textarea id="birthday-wish" value={wish} onChange={e => setWish(e.target.value)} placeholder="Mong rằng…" maxLength={220} disabled={sending || submitting} aria-describedby="wish-delivery-note" />
          <p id="wish-delivery-note" className="wish-delivery-note">Ảnh kỷ niệm cuối và điều ước sẽ được gửi tới haminhtuan10805@gmail.com khi bạn bấm Gửi.</p>
          {error && <p className="wish-delivery-error" role="alert">{error}</p>}
          <div className="wish-footer"><span>{wish.length} / 220</span><button className="wish-send" type="submit" disabled={!wish.trim() || sending || submitting}>{submitting && !sending ? 'Đang gửi…' : 'Gửi'} <Send size={15} /></button></div>
        </motion.div>
        <motion.svg className="folded-wish" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: sending ? 1 : 0 }} transition={{ delay: .7, duration: .3 }}>
          <path d="M0 45 100 10 42 60Z" fill="#fff0dc" /><path d="M42 60 100 10 58 92Z" fill="#efbdc1" /><path d="M42 60 100 10 51 69Z" fill="#d995a5" />
          <path d="m52 44 3-3 3 1-1 3-5 4-1-4Z" fill="#c5748b" />
        </motion.svg>
      </motion.form>
    </motion.div>
    <span className="sr-only" role="status">{sending ? 'Điều ước đang bay lên bầu trời.' : ''}</span>
  </div>
}
