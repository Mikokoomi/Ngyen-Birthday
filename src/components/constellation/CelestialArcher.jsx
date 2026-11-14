import { useId } from 'react'
import { constellationDetails } from '../../config/constellation'

// All layers share the chart coordinates, keeping the bow and arrow anchored.
const body = 'M54.4 28.7 Q55.3 27 54.7 25.3 Q50.5 24 51.6 20 Q51 15 56 15 Q61 13.7 62.3 19.5 L61.6 22 62.4 23.7 61.2 24.2 Q62 27 59.5 27.9 L58.5 28 60 30.3 Q63 30.8 66.4 33 Q71 34.5 78 33.6 Q81 32 81 35.8 L80.5 39 78.7 37.2 Q69 39 62.5 37.2 Q61.5 42 61.8 45.1 Q63 49 60.8 58.7 Q63 65 59 69 Q56 72 51.7 69.6 Q42 72.7 34.7 69.5 L32.9 72.1 30.6 71.2 Q21 64 25.7 55.2 Q29 50 37.6 52.1 Q44 53 49 50.2 Q53 47 50.8 42.4 L50 35.1 49 32.7 Q42 29 43 25.1 Q44 22 49 25.5Z'
const tail = 'M26 55 Q21 57 18 56 Q12 55 8 63.2 Q13 61 17 60 Q15 64 10 65 Q20 65 22 60 L25 58Z'
const legs = constellationDetails.filter(p => ['hind-leg-near','fore-leg-far','fore-leg-near'].includes(p.id))

export function CelestialArcher() {
  const id = useId().replaceAll(':','')
  return <g className="celestial-archer">
    <defs>
      <linearGradient id={`${id}-body`} x1="0" y1="1" x2="1" y2="0">
        <stop stopColor="#7279d5" stopOpacity=".08" />
        <stop offset=".45" stopColor="#a2a0ed" stopOpacity=".24" />
        <stop offset=".74" stopColor="#d5d8ff" stopOpacity=".38" />
        <stop offset="1" stopColor="#eaf7ff" stopOpacity=".62" />
      </linearGradient>
      <radialGradient id={`${id}-light`}>
        <stop stopColor="#dce1ff" stopOpacity=".3" />
        <stop offset="1" stopColor="#9791e8" stopOpacity="0" />
      </radialGradient>
      <clipPath id={`${id}-shape`}><path d={body}/><path d={tail}/>{legs.map(p=><path key={p.id} d={`${p.d}Z`}/>)}</clipPath>
    </defs>
    <g fill={`url(#${id}-body)`} stroke="#c6cefa" strokeOpacity=".22" strokeWidth=".18" strokeLinejoin="round">
      <path d={body}/><path d={tail}/>{legs.map(p=><path key={p.id} d={`${p.d}Z`}/>)}
    </g>
    <g clipPath={`url(#${id}-shape)`}>
      <ellipse cx="53" cy="35" rx="20" ry="30" fill={`url(#${id}-light)`}/>
      <ellipse cx="35" cy="57" rx="19" ry="18" fill={`url(#${id}-light)`}/>
      {Array.from({length:85},(_,i)=><circle key={i} cx={8+(i*37%79)} cy={15+(i*23%80)} r={i%6===0?.18:.085} fill="#e5eaff" opacity={.2+(i%5)*.12}/>)}
    </g>
    <g fill="none" stroke="#a9b7f6" strokeWidth=".85" strokeOpacity=".1" strokeLinecap="round">
      {constellationDetails.filter(p=>!p.faint).map(p=><path key={p.id} d={p.d}/>)}
    </g>
  </g>
}
