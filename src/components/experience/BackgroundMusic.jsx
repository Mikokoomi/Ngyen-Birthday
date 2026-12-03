import { useEffect, useRef } from 'react'
import { startBackgroundMusic } from '../../lib/backgroundMusic'

export function BackgroundMusic() {
  const audio = useRef(null)
  useEffect(() => startBackgroundMusic(audio.current), [])
  return <audio ref={audio} data-background-music src="/audio/moonlight.mp3" loop preload="auto" hidden aria-hidden="true" />
}
