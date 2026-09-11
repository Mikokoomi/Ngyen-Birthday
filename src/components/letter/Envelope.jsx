import { motion } from 'motion/react'

export function Envelope({ open = false }) {
  return <motion.div className={`envelope${open ? ' is-open' : ''}`} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: .9 }} aria-hidden="true"><div className="letter-paper"><span>NY</span></div><div className="envelope-body" /><div className="envelope-flap" /></motion.div>
}
