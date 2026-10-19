import { Pause, Play, RotateCcw } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { birthdayConfig } from '../../config/birthdayConfig'
import { voiceTranscript } from '../../config/voiceTranscript'
import { useAudioTranscript } from '../../hooks/useAudioTranscript'
import { useVoiceTiming } from '../../hooks/useVoiceTiming'
import { transcriptAtTime } from '../../lib/voiceTiming'
import { NightSky } from '../experience/NightSky'
import { Envelope } from './Envelope'

export function LetterScene({ open, onOpen, onListen, onComplete }) {
  const audioRef = useRef(null)
  const alive = useRef(true)
  const didPlay = useRef(false)
  const listenRef = useRef(onListen)
  const [started, setStarted] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [finished, setFinished] = useState(false)
  const [failed, setFailed] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const timing = useVoiceTiming(birthdayConfig.voiceSource)
  const { currentTime, duration } = useAudioTranscript(audioRef, voiceTranscript)
  const visibleText = revealed ? transcriptAtTime(voiceTranscript, currentTime, timing.windows, duration) : ''
  const speaking = playing && (timing.windows === null || timing.windows.some(w => currentTime >= w.start && currentTime < w.end))

  useEffect(() => { listenRef.current = onListen }, [onListen])
  useEffect(() => {
    alive.current = true
    const audio = audioRef.current
    return () => { alive.current = false; audio?.pause() }
  }, [])
  useEffect(() => {
    if (!revealed || timing.status === 'loading' || didPlay.current) return
    didPlay.current = true
    const audio = audioRef.current
    audio.muted = false
    audio.currentTime = 0
    audio.play().then(() => { if (alive.current) listenRef.current() }).catch(() => { if (alive.current) setBlocked(true) })
  }, [revealed, timing.status])

  const openLetter = () => {
    if (started) return
    setStarted(true)
    onOpen()
    // Unlock the media element inside the tap for iOS, without audible audio.
    const audio = audioRef.current
    audio.muted = true
    audio.play().then(() => { if (!didPlay.current) { audio.pause(); audio.currentTime = 0 } }).catch(() => {})
  }
  const toggle = async () => {
    const audio = audioRef.current
    if (!audio.paused) { audio.pause(); return }
    if (finished) { audio.currentTime = 0; setFinished(false) }
    audio.muted = false
    try { await audio.play(); setBlocked(false); listenRef.current() } catch { setBlocked(true) }
  }

  return <section className={`cinematic-scene letter-scene${open || started ? ' is-open' : ''}`} aria-labelledby="letter-title">
    <NightSky quiet />
    <motion.div className="letter-focus" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .9 }}>
      <p className="scene-kicker">Một chút thương, gửi lại</p>
      <h2 id="letter-title">{started ? 'Chỉ dành riêng cho bạn.' : birthdayConfig.letterHint}</h2>
      <div className="envelope-interaction">
        <Envelope open={open || started} text={failed ? voiceTranscript.map(s => s.text).join('\n\n') : visibleText} writing={speaking} onRevealed={() => setRevealed(true)} />
        {!started && <button className="envelope-open-target" type="button" onClick={openLetter} aria-label="Mở phong thư và phát lời nhắn" />}
      </div>
      <audio ref={audioRef} src={birthdayConfig.voiceSource} preload="metadata"
        onPlay={() => { if (!audioRef.current.muted) setPlaying(true) }} onPause={() => setPlaying(false)}
        onEnded={() => { if (!audioRef.current.muted) { setPlaying(false); setFinished(true) } }} onError={() => setFailed(true)} />
      <div className="letter-footer">
      {!started && <p className="envelope-hint">Chạm để mở lời nhắn ♡</p>}
      {revealed && <motion.div className="letter-playback" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        {timing.status === 'loading' && <p role="status">Đang chuẩn bị lời nhắn…</p>}
        {!failed && timing.status !== 'loading' && <div className="letter-playback-row">
          <button className="audio-toggle" type="button" onClick={toggle} aria-label={finished ? 'Nghe lại lời nhắn' : playing ? 'Tạm dừng lời nhắn' : 'Phát lời nhắn'}>{finished ? <RotateCcw /> : playing ? <Pause /> : <Play />}</button>
          <input type="range" min="0" max={duration || 1} step=".02" value={Math.min(currentTime, duration || 1)} aria-label="Tiến trình lời nhắn" onChange={event => { audioRef.current.currentTime = Number(event.target.value); setFinished(false) }} />
          <span>{Math.floor(currentTime)}s / {Math.ceil(duration)}s</span>
        </div>}
        {blocked && <p role="status">Chạm nút phát để nghe lời nhắn.</p>}
        {timing.status === 'unavailable' && !failed && <p className="sync-note">Chưa phân tích được khoảng lặng; chữ đang theo mốc thời gian.</p>}
        {failed && <p role="alert">Không tải được ghi âm. Bạn vẫn có thể đọc lời nhắn.</p>}
        {(finished || failed) && <button className="text-action" type="button" onClick={onComplete}>Giữ lời nhắn trong tim <span aria-hidden="true">→</span></button>}
      </motion.div>}
      </div>
    </motion.div>
  </section>
}
