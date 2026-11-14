import { ChibiStar } from '../experience/ChibiStar'
import { motion } from 'motion/react'
import { useEffect } from 'react'
import { constellationDetails, constellationEdges, constellationPath, constellationPoints } from '../../config/constellation'
import { useExperienceMotion } from '../../hooks/useExperienceMotion'
import { NightSky } from '../experience/NightSky'
import { CelestialArcher } from './CelestialArcher'

const DRAW_DELAY = .35
const DRAW_STAGGER = .075
const DRAW_DURATION = .8
const COMPLETE_HOLD_MS = 2000
// Shared by the actual birthday flow and its replayable review page.
const STAR_STEP = .19
const SEQUENCE_LINES_START = constellationPoints.length * STAR_STEP + .45
const SEQUENCE_LINE_STEP = .22

export function ConstellationScene({ mode, capturedImage, onReady, onMissingStar, onComplete, stagedReveal = false, starsAlreadyVisible = false }) {
  const isReveal = mode === 'reveal', isMissing = mode === 'missing', isComplete = mode === 'complete'
  const reduced = useExperienceMotion()
  // Reduced motion keeps the narrative order with short opacity fades instead
  // of drawing/zooming. Do not skip directly to the birthday scene.
  const lineStart = stagedReveal && !starsAlreadyVisible ? SEQUENCE_LINES_START : reduced ? 0 : DRAW_DELAY
  const lineStep = stagedReveal ? SEQUENCE_LINE_STEP : reduced ? 0 : DRAW_STAGGER
  const lineDuration = reduced ? .12 : stagedReveal ? .2 : DRAW_DURATION
  const illustrationStart = lineStart + (constellationEdges.length - 1) * lineStep + lineDuration
  const illustrationDuration = reduced ? .2 : 1.1
  const sequenceDurationMs = Math.ceil((illustrationStart + illustrationDuration) * 1000)
  useEffect(() => {
    if (isReveal) {
      const timer = setTimeout(onReady, 3100)
      return () => clearTimeout(timer)
    }
    if (isComplete) {
      const timer = setTimeout(onComplete, sequenceDurationMs + COMPLETE_HOLD_MS)
      return () => clearTimeout(timer)
    }
  }, [isComplete, isReveal, reduced, stagedReveal, sequenceDurationMs, onComplete, onReady])

  return <section className={`cinematic-scene constellation-scene archer-constellation is-${mode}${isReveal || isMissing ? ' is-awaiting-capture' : ''}`} aria-label="Chòm sao Nhân Mã — người ngựa giương cung">
    <NightSky quiet={isComplete} />
    <motion.div className="constellation-camera" initial={{ scale: 1 }} animate={{ scale: isComplete && !reduced ? .96 : 1 }} transition={{ duration: reduced ? .2 : 2.3 }}>
      <svg className="constellation-lines" viewBox="0 0 100 100" aria-hidden="true">
        <motion.g className="archer-illustration" initial={{ opacity: 0 }} animate={{ opacity: isComplete ? 1 : 0 }} transition={{ delay: isComplete ? illustrationStart : 0, duration: illustrationDuration }}>
          <CelestialArcher />
          {constellationDetails.map(detail => <path key={detail.id} className={`archer-stroke archer-detail${detail.faint ? ' archer-detail--faint' : ''}`} d={detail.d} opacity={detail.faint ? .45 : .72} />)}
        </motion.g>
        {constellationEdges.map((edge, index) => <motion.path key={`${edge.from}-${edge.to}`} data-edge={`${edge.from}-${edge.to}`} className={`archer-stroke archer-stroke--${edge.group ?? 'chart'}`} d={constellationPath(edge)} initial={{ pathLength: reduced ? 1 : 0, opacity: 0 }} animate={{ pathLength: isComplete ? 1 : 0, opacity: isComplete ? .65 : 0 }} transition={{ delay: lineStart + index * lineStep, duration: lineDuration }} />)}
      </svg>
      {constellationPoints.map((point, index) => point.missing
        ? <motion.button key={point.id} data-star-id={point.id} className={`constellation-star missing-star${isComplete ? ' is-filled' : ''}`} style={{ left: `${point.x*100}%`, top: `${point.y*100}%`, x: '-50%', y: '-50%' }} initial={stagedReveal ? { opacity: 0, scale: reduced ? 1 : 0 } : false} animate={{ opacity: 1, scale: 1 }} transition={{ delay: stagedReveal ? index * STAR_STEP : 0, duration: reduced ? .2 : .38 }} type="button" disabled={!isMissing && !isReveal} onClick={onMissingStar} aria-label="Tạo ngôi sao cuối cùng ở đầu mũi tên">{capturedImage && isComplete ? <img src={capturedImage} alt="Khoảnh khắc hôm nay" /> : <ChibiStar />}</motion.button>
        : <motion.i key={point.id} data-star-id={point.id} className={`constellation-star${point.support ? ' support-star' : ''}`} style={{ left: `${point.x*100}%`, top: `${point.y*100}%`, x: '-50%', y: '-50%' }} initial={{ opacity: 0, scale: reduced ? 1 : 0 }} animate={{ opacity: point.support ? .55 : 1, scale: 1 }} transition={{ delay: stagedReveal ? index * STAR_STEP : reduced ? 0 : Math.min(index*.12, 1.5), duration: reduced ? .2 : stagedReveal ? .38 : .8 }} />)}
    </motion.div>
  </section>
}
