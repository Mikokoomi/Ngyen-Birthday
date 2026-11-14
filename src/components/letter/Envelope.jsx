import { motion } from 'motion/react'
import { useExperienceMotion } from '../../hooks/useExperienceMotion'
import { useEffect, useRef, useState } from 'react'
import { birthdayConfig } from '../../config/birthdayConfig'

export function Envelope({ open = false, text = '', writing = false, onRevealed }) {
  const reduced = useExperienceMotion()
  const messageRef = useRef(null)
  const followText = useRef(true)
  const [shellGone, setShellGone] = useState(false)
  const [paperSettled, setPaperSettled] = useState(false)
  const notified = useRef(false)
  // Notify only after both animations finish and React removes the envelope.
  // Reduced motion can finish the paper much earlier than the envelope fade.
  useEffect(() => {
    if (!open || !shellGone || !paperSettled || notified.current) return
    notified.current = true
    onRevealed?.()
  }, [open, shellGone, paperSettled, onRevealed])
  useEffect(() => {
    const message = messageRef.current
    if (message && followText.current) message.scrollTop = message.scrollHeight
  }, [text])
  return <div className={`envelope keepsake-envelope${open ? ' is-open' : ''}`}>
    {!shellGone && <motion.div className="envelope-shell" animate={open ? { y: reduced ? 0 : window.innerHeight, rotate: reduced ? 0 : 9, opacity: reduced ? 0 : 1 } : { y: 0, rotate: -5, opacity: 1 }} transition={{ delay: open ? (reduced?0:.65) : 0, duration: reduced?.15:.65, ease: [.4,0,.2,1] }} onAnimationComplete={() => { if (open) setShellGone(true) }} aria-hidden="true">
      <div className="envelope-back" />
      <motion.div className="envelope-flap" animate={{ rotateX: open ? 180 : 0 }} transition={{ duration: reduced ? .1 : .65, ease: [.45,0,.2,1] }} />
      <div className="envelope-body" />
      <motion.div className="envelope-seal" animate={{ opacity: open ? 0 : 1, scale: open ? 1.3 : 1 }} transition={{ duration: .25 }}>♡</motion.div>
      <span className="envelope-address">for {birthdayConfig.name}</span>
    </motion.div>}
    {open && shellGone && <motion.article className="letter-paper keepsake-paper"
      initial={{ y: reduced ? 0 : 80, clipPath: reduced?'inset(0% 0% 0% 0%)':'inset(100% 0% 0% 0%)', rotate: -1 }}
      animate={{ y: 0, clipPath:'inset(0% 0% 0% 0%)', rotate: -1 }}
      transition={{ duration: reduced ? .15 : .85, ease: [.22,1,.36,1] }}
      onAnimationComplete={() => { if (open) setPaperSettled(true) }}>
      <span className="paper-eyebrow">A LETTER FROM THE HEART</span>
      <div className="letter-salutation">Gửi {birthdayConfig.name},</div>
      <div ref={messageRef} className="handwritten-message" tabIndex={open ? 0 : -1} aria-label="Nội dung lời nhắn" onScroll={event => { const el = event.currentTarget; followText.current = el.scrollHeight - el.scrollTop - el.clientHeight < 35 }}><p>{text}<span className={`writing-cursor${writing ? ' is-writing' : ''}`} aria-hidden="true" /></p></div>
      <div className="letter-signoff" aria-hidden="true">với tất cả yêu thương <span>♡</span></div>
      <span className="paper-corner" aria-hidden="true" />
    </motion.article>}
  </div>
}
