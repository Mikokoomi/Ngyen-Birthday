import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useCallback, useReducer } from 'react'
import { CameraCapture } from './components/camera/CameraCapture'
import { ConstellationScene } from './components/constellation/ConstellationScene'
import { BirthdayReveal } from './components/experience/BirthdayReveal'
import { EndingScene } from './components/experience/EndingScene'
import { IntroScene } from './components/experience/IntroScene'
import { LetterScene } from './components/letter/LetterScene'
import { memories } from './config/memories'
import { ExperienceState, experienceReducer, initialExperience } from './constants/scenes'
import { CakeScene } from './scenes/CakeScene'
import { MemoryScene } from './scenes/MemoryScene'

function App() {
  const [experience, dispatch] = useReducer(experienceReducer, initialExperience)
  const send = useCallback((type, details = {}) => dispatch({ type, ...details }), [])
  const state = experience.state
  const sceneKey = state === ExperienceState.MEMORY
    ? 'MEMORY'
    : [ExperienceState.CONSTELLATION_REVEAL, ExperienceState.EMPTY_STAR].includes(state)
      ? 'CONSTELLATION_PENDING'
    : [ExperienceState.CAKE_SCENE, ExperienceState.CANDLE_BLOW].includes(state)
      ? 'CAKE'
    : [ExperienceState.LETTER_READY, ExperienceState.LETTER_OPEN, ExperienceState.VOICE_MESSAGE].includes(state)
      ? 'LETTER'
      : state

  let content
  if (state === ExperienceState.INTRO) content = <IntroScene onContinue={() => send('START_MEMORIES')} />
  else if (state === ExperienceState.MEMORY) content = <MemoryScene key={experience.memoryIndex} index={experience.memoryIndex} collected={experience.collectedMemories} onCollected={(total) => send('COLLECT_MEMORY', { total })} />
  else if (state === ExperienceState.CONSTELLATION_REVEAL) content = <ConstellationScene mode="reveal" onReady={() => send('SHOW_MISSING_STAR')} />
  else if (state === ExperienceState.EMPTY_STAR) content = <ConstellationScene mode="missing" onMissingStar={() => send('OPEN_CAMERA')} />
  else if (state === ExperienceState.CAMERA_CAPTURE) content = <CameraCapture onComplete={(image) => send('COMPLETE_STAR', { image })} />
  else if (state === ExperienceState.CONSTELLATION_COMPLETE) content = <ConstellationScene mode="complete" capturedImage={experience.capturedImage} onComplete={() => send('SHOW_BIRTHDAY')} />
  else if (state === ExperienceState.BIRTHDAY_REVEAL) content = <BirthdayReveal onComplete={() => send('SHOW_CAKE')} />
  else if ([ExperienceState.CAKE_SCENE, ExperienceState.CANDLE_BLOW].includes(state)) content = <CakeScene readyToBlow={state === ExperienceState.CANDLE_BLOW} onReady={() => send('READY_TO_BLOW')} onBlown={() => send('CANDLE_BLOWN')} />
  else if ([ExperienceState.LETTER_READY, ExperienceState.LETTER_OPEN, ExperienceState.VOICE_MESSAGE].includes(state)) content = <LetterScene open={state !== ExperienceState.LETTER_READY} onOpen={() => send('OPEN_LETTER')} onListen={() => send('PLAY_VOICE')} onComplete={() => send('FINISH')} />
  else content = <EndingScene onRestart={() => send('RESTART')} />

  return <MotionConfig reducedMotion="user"><main className="experience-shell" data-state={state}><AnimatePresence mode="wait"><motion.div key={`${sceneKey}-${experience.memoryIndex}`} className="scene-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .72, ease: [0.22, 1, 0.36, 1] }}>{content}</motion.div></AnimatePresence><div className="sr-only" aria-live="polite">Đang ở bước {state}. {experience.collectedMemories} trên {memories.length} ký ức đã được lưu.</div></main></MotionConfig>
}

export default App
