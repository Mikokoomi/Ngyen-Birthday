import { memo } from 'react'

const stars = Array.from({ length: 32 }, (_, index) => ({ id: index, left: `${(index * 37 + 11) % 97}%`, top: `${(index * 53 + 7) % 91}%`, delay: `${(index % 8) * 0.37}s`, size: index % 7 === 0 ? 2 : 1 }))

export const NightSky = memo(function NightSky({ quiet = false }) {
  return <div className={`night-sky${quiet ? ' night-sky--quiet' : ''}`} aria-hidden="true">{stars.map((star) => <i key={star.id} style={{ left: star.left, top: star.top, width: star.size, height: star.size, animationDelay: star.delay }} />)}</div>
})
