import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { letterPages } from '../../config/letterPages'
import { motion } from 'motion/react'
import { useExperienceMotion } from '../../hooks/useExperienceMotion'
import { useState } from 'react'
import { birthdayConfig } from '../../config/birthdayConfig'

export function Envelope({ open = false, onComplete }) {
  const reduced = useExperienceMotion()
  const [page, setPage] = useState(0)
  const [direction, setDirection] = useState(1)
  const [shellGone, setShellGone] = useState(false)
  const [paperSettled, setPaperSettled] = useState(false)
  const turnPage = (step) => {
    setDirection(step)
    setPage(current => Math.max(0, Math.min(letterPages.length - 1, current + step)))
  }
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
      <div className="letter-pages">
        {letterPages.map((paragraphs, index) => (
          <div className="letter-page-slot" key={index} hidden={index !== page} aria-hidden={index !== page}>
            <motion.div className="letter-page-copy"
              initial={index === 0 && !paperSettled ? false : { rotateY: direction * -32, opacity: .55 }}
              animate={{ rotateY: 0, opacity: 1 }}
              transition={{ duration: .35, ease: [0.22, 1, 0.36, 1] }}
              key={index === page ? 'active' : 'inactive'}>
              {paragraphs.map((paragraph, paragraphIndex) => (
                <p className={index === letterPages.length - 1 && paragraphIndex === paragraphs.length - 1 ? 'letter-closing' : undefined}
                  key={paragraph}>{paragraph}</p>
              ))}
            </motion.div>
          </div>
        ))}
      </div>
      <nav className="letter-pagination" aria-label="Lật trang thư">
        <button type="button" onClick={() => turnPage(-1)} disabled={page === 0} aria-label="Trang trước"><ChevronLeft aria-hidden="true" /></button>
        <output aria-live="polite">{page + 1} / {letterPages.length}</output>
        {page === letterPages.length - 1
          ? <button type="button" onClick={onComplete} aria-label="Tiếp tục"><ArrowRight aria-hidden="true" /></button>
          : <button type="button" onClick={() => turnPage(1)} aria-label="Trang sau"><ChevronRight aria-hidden="true" /></button>}
      </nav>
      <span className="paper-corner" aria-hidden="true" />
    </motion.article>}
  </div>
}
