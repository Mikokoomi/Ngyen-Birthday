import { Pause, Play } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState } from 'react'
import { birthdayConfig } from '../../config/birthdayConfig'
import { voiceTranscript } from '../../config/voiceTranscript'
import { useAudioTranscript } from '../../hooks/useAudioTranscript'

export function VoiceLetter({ onComplete }) {
  const audioRef = useRef(null), [playing, setPlaying] = useState(false), [failed, setFailed] = useState(false)
  const { currentTime, duration, activeIndex } = useAudioTranscript(audioRef, voiceTranscript)
  const toggle = async () => {
    const audio = audioRef.current
    if (!audio) return
    try { if (audio.paused) { await audio.play(); setPlaying(true) } else { audio.pause(); setPlaying(false) } } catch { setFailed(true); setPlaying(false) }
  }
  return <section className="cinematic-scene voice-scene" aria-labelledby="voice-title"><motion.article className="voice-letter" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}><p className="scene-kicker">Một lời nhắn dành riêng cho bạn</p><h2 id="voice-title">Nghe thật chậm nhé.</h2><div className="transcript-window" aria-live="polite"><AnimatePresence mode="wait"><motion.p key={activeIndex} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>{voiceTranscript[activeIndex].text}</motion.p></AnimatePresence></div><audio ref={audioRef} src={birthdayConfig.voiceSource} preload="metadata" onEnded={onComplete} onError={() => setFailed(true)} /><div className="audio-controls"><button type="button" className="audio-toggle" onClick={toggle} aria-label={playing ? 'Tạm dừng' : 'Phát lời nhắn'}>{playing ? <Pause /> : <Play />}</button><input type="range" min="0" max={duration || 1} step="0.05" value={Math.min(currentTime, duration || 1)} aria-label="Tiến trình lời nhắn" onChange={(event) => { if (audioRef.current) audioRef.current.currentTime = Number(event.target.value) }} /><span>{Math.floor(currentTime / 60)}:{String(Math.floor(currentTime % 60)).padStart(2, '0')}</span></div>{failed && <div className="audio-fallback"><p>File voice chưa sẵn sàng. Bạn vẫn có thể đọc lời nhắn và tiếp tục.</p><button className="text-action" type="button" onClick={onComplete}>Tiếp tục</button></div>}</motion.article></section>
}
