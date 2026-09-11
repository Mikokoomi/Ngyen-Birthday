import { motion } from 'motion/react'

export function Cake({ blown = false }) {
  return <div className={`cake${blown ? ' is-blown' : ''}`} aria-label={blown ? 'Bánh sinh nhật với nến đã tắt' : 'Bánh sinh nhật với nến đang cháy'}><div className="cake-candle"><motion.i className="flame" animate={blown ? { scale: 0, opacity: 0, y: 9 } : { scaleX: [1, .78, 1.08, 1], scaleY: [1, 1.13, .92, 1], x: [0, -1, 1, 0] }} transition={{ repeat: blown ? 0 : Infinity, duration: .9 }} /><span /></div>{blown && <div className="smoke" aria-hidden="true"><i /><i /><i /></div>}<div className="cake-top"><i /><i /><i /></div><div className="cake-layer cake-layer--top" /><div className="cake-layer cake-layer--base" /><div className="cake-plate" /></div>
}
