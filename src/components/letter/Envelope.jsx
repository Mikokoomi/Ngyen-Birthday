import { MotionConfig, motion } from 'motion/react'

export function Envelope({ open = false, text = '' }) {
  return <MotionConfig reducedMotion="never">
    <motion.div
      className={`envelope${open ? ' is-open' : ''}`}
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: open ? 70 : 0, opacity: 1 }}
      transition={{ duration: open ? .95 : .9, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden="true"
    >
      <motion.div
        className="letter-paper"
        initial={{ y: '40%', opacity: 0, scale: .97 }}
        animate={{ y: open ? '-50%' : '40%', opacity: open ? 1 : 0, scale: open ? 1 : .97 }}
        transition={{ delay: open ? .28 : 0, duration: open ? 1.08 : .35, ease: [0.22, 1, 0.36, 1] }}
      >
        <span>NY</span>
        <p>{text}</p>
      </motion.div>
      <div className="envelope-body" />
      <motion.div
        className="envelope-flap"
        animate={{ rotateX: open ? 165 : 0 }}
        transition={{ duration: .78, ease: [0.22, 1, 0.36, 1] }}
      />
    </motion.div>
  </MotionConfig>
}
