// Development-only regression harness, not imported by the production entry.
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import { CakeScene } from '../src/scenes/CakeScene'
import { LetterScene } from '../src/components/letter/LetterScene'
import { BirthdayReveal } from '../src/components/experience/BirthdayReveal'
import { IntroScene } from '../src/components/experience/IntroScene'
import { MemoryScene } from '../src/scenes/MemoryScene'
import { ConstellationScene } from '../src/components/constellation/ConstellationScene'
import { CameraCapture } from '../src/components/camera/CameraCapture'
import { useVoiceTiming } from '../src/hooks/useVoiceTiming'
import { birthdayConfig } from '../src/config/birthdayConfig'
import { voiceTranscript } from '../src/config/voiceTranscript'
import { transcriptAtTime } from '../src/lib/voiceTiming'
import '../src/index.css'
import '../src/experience-polish.css'

export function Preview() {
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState(false)
  const scene = new URLSearchParams(location.search).get('scene') || 'cake'
  const timing = useVoiceTiming(birthdayConfig.voiceSource)
  const noop = () => {}
  const fullMotion = new URLSearchParams(location.search).get('motion') === 'full'
  return <MotionConfig reducedMotion={fullMotion ? 'never' : 'user'}><main className={`experience-shell${fullMotion ? ' qa-full-motion' : ''}`}>
    {scene === 'cake' && <CakeScene readyToBlow={ready} onReady={() => setReady(true)} onBlown={() => setDone(true)} />}
    {scene === 'mic' && <CakeScene readyToBlow onReady={noop} onBlown={() => setDone(true)} />}
    {scene === 'camera' && <CameraCapture onComplete={() => setDone(true)} />}
    {scene === 'letter' && <LetterScene open={open} onOpen={() => setOpen(true)} onListen={noop} onComplete={() => setDone(true)} />}
    {scene === 'birthday' && <BirthdayReveal onComplete={noop} />}
    {scene === 'intro' && <IntroScene onContinue={noop} />}
    {scene === 'memory' && <MemoryScene index={0} collected={0} onCollected={noop} />}
    {scene === 'stars' && <ConstellationScene mode="missing" onMissingStar={noop} />}
    {scene === 'audio' && <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify({ ...timing, samples: timing.windows && Array.from({length: 27},(_,i) => ({ time: i/10, text: transcriptAtTime(voiceTranscript, i/10, timing.windows, timing.duration) })) }, null, 2)}</pre>}
    {done && <p role="status" style={{ position: 'fixed', bottom: 0, background: '#221820', padding: 10 }}>Test complete</p>}
  </main></MotionConfig>
}

if (import.meta.env.DEV) {
  const root = import.meta.hot?.data.root ?? createRoot(document.getElementById('root'))
  if (import.meta.hot) import.meta.hot.data.root = root
  root.render(<StrictMode><Preview /></StrictMode>)
}
