import { useCallback, useEffect, useRef, useState } from 'react'
import { createMediaSession, mediaProblem, requestMedia, waitForCameraFrame } from '../lib/mediaDevices'

export function useCamera() {
  const videoRef = useRef(null)
  const pendingRef = useRef(null)
  const [session] = useState(createMediaSession)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [errorCode, setErrorCode] = useState('')
  const stop = useCallback(() => session.stop(), [session])

  const start = useCallback(async () => {
    if (pendingRef.current !== null && session.isCurrent(pendingRef.current)) return
    const id = session.begin()
    pendingRef.current = id
    setStatus('requesting'); setError(''); setErrorCode('')
    try {
      const stream = await requestMedia('video', { facingMode: { ideal: 'user' }, width: { ideal: 720 }, height: { ideal: 960 } })
      if (!session.own(id, () => stream.getTracks().forEach(track => track.stop()))) return
      const video = videoRef.current
      if (!video) { session.stop(); return }
      const controller = new AbortController()
      session.own(id, () => controller.abort())
      video.muted = true; video.playsInline = true; video.srcObject = stream
      session.own(id, () => { if (video.srcObject === stream) { video.pause(); video.srcObject = null } })
      const disconnected = () => {
        if (!session.isCurrent(id)) return
        const problem = mediaProblem({ name: 'DeviceEndedError' }, 'video')
        session.stop(); setStatus(problem.status); setError(problem.message); setErrorCode(problem.code)
      }
      stream.getVideoTracks().forEach(track => {
        track.addEventListener('ended', disconnected)
        session.own(id, () => track.removeEventListener('ended', disconnected))
      })
      // A granted permission is not a usable image: wait for actual video frames.
      await Promise.all([waitForCameraFrame(video, controller.signal), video.play()])
      if (session.isCurrent(id)) setStatus('ready')
    } catch (cause) {
      if (!session.isCurrent(id)) return
      const problem = mediaProblem(cause, 'video')
      session.stop(); setError(problem.message); setErrorCode(problem.code); setStatus(problem.status)
    } finally {
      if (pendingRef.current === id) pendingRef.current = null
    }
  }, [session])

  const capture = useCallback(() => {
    const video = videoRef.current
    if (!video?.videoWidth || !video.videoHeight || video.readyState < 2) return null
    try {
      const canvas = document.createElement('canvas')
      const side = Math.min(video.videoWidth, video.videoHeight)
      canvas.width = Math.min(720, side); canvas.height = canvas.width
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas unavailable')
      context.drawImage(video, (video.videoWidth - side) / 2, (video.videoHeight - side) / 2, side, side, 0, 0, canvas.width, canvas.height)
      return canvas.toDataURL('image/jpeg', .86)
    } catch {
      setError('Chưa chụp được ảnh. Hãy thử mở lại camera.'); setStatus('error')
      return null
    }
  }, [])

  useEffect(() => stop, [stop])
  return { videoRef, status, error, errorCode, start, stop, capture }
}
