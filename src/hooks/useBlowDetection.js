import { useCallback, useEffect, useRef, useState } from 'react'
import { createMediaSession, mediaProblem, requestMedia } from '../lib/mediaDevices'
import { createBlowDetector } from '../lib/blowDetector'

export function useBlowDetection(onBlow) {
  const [session] = useState(createMediaSession)
  const pendingRef = useRef(null)
  const blowRef = useRef(onBlow)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [errorCode, setErrorCode] = useState('')
  const [level, setLevel] = useState(0)
  useEffect(() => { blowRef.current = onBlow }, [onBlow])
  const stop = useCallback(() => session.stop(), [session])

  const start = useCallback(async () => {
    if (pendingRef.current !== null && session.isCurrent(pendingRef.current)) return
    const id = session.begin()
    pendingRef.current = id
    setStatus('requesting'); setError(''); setErrorCode(''); setLevel(0)
    const fail = cause => {
      if (!session.isCurrent(id)) return
      const problem = mediaProblem(cause, 'audio')
      session.stop(); setStatus(problem.status); setError(problem.message); setErrorCode(problem.code); setLevel(0)
    }
    try {
      const Context = window.AudioContext || window.webkitAudioContext
      if (!Context) throw new DOMException('Web Audio unavailable', 'NotSupportedError')
      // Create/resume within the button tap, before awaiting the device prompt.
      const context = new Context()
      session.own(id, () => { if (context.state !== 'closed') void context.close().catch(() => {}) })
      const resuming = context.resume()
      void resuming.catch(() => {})
      const stream = await requestMedia('audio', { echoCancellation: false, noiseSuppression: false, autoGainControl: false })
      if (!session.own(id, () => stream.getTracks().forEach(track => track.stop()))) return
      if (context.state !== 'running') {
        let timeout
        try {
          await Promise.race([resuming, new Promise((_, reject) => { timeout = setTimeout(() => reject(new DOMException('Tap to resume', 'AudioSuspendedError')), 2000) })])
        } finally { clearTimeout(timeout) }
      }
      if (!session.isCurrent(id)) return
      if (context.state !== 'running') throw new DOMException('Tap to resume', 'AudioSuspendedError')
      const analyser = context.createAnalyser()
      analyser.fftSize = 1024
      const source = context.createMediaStreamSource(stream)
      const silent = context.createGain()
      silent.gain.value = 0
      source.connect(analyser); analyser.connect(silent); silent.connect(context.destination)
      session.own(id, () => { source.disconnect(); analyser.disconnect(); silent.disconnect() })
      const disconnected = () => fail({ name: 'DeviceEndedError' })
      stream.getAudioTracks().forEach(track => {
        track.addEventListener('ended', disconnected)
        session.own(id, () => track.removeEventListener('ended', disconnected))
      })
      const samples = new Float32Array(analyser.fftSize)
      const detect = createBlowDetector()
      let frame = 0, lastUiUpdate = -Infinity
      session.own(id, () => cancelAnimationFrame(frame))
      const monitor = now => {
        if (!session.isCurrent(id)) return
        if (document.hidden) { frame = requestAnimationFrame(monitor); return }
        if (context.state !== 'running') { fail({ name: 'AudioSuspendedError' }); return }
        analyser.getFloatTimeDomainData(samples)
        const reading = detect(samples, now)
        if (reading.detected) {
          session.stop(); setStatus('detected'); setLevel(0); blowRef.current(); return
        }
        if (now - lastUiUpdate >= 100) {
          lastUiUpdate = now
          setLevel(reading.level)
          setStatus(reading.calibrating ? 'calibrating' : 'listening')
        }
        frame = requestAnimationFrame(monitor)
      }
      setStatus('calibrating'); frame = requestAnimationFrame(monitor)
    } catch (cause) { fail(cause) }
    finally { if (pendingRef.current === id) pendingRef.current = null }
  }, [session])
  useEffect(() => stop, [stop])
  return { status, error, errorCode, level, start, stop }
}
