import { useEffect, useState } from 'react'

export function useAudioTranscript(audioRef, transcript) {
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(transcript.at(-1)?.end ?? 1)
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return undefined
    let frame = 0
    let lastTime = -1
    const update = () => { if (Math.abs(audio.currentTime - lastTime) < .04) return; lastTime = audio.currentTime; setCurrentTime(audio.currentTime) }
    const track = () => { update(); if (!audio.paused && !audio.ended) frame = requestAnimationFrame(track) }
    const startTracking = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(track) }
    const stopTracking = () => { cancelAnimationFrame(frame); update() }
    const updateDuration = () => { if (Number.isFinite(audio.duration)) setDuration(audio.duration) }
    audio.addEventListener('play', startTracking); audio.addEventListener('pause', stopTracking); audio.addEventListener('ended', stopTracking); audio.addEventListener('seeked', update); audio.addEventListener('loadedmetadata', updateDuration)
    return () => { cancelAnimationFrame(frame); audio.removeEventListener('play', startTracking); audio.removeEventListener('pause', stopTracking); audio.removeEventListener('ended', stopTracking); audio.removeEventListener('seeked', update); audio.removeEventListener('loadedmetadata', updateDuration) }
  }, [audioRef])
  const found = transcript.findIndex(({ start, end }) => currentTime >= start && currentTime < end)
  return { currentTime, duration, activeIndex: found < 0 ? 0 : found }
}
