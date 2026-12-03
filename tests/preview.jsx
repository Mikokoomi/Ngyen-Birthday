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
import { memories } from '../src/config/memories'
import { ShootingStars } from '../src/components/experience/ShootingStars'
import { NightSky } from '../src/components/experience/NightSky'
import App from '../src/App'
import { initialExperience } from '../src/constants/scenes'
import { transcriptAtTime } from '../src/lib/voiceTiming'
import '../src/index.css'
import '../src/experience-polish.css'
import '../src/story-motion.css'

export function Preview() {
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState(false)
  const [replay, setReplay] = useState(0)
  const [meteorPreview,setMeteorPreview] = useState(false)
  const [memoryIndex, setMemoryIndex] = useState(() => Math.max(0, Math.min(memories.length - 1, (Number(new URLSearchParams(location.search).get('memory')) || 1) - 1)))
  const [memoryCollected, setMemoryCollected] = useState(0)
  const [memoryDirection,setMemoryDirection] = useState(1)
  const scene = new URLSearchParams(location.search).get('scene') || 'cake'
  const timing = useVoiceTiming(birthdayConfig.voiceSource)
  const noop = () => {}
  if(scene==='flow') {
    const state=new URLSearchParams(location.search).get('start')||'INTRO'
    return <App initialState={{...initialExperience,state,memoryIndex,collectedMemories:state==='INTRO'||state==='MEMORY'?0:memories.length}} />
  }
  return <MotionConfig reducedMotion="never"><main className="experience-shell motion-story full-motion">
    <NightSky quiet />
    {scene === 'cake' && <CakeScene readyToBlow={ready} onReady={() => setReady(true)} onBlown={() => setDone(true)} />}
    {scene === 'mic' && <CakeScene readyToBlow onReady={noop} onBlown={() => setDone(true)} />}
    {scene === 'camera' && <CameraCapture onComplete={() => setDone(true)} />}
    {scene === 'letter' && <LetterScene open={open} onOpen={() => setOpen(true)} onComplete={() => setDone(true)} />}
    {scene === 'birthday' && <BirthdayReveal onComplete={noop} />}
    {scene === 'intro' && <IntroScene onContinue={noop} />}
    {scene === 'memory' && <MemoryScene index={memoryIndex} direction={memoryDirection} collected={memoryCollected} autoAdvance={new URLSearchParams(location.search).get('hold') !== '1'} onPrevious={() => {setMemoryDirection(-1);setMemoryIndex(value => Math.max(0,value-1))}} onCollected={(total,index) => {setMemoryDirection(1);setMemoryCollected(value => Math.max(value,index+1));if(index+1<total)setMemoryIndex(index+1);else setDone(true)}} />}
    {scene === 'stars' && <ConstellationScene mode="missing" onMissingStar={noop} />}
    {scene === 'constellation' && <>{meteorPreview ? <ShootingStars persistent /> : <ConstellationScene key={replay} mode="complete" stagedReveal onComplete={() => setMeteorPreview(true)} />}<div style={{ position:'fixed', zIndex:10, top:'calc(16px + env(safe-area-inset-top))', left:16, right:16, display:'grid', justifyItems:'center', gap:8 }}><p style={{ margin:0, color:'#b9c6d8', fontSize:12 }}>Sao rải rác → Ấm trà → sao băng</p><button className="secondary-action" type="button" onClick={() => {setMeteorPreview(false);setReplay(value => value + 1)}}>Phát lại animation</button></div></>}
    {scene === 'audio' && <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify({ ...timing, samples: timing.windows && Array.from({length: 27},(_,i) => ({ time: i/10, text: transcriptAtTime(voiceTranscript, i/10, timing.windows, timing.duration) })) }, null, 2)}</pre>}
    {done && <p role="status" style={{ position: 'fixed', bottom: 0, background: '#221820', padding: 10 }}>Test complete</p>}
  </main></MotionConfig>
}

if (import.meta.env.DEV) {
  const root = import.meta.hot?.data.root ?? createRoot(document.getElementById('root'))
  if (import.meta.hot) import.meta.hot.data.root = root
  root.render(<StrictMode><Preview /></StrictMode>)
}
