import { useEffect, useState } from 'react'
import { detectSpeechWindows } from '../lib/voiceTiming'

const cache = new Map()
const pending = new Map()
async function analyze(source) {
  const response = await fetch(source)
  if (!response.ok) throw new Error(`Audio HTTP ${response.status}`)
  const bytes = await response.arrayBuffer()
  // Offline decoding requires no microphone and never sends the recording out.
  const Context = window.OfflineAudioContext || window.webkitOfflineAudioContext
  if (!Context) throw new Error('Offline decoding unavailable')
  const context = new Context(1, 1, 16000)
  const buffer = await context.decodeAudioData(bytes)
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i))
  return { windows: detectSpeechWindows(channels, buffer.sampleRate), duration: buffer.duration, status: 'ready' }
}

export function useVoiceTiming(source) {
  const [timing, setTiming] = useState(() => cache.get(source) ?? { windows: null, status: 'loading' })
  useEffect(() => {
    let alive = true
    // Share in-flight analysis across StrictMode remounts; one fetch/decode only.
    if (!cache.has(source) && !pending.has(source)) pending.set(source, analyze(source))
    const task = cache.has(source) ? Promise.resolve(cache.get(source)) : pending.get(source)
    task.then(result => { cache.set(source, result); if (alive) setTiming(result) }).catch(error => {
      if (alive && error.name !== 'AbortError') setTiming({ windows: null, status: 'unavailable', reason: error.message })
    }).finally(() => pending.delete(source))
    return () => { alive = false }
  }, [source])
  return timing
}
