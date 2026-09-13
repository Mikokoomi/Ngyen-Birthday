import { motion } from 'motion/react'
import { useRef, useState } from 'react'
import { birthdayConfig } from '../../config/birthdayConfig'
import { voiceTranscript } from '../../config/voiceTranscript'
import { useAudioTranscript } from '../../hooks/useAudioTranscript'
import { Cake } from '../cake/Cake'
import { Envelope } from './Envelope'

export function LetterScene({ open, onOpen, onListen, onComplete }) {
  const audioRef = useRef(null)
  const [started, setStarted] = useState(false), [failed, setFailed] = useState(false)
  const [audioDuration, setAudioDuration] = useState(0)
  const { currentTime, activeIndex } = useAudioTranscript(audioRef, voiceTranscript)
  const segment = voiceTranscript[activeIndex]
  const effectiveEnd = audioDuration ? Math.min(audioDuration, segment.end) : segment.end
  const segmentProgress = Math.max(0, Math.min(1, (currentTime - segment.start) / (effectiveEnd - segment.start)))
  const visibleText = started ? segment.text.slice(0, Math.max(1, Math.ceil(segment.text.length * segmentProgress))) : ''
  const isOpen = open || started
  const openLetter = async () => {
    if (started) return
    setStarted(true)
    onOpen()
    onListen()
    try { await audioRef.current?.play() } catch { setFailed(true) }
  }
  return <section className={`cinematic-scene letter-scene${isOpen ? ' is-open' : ''}`} aria-labelledby="letter-title"><div className="letter-cake"><Cake blown /></div><motion.div className="letter-focus" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><p className="scene-kicker">Sau ánh nến</p><h2 id="letter-title">{started ? 'Một lời nhắn dành riêng cho bạn.' : birthdayConfig.letterHint}</h2><button className="envelope-button" type="button" onClick={openLetter} disabled={started} aria-label="Mở phong thư và phát lời nhắn"><Envelope open={isOpen} text={visibleText} /></button><audio ref={audioRef} src={birthdayConfig.voiceSource} preload="metadata" onLoadedMetadata={(event) => { const duration = event.currentTarget.duration; if (Number.isFinite(duration) && duration > 0) setAudioDuration(duration) }} onEnded={onComplete} onError={() => setFailed(true)} />{started && !failed && <p className="sr-only" aria-live="polite">{visibleText}</p>}{started && failed && <div className="letter-audio-fallback"><p>Không thể phát file <code>public/audio/letter.m4a</code>.</p><button className="text-action" type="button" onClick={onComplete}>Tiếp tục</button></div>}</motion.div></section>
}
