import { Camera, Check, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { birthdayConfig } from '../../config/birthdayConfig'
import { useCamera } from '../../hooks/useCamera'

export function CameraCapture({ onComplete }) {
  const { videoRef, status, error, start, stop, capture: captureFrame } = useCamera()
  const [image, setImage] = useState(null)
  useEffect(() => { if (!image) start() }, [image, start])
  const capture = () => { const result = captureFrame(); if (result) { stop(); setImage(result) } }
  const retry = () => setImage(null)
  const unavailable = ['denied', 'unsupported'].includes(status)
  return <section className="cinematic-scene camera-scene" aria-labelledby="camera-title"><motion.div className="camera-shell" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}><p className="scene-kicker">Ngôi sao cuối cùng</p><h2 id="camera-title">{birthdayConfig.cameraPrompt}</h2><div className={`camera-viewport${image ? ' is-reviewing' : ''}`}>{image ? <motion.img src={image} alt="Ảnh vừa chụp" initial={{ opacity: 0, scale: 1.025 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .32 }} /> : <video ref={videoRef} muted playsInline />}{status === 'requesting' && <p>Đang mở camera…</p>}{unavailable && !image && <div className="camera-fallback"><Camera aria-hidden="true" /><p>Không sao, mình để dành ngôi sao này cho hôm nay.</p><small>{error}</small></div>}</div>{image ? <motion.div className="capture-review-actions" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .12, duration: .35 }}><button type="button" className="capture-review-button is-retry" onClick={retry} aria-label="Không giữ ảnh, chụp lại" title="Chụp lại"><X aria-hidden="true" /></button><button type="button" className="capture-review-button is-keep" onClick={() => onComplete(image)} aria-label="Giữ ảnh này" title="Giữ ảnh"><Check aria-hidden="true" /></button></motion.div> : <div className="action-row"><button type="button" className="secondary-action" onClick={() => { stop(); onComplete(null) }}><X /> Bỏ qua</button><button type="button" className="capture-button" disabled={status !== 'ready'} onClick={capture} aria-label="Chụp ảnh"><span /></button>{unavailable ? <button type="button" className="primary-action" onClick={() => onComplete(null)}>Tiếp tục</button> : <span className="action-spacer" />}</div>}</motion.div></section>
}
