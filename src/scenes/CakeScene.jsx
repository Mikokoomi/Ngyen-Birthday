import { Mic, Wind } from 'lucide-react'
import { motion } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { Cake } from '../components/cake/Cake'
import { birthdayConfig } from '../config/birthdayConfig'
import { useBlowDetection } from '../hooks/useBlowDetection'

export function CakeScene({ readyToBlow, onReady, onBlown }) {
  const [blown, setBlown] = useState(false), [showFallback, setShowFallback] = useState(false)
  const finish = useCallback(() => { if (blown) return; setBlown(true); window.setTimeout(onBlown, 1050) }, [blown, onBlown])
  const microphone = useBlowDetection(finish)
  useEffect(() => { if (!readyToBlow) return undefined; const timer = setTimeout(() => setShowFallback(true), 5500); return () => clearTimeout(timer) }, [readyToBlow])
  return <section className="cinematic-scene cake-scene" aria-labelledby="cake-title"><div className="cake-spotlight" aria-hidden="true" /><motion.div className="cake-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><p className="scene-kicker">Một điều ước</p><h2 id="cake-title">{readyToBlow ? birthdayConfig.cakeBlowText : birthdayConfig.cakeWishText}</h2></motion.div><Cake blown={blown} />{!readyToBlow ? <button className="text-action cake-ready" type="button" onClick={onReady}>Mình đã ước xong</button> : <div className="blow-controls">{microphone.status === 'idle' && <button className="primary-action" type="button" onClick={microphone.start}><Mic /> Dùng microphone</button>}{microphone.status === 'requesting' && <p>Đang xin quyền microphone…</p>}{microphone.status === 'listening' && <p className="listening"><i /> Đang lắng nghe hơi thổi…</p>}{['denied', 'unsupported'].includes(microphone.status) && <p>Microphone không khả dụng — bạn vẫn có thể tiếp tục.</p>}{(showFallback || ['denied', 'unsupported'].includes(microphone.status)) && !blown && <button className="secondary-action tap-to-blow" type="button" onClick={finish}><Wind /> Chạm để thổi nến</button>}</div>}</section>
}
