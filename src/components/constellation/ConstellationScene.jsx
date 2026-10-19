import { ChibiStar } from '../experience/ChibiStar'
import { motion } from 'motion/react'
import { useEffect } from 'react'
import { constellationEdges, constellationPoints } from '../../config/constellation'
import { NightSky } from '../experience/NightSky'

const LINE_DRAW_DELAY_SECONDS = 0.35
const LINE_STAGGER_SECONDS = 0.14
const LINE_DRAW_DURATION_SECONDS = 0.8
const COMPLETE_HOLD_MS = 2000
const constellationDrawDurationMs = Math.ceil((
  LINE_DRAW_DELAY_SECONDS
  + (constellationEdges.length - 1) * LINE_STAGGER_SECONDS
  + LINE_DRAW_DURATION_SECONDS
) * 1000)

export function ConstellationScene({ mode, capturedImage, onReady, onMissingStar, onComplete }) {
  const isReveal = mode === 'reveal', isMissing = mode === 'missing', isComplete = mode === 'complete'
  useEffect(() => { if (isReveal) { const timer = setTimeout(onReady, 3100); return () => clearTimeout(timer) } if (isComplete) { const timer = setTimeout(onComplete, constellationDrawDurationMs + COMPLETE_HOLD_MS); return () => clearTimeout(timer) } return undefined }, [isComplete, isReveal, onComplete, onReady])
  return <section className={`cinematic-scene constellation-scene is-${mode}`} aria-label="Chòm sao Nhân Mã"><NightSky quiet={isComplete} /><motion.div className="constellation-camera" initial={{ scale: isReveal ? 1.18 : 1 }} animate={{ scale: isComplete ? .9 : 1 }} transition={{ duration: 2.3 }}><svg className="constellation-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{constellationEdges.map(([from, to], index) => { const a = constellationPoints[from], b = constellationPoints[to]; return <motion.line key={`${from}-${to}`} x1={a.x * 100} y1={a.y * 100} x2={b.x * 100} y2={b.y * 100} pathLength="1" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: isComplete ? 1 : 0, opacity: isComplete ? .5 : 0 }} transition={{ delay: LINE_DRAW_DELAY_SECONDS + index * LINE_STAGGER_SECONDS, duration: LINE_DRAW_DURATION_SECONDS }} /> })}</svg>{constellationPoints.map((point, index) => point.missing ? <button key="missing" className={`constellation-star missing-star${isComplete ? ' is-filled' : ''}`} style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }} type="button" disabled={!isMissing} onClick={onMissingStar} aria-label="Tạo ngôi sao cuối cùng">{capturedImage && isComplete ? <img src={capturedImage} alt="Khoảnh khắc hôm nay" /> : <ChibiStar />}</button> : <motion.i key={index} className="constellation-star" style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%`, x: '-50%', y: '-50%' }} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * .15, duration: .8 }} />)}</motion.div>{isComplete && <motion.p className="constellation-complete-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>Bầu trời đã đủ sáng.</motion.p>}</section>
}
