import { MotionConfig } from 'motion/react'
import { useCallback, useReducer } from 'react'
import { IntroScene } from './components/experience/IntroScene'
import { NightSky } from './components/experience/NightSky'
import { ShootingStars } from './components/experience/ShootingStars'
import { SkyChapter } from './components/experience/SkyChapter'
import { memories } from './config/memories'
import { experienceReducer, initialExperience } from './constants/scenes'
import { CakeScene } from './scenes/CakeScene'
import { MemoryScene } from './scenes/MemoryScene'
import { BackgroundMusic } from './components/experience/BackgroundMusic'

const skyStates=['CONSTELLATION_REVEAL','EMPTY_STAR','CAMERA_CAPTURE','CONSTELLATION_COMPLETE','BIRTHDAY_REVEAL','LIGHT_GATHER']
const cakeStates=['CAKE_SCENE','CANDLE_BLOW','LETTER_READY','LETTER_OPEN','VOICE_MESSAGE','ENDING']

export default function App({ initialState=initialExperience }) {
  const [experience,dispatch]=useReducer(experienceReducer,initialState)
  const send=useCallback((type,details={}) => dispatch({type,...details}),[])
  const state=experience.state
  let content
  if(state==='INTRO') content=<IntroScene onContinue={() => send('START_MEMORIES')} />
  else if(state==='MEMORY') content=<MemoryScene index={experience.memoryIndex} direction={experience.memoryDirection} collected={experience.collectedMemories} onCollected={(total,index) => send('COLLECT_MEMORY',{total,index})} onPrevious={index => send('PREVIOUS_MEMORY',{index})} />
  else if(skyStates.includes(state)) content=<SkyChapter experience={experience} send={send} />
  else if(cakeStates.includes(state)) content=<CakeScene capturedImage={experience.capturedImage} reveal={state==='CAKE_SCENE'} readyToBlow={state==='CANDLE_BLOW'} letterState={['LETTER_READY','LETTER_OPEN','VOICE_MESSAGE','ENDING'].includes(state)?state:null} onReady={() => send('READY_TO_BLOW')} onBlown={() => send('CANDLE_BLOWN')} onOpenLetter={() => send('OPEN_LETTER')} onComplete={() => send('FINISH')} onRestart={() => send('RESTART')} />
  return <MotionConfig reducedMotion="never"><main className="experience-shell motion-story full-motion" data-state={state}>
    <BackgroundMusic />
    <NightSky quiet={['LETTER_OPEN','VOICE_MESSAGE','ENDING'].includes(state)} />
    {(['BIRTHDAY_REVEAL','LIGHT_GATHER'].includes(state) || cakeStates.includes(state)) && <ShootingStars persistent />}
    {content}
    {state==='ENDING' && <small className="music-credit">Music: <a href="https://www.scottbuckley.com.au/library/moonlight/" target="_blank" rel="noreferrer">Moonlight — Scott Buckley</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></small>}
    <div className="sr-only" aria-live="polite">Đang ở bước {state}. {experience.collectedMemories} trên {memories.length} ký ức đã được lưu.</div>
  </main></MotionConfig>
}
