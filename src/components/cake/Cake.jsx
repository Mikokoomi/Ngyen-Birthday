import { AnimatePresence, motion } from 'motion/react'
import { useId } from 'react'
import { useExperienceMotion } from '../../hooks/useExperienceMotion'

function Strawberry({ x, y, scale = 1, rotate = 0 }) {
  return <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
    <path d="M0 4C-24-18-34 13-24 32Q-8 62 0 65Q12 60 27 29C36 7 20-17 0 4Z" fill="#f06b81" stroke="#663943" strokeWidth="2.5" />
    <path d="M-15 6 0 0 15 6 7-3 15-9 1-5-6-12-7-3-20-5Z" fill="#9cae83" />
    {[-12, 2, 15].map((x, i) => <g key={x} fill="#ffe4b4"><ellipse cx={x} cy={19 + i * 4} rx="1.6" ry="3" /><ellipse cx={x / 2} cy={40 + i * 3} rx="1.4" ry="2.5" /></g>)}
    <path d="M-19 13Q-25 23-17 33" fill="none" stroke="#ffa5b1" strokeWidth="4" strokeLinecap="round" />
  </g>
}

export function Cake({ blown = false, reveal = false, onRevealed }) {
  const reduced = useExperienceMotion()
  const clip = useId().replace(/:/g,'')
  return <div className={`cake illustrated-cake${blown ? ' is-blown' : ''}`} role="img" aria-label={blown ? 'Bánh kem dâu hồng với nến đã tắt' : 'Bánh kem dâu hồng với nến đang cháy'}>
    <svg viewBox="0 0 400 380" aria-hidden="true">
      <defs>
        <clipPath id={`${clip}-body`}><motion.rect x="0" width="400" initial={{y:reveal?380:0,height:reveal?0:380}} animate={{y:0,height:380}} transition={{delay:reveal&&!reduced?.95:0,duration:reduced?.1:1.15,ease:[.22,1,.36,1]}} onAnimationComplete={onRevealed} /></clipPath>
        <clipPath id={`${clip}-candle`}><motion.rect x="180" width="40" initial={{y:reveal?166:65,height:reveal?0:105}} animate={{y:65,height:105}} transition={{delay:reveal&&!reduced?.4:0,duration:reduced?.1:.65}} /></clipPath>
      </defs>
      <g clipPath={`url(#${clip}-body)`}>
      <ellipse cx="200" cy="352" rx="162" ry="7" fill="#21182c" opacity=".45" />
      <path d="M19 325C24 361 376 361 381 325Z" fill="#a89acb" stroke="#68577f" strokeWidth="2" />
      <ellipse cx="200" cy="325" rx="181" ry="21" fill="#eee4f7" stroke="#68577f" strokeWidth="2" />
      <ellipse cx="200" cy="325" rx="165" ry="16" fill="#dacbe9" stroke="#fff6fc" strokeWidth="2" />
      <ellipse cx="200" cy="326" rx="151" ry="13" fill="#765272" opacity=".34" />
      <g stroke="#744451" strokeWidth="2.5" strokeLinejoin="round">
        <path d="M49 207H351V298C351 346 49 346 49 298Z" fill="#ffcda2" />
        <path d="M50 247Q200 292 350 247V281Q200 328 50 281Z" fill="#fff2d9" />
      </g>
      {[77, 124, 174, 226, 276, 322].map((x, i) => <Strawberry key={x} x={x} y={i === 0 || i === 5 ? 246 : 261} scale={.52} rotate={i % 2 ? 9 : -9} />)}
      <path d="M49 290Q200 339 351 290V305C331 347 69 347 49 305Z" fill="#ffcda2" stroke="#744451" strokeWidth="2.5" />
      <path d="M48 191C48 146 352 146 352 191L352 247Q350 268 334 256L323 232Q316 219 307 232L300 267Q290 294 274 270L265 232Q257 222 249 235L240 282Q227 305 213 280L205 240Q197 225 187 240L179 274Q166 299 151 276L141 234Q133 224 124 238L115 258Q100 280 88 259L80 232Q70 219 65 239Q50 258 48 239Z" fill="#ff92ad" stroke="#744451" strokeWidth="3" />
      <path d="M56 190C77 153 324 153 344 189C319 225 82 225 56 190Z" fill="#ffb2c3" />
      <path d="M68 198Q199 239 332 198" fill="none" stroke="#ce6384" strokeWidth="2" strokeLinecap="round" />
      {[[88,184,-25],[113,201,30],[147,184,15],[250,197,-30],[298,181,25],[276,211,40],[173,208,-20],[315,202,-35]].map(([x,y,r],i) => <rect key={x} x={x} y={y} width="4" height="10" rx="2" fill={['#fff0c3','#f8e9e2','#b6daca'][i%3]} transform={`rotate(${r} ${x} ${y})`} />)}
      <path d="M127 175Q115 160 135 153Q133 130 156 136Q168 116 185 132Q204 116 220 131Q247 118 253 143Q275 143 266 162Q278 179 253 184Q228 197 210 181Q188 198 170 183Q146 195 127 175Z" fill="#fff0de" stroke="#744451" strokeWidth="2.5" />
      <Strawberry x={162} y={108} scale={.67} rotate={-18} />
      <Strawberry x={237} y={114} scale={.64} rotate={17} />
      <ellipse cx="200" cy="163" rx="12" ry="5" fill="#edc5b7" />
      </g>
      <g clipPath={`url(#${clip}-candle)`}>
      <rect x="193" y="81" width="14" height="84" rx="4" fill="#fff4dd" stroke="#885762" strokeWidth="2" />
      {[93,113,133,153].map(y => <path key={y} d={`M194 ${y}l12-7v8l-12 7Z`} fill="#f1a1b5" />)}
      <path d="M200 81V71" stroke="#68484b" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <AnimatePresence>{!blown && <motion.g className="illustrated-flame" style={{ transformOrigin: '200px 73px' }} animate={reduced ? {} : { scaleX: [1,.86,1.07,1], scaleY: [1,1.1,.96,1], rotate: [-2,2,-1,-2] }} transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }} exit={{scaleX:1.2,scaleY:0,rotate:8,opacity:0,transition:{duration:reduced?.15:.45,repeat:0}}}>
        <ellipse cx="200" cy="57" rx="24" ry="29" fill="#ffd797" opacity=".06" />
        <path d="M200 29C204 43 217 50 211 65C207 78 189 76 188 62C186 50 196 44 200 29Z" fill="#ffc26f" />
        <path d="M200 48C201 57 208 60 204 68C200 76 193 69 195 63Z" fill="#fff4c5" />
      </motion.g>}</AnimatePresence>
      {blown && <path className="illustrated-smoke" d="M200 68q-14-14 0-27t0-23" fill="none" stroke="#e8d7da" strokeWidth="3" strokeLinecap="round" />}
    </svg>
  </div>
}
