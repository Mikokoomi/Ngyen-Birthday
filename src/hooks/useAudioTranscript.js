import { useEffect, useState } from 'react'

export function useAudioTranscript(audioRef, transcript) {
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(transcript.at(-1)?.end ?? 1)
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return undefined
    const update = () => setCurrentTime(audio.currentTime)
    const updateDuration = () => { if (Number.isFinite(audio.duration)) setDuration(audio.duration) }
    audio.addEventListener('timeupdate', update); audio.addEventListener('seeked', update); audio.addEventListener('loadedmetadata', updateDuration)
    return () => { audio.removeEventListener('timeupdate', update); audio.removeEventListener('seeked', update); audio.removeEventListener('loadedmetadata', updateDuration) }
  }, [audioRef])
  const found = transcript.findIndex(({ start, end }) => currentTime >= start && currentTime < end)
  return { currentTime, duration, activeIndex: found < 0 ? 0 : found }
}
