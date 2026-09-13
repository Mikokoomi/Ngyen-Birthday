import { motion } from 'motion/react'

function Garland({ count }) {
  return <span className="cake-garland" aria-hidden="true">
    {Array.from({ length: count }, (_, index) => <i key={index} />)}
  </span>
}

export function Cake({ blown = false }) {
  return <div className={`cake${blown ? ' is-blown' : ''}`} aria-label={blown ? 'Bánh sinh nhật với nến đã tắt' : 'Bánh sinh nhật với nến đang cháy'}>
    <div className="cake-candle">
      <motion.i
        className="flame"
        animate={blown ? { scale: 0, opacity: 0, y: 9 } : { scaleX: [1, .8, 1.08, .9, 1], scaleY: [1, 1.14, .94, 1.08, 1], rotate: [0, -3, 2, -2, 0], x: [0, -1, 1, 0, 0] }}
        transition={{ repeat: blown ? 0 : Infinity, duration: .82, ease: 'easeInOut' }}
      >
        <span />
      </motion.i>
      <span className="candle-wick" />
      <i className="candle-wax" />
    </div>

    {blown && <div className="smoke" aria-hidden="true"><i /><i /><i /></div>}

    <div className="cake-toppers" aria-hidden="true">
      <span className="cake-rosettes"><i /><i /><i /><i /><i /></span>
      <span className="cake-berries"><b /><b /><b /></span>
    </div>

    <div className="cake-layer cake-layer--top">
      <span className="frosting-band" />
      <Garland count={5} />
      <span className="cake-pearls"><i /><i /><i /><i /><i /></span>
    </div>

    <div className="cake-layer cake-layer--base">
      <span className="frosting-band" />
      <Garland count={7} />
      <span className="cake-pearls"><i /><i /><i /><i /><i /><i /><i /></span>
    </div>

    <div className="cake-shadow" aria-hidden="true" />
  </div>
}
