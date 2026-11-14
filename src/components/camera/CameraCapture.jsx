import { Camera, Check, RefreshCw, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { birthdayConfig } from '../../config/birthdayConfig'
import { useCamera } from '../../hooks/useCamera'

export function CameraCapture({ onComplete }) {
  const { videoRef, status, error, errorCode, start, stop, capture: captureFrame } = useCamera()
  const [image, setImage] = useState(null)
  const viewport = useRef(null)
  const keep = () => {
    const rect=viewport.current?.getBoundingClientRect()
    onComplete(image,rect?{x:rect.x,y:rect.y,width:rect.width,height:rect.height}:null)
  }
  useEffect(() => {
    if (image) return undefined
    // StrictMode cancels its first mount before this task runs: one request only.
    const task = setTimeout(start, 0)
    return () => { clearTimeout(task); stop() }
  }, [image, start, stop])
  const capture = () => { const result = captureFrame(); if (result) { stop(); setImage(result) } }
  const unavailable = !['idle', 'requesting', 'ready'].includes(status)
  return <section className="cinematic-scene camera-scene" aria-labelledby="camera-title" data-camera-status={status} data-media-error={errorCode}>
    <div className="camera-shell">
      <p className="scene-kicker">Ngôi sao cuối cùng</p>
      <h2 id="camera-title">{birthdayConfig.cameraPrompt}</h2>
      <div ref={viewport} className={`camera-viewport${image ? ' is-reviewing' : ''}`}>
        {image ? <motion.img src={image} alt="Ảnh vừa chụp" initial={{ opacity: 0, scale: 1.025 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .32 }} /> : <video ref={videoRef} muted autoPlay playsInline webkit-playsinline="true" aria-label="Hình ảnh từ camera trước" />}
        {!image && status === 'requesting' && <p role="status">Đang mở camera…</p>}
        {unavailable && !image && <div className="camera-fallback"><Camera aria-hidden="true" /><p role="alert">{error}</p><button className="primary-action" type="button" onClick={start}><RefreshCw size={16} /> Thử lại camera</button></div>}
      </div>
      {image ? <motion.div className="capture-review-actions" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .12, duration: .35 }}>
        <button type="button" className="capture-review-button is-retry" onClick={() => setImage(null)} aria-label="Không giữ ảnh, chụp lại"><X aria-hidden="true" /></button>
        <button type="button" className="capture-review-button is-keep" onClick={keep} aria-label="Giữ ảnh này"><Check aria-hidden="true" /></button>
      </motion.div> : <div className="action-row">
        <button type="button" className="capture-button" disabled={status !== 'ready'} onClick={capture} aria-label="Chụp ảnh"><span /></button>
        {status === 'idle' && <button type="button" className="secondary-action" onClick={start}>Bật camera</button>}
      </div>}
    </div>
  </section>
}
