import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { memories } from '../config/memories'
import { NightSky } from '../components/experience/NightSky'

export function MemoryScene({ index, collected, onCollected }) {
  const [opened, setOpened] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const memory = memories[index]
  const finish = () => { if (leaving) return; setLeaving(true); window.setTimeout(() => onCollected(memories.length), 680) }
  return <section className="cinematic-scene memory-scene" aria-label={`Ký ức ${index + 1} trên ${memories.length}`}><NightSky /><div className="collected-sky" aria-hidden="true">{memories.slice(0, collected).map((item) => <i key={item.id} style={{ left: `${item.position.x * 100}%`, top: `${item.position.y * 100}%` }} />)}</div><AnimatePresence mode="wait">{!opened ? <motion.div key="star" className="memory-star-stage" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.9 }} transition={{ duration: .75 }}><p className="scene-kicker">Ký ức {String(index + 1).padStart(2, '0')}</p><button className="star-button memory-star" type="button" onClick={() => setOpened(true)} aria-label={`Mở ký ức ${index + 1}`}><span /></button><p className="quiet-hint">Có một điều đang sáng lên.</p></motion.div> : <motion.article key="photo" className="memory-photo" initial={{ opacity: 0, scale: .76 }} animate={leaving ? { opacity: 0, scale: .06, x: '-28vw', y: '-30vh' } : { opacity: 1, scale: 1 }} transition={{ duration: leaving ? .68 : .9, ease: [0.22, 1, 0.36, 1] }}><img src={memory.image} alt="Kỷ niệm có thể thay bằng ảnh cá nhân" loading="eager" /><p>{memory.caption}</p><button className="text-action" type="button" onClick={finish}>Giữ lại trên bầu trời <span aria-hidden="true">→</span></button></motion.article>}</AnimatePresence><div className="memory-progress" aria-label={`Đã xem ${collected} trong ${memories.length} ký ức`}>{memories.map((item, itemIndex) => <i key={item.id} className={itemIndex < collected ? 'is-complete' : itemIndex === index ? 'is-current' : ''} />)}</div></section>
}
