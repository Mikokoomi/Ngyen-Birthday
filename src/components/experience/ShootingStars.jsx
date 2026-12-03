import { meteorAngle, meteorSlope } from '../../config/meteors'

const shootingStars = Array.from({ length: 18 }, (_, index) => {
  const duration = 3.1 + Math.random() * 1.5
  const peakOpacity = .77 + Math.random() * .23
  const travel = 104 + Math.random() * 24
  return {
    id: index,
    style: {
      '--top': `${-6 + Math.random() * 62}%`,
      '--right': `${-8 - Math.random() * 18}%`,
      '--length': `${58 + Math.random() * 68}px`,
      '--angle': `${-meteorAngle}deg`,
      '--travel-x': `${-travel}vw`,
      '--travel-y': `${travel * meteorSlope}vw`,
      '--duration': `${duration}s`,
      '--reduced-duration': `${duration * 1.24}s`,
      '--delay': `${-(index / 18) * duration}s`,
      '--peak-opacity': peakOpacity,
      '--reduced-opacity': peakOpacity * .78,
    },
  }
})

export function ShootingStars({ persistent = false }) {
  return <div className={persistent ? 'shooting-stars persistent-meteors' : 'shooting-stars'} aria-hidden="true">
    {shootingStars.map(star => <i key={star.id} style={star.style} />)}
  </div>
}
