import { useCallback, useEffect, useRef, useState } from 'react'

export function useBlowDetection(onBlow) {
  const resources = useRef({ stream: null, context: null, raf: 0 })
  const [status, setStatus] = useState('idle')
  const stop = useCallback(() => {
    cancelAnimationFrame(resources.current.raf)
    resources.current.stream?.getTracks().forEach((track) => track.stop())
    resources.current.context?.close().catch(() => {})
    resources.current = { stream: null, context: null, raf: 0 }
  }, [])
  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) return setStatus('unsupported')
    setStatus('requesting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      const AudioContext = window.AudioContext || window.webkitAudioContext
      const context = new AudioContext()
      const analyser = context.createAnalyser(); analyser.fftSize = 1024
      context.createMediaStreamSource(stream).connect(analyser)
      const samples = new Float32Array(analyser.fftSize)
      resources.current = { stream, context, raf: 0 }
      let aboveSince = 0
      const monitor = (now) => {
        analyser.getFloatTimeDomainData(samples)
        const rms = Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length)
        if (rms > 0.115) aboveSince ||= now; else aboveSince = 0
        if (aboveSince && now - aboveSince > 210) { stop(); setStatus('detected'); onBlow(); return }
        resources.current.raf = requestAnimationFrame(monitor)
      }
      setStatus('listening'); resources.current.raf = requestAnimationFrame(monitor)
    } catch { setStatus('denied'); stop() }
  }, [onBlow, stop])
  useEffect(() => stop, [stop])
  return { status, start, stop }
}
