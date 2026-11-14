import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { memories } from '../config/memories'
import { constellationPointById } from '../config/constellation'
import { ChibiStar } from '../components/experience/ChibiStar'
import { NightSky } from '../components/experience/NightSky'
import { useExperienceMotion } from '../hooks/useExperienceMotion'
import { skyPlacement } from '../lib/storyGeometry'
import { useStageSize } from '../hooks/useStageSize'

const albumMotion = {
  enter: ({ direction, reduced }) => ({ x: reduced ? 0 : `${direction * 105}%`, opacity: reduced ? 0 : 1 }),
  center: { x: '0%', opacity: 1 },
  leave: ({ direction, reduced }) => ({ x: reduced ? 0 : `${direction * -105}%`, opacity: reduced ? 0 : 1 }),
}

export function MemoryScene({ index, collected, direction = 1, onCollected, onPrevious, autoAdvance = true }) {
  const reduced = useExperienceMotion()
  const [stage,size] = useStageSize()
  const memory = memories[index]
  const sources = memory.images ?? [memory.image]
  const loaded = useRef(new Set())
  const currentIndex = useRef(index)
  const locked = useRef(false)
  const frame = useRef(null)
  const [loadedIndex, setLoadedIndex] = useState(-1)
  const [enteredIndex, setEnteredIndex] = useState(index)
  const [departure, setDeparture] = useState(null)
  const transitioning = enteredIndex !== index || !!departure
  useEffect(() => { currentIndex.current = index }, [index])

  useEffect(() => {
    const next = memories[index+1]
    if (!next) return
    const images = (next.images ?? [next.image]).map(source => {
      const image = new Image(); image.decoding = 'async'; image.src = source
      return image
    })
    return () => images.forEach(image => { image.onload = null; image.onerror = null })
  }, [index])

  const finish = useCallback((step = 1) => {
    if (locked.current || (step < 0 && (index === 0 || !onPrevious))) return
    locked.current = true
    if (step < 0) { onPrevious(index); return }
    if (index === memories.length-1 && !reduced && frame.current) {
      const image = frame.current.querySelector('img')
      const rect = image?.getBoundingClientRect()
      if (rect) {
        setDeparture({ image: memories[index].image, rect: { x:rect.x,y:rect.y,width:rect.width,height:rect.height }, target:skyPlacement(size.width,size.height,constellationPointById[`M${index+1}`]) })
        return
      }
    }
    onCollected(memories.length,index)
  }, [index, onCollected, onPrevious, reduced, size.width, size.height])

  useEffect(() => {
    if (!autoAdvance || loadedIndex !== index || enteredIndex !== index || departure) return
    const timer = setTimeout(() => finish(1),1500)
    return () => clearTimeout(timer)
  }, [autoAdvance, index, loadedIndex, enteredIndex, departure, finish])

  const settle = source => {
    loaded.current.add(source)
    if (sources.every(item => loaded.current.has(item))) setLoadedIndex(index)
  }

  return <section ref={stage} className="cinematic-scene memory-scene album-scene" aria-label={`Ký ức ${index+1} trên ${memories.length}`}>
    <NightSky />
    <div className="collected-sky" aria-hidden="true">{memories.slice(0,collected).map(item => {const point=skyPlacement(size.width,size.height,item.position);return <i key={item.id} style={{left:point.x,top:point.y}} />})}</div>
    <div className="memory-story album-story">
      <div className="memory-star-stage"><p className="scene-kicker">{memory.title}</p><span className="star-button memory-star" aria-hidden="true"><ChibiStar /></span></div>
      <div className="album-window" ref={frame}>
        <AnimatePresence initial={false} custom={{direction,reduced}} mode="sync">
          <motion.article key={index} className="memory-photo album-page" custom={{direction,reduced}} variants={albumMotion} initial="enter" animate="center" exit="leave" transition={{duration:reduced?.18:.6,ease:[.22,1,.36,1]}} style={{visibility:departure?'hidden':'visible'}}
            onAnimationComplete={() => { if(currentIndex.current === index) { locked.current=false; setEnteredIndex(index) } }}>
            {sources.length > 1 ? <div className="memory-photo-pair">{sources.map((source,i) => <img key={source} src={source} alt={`${memory.caption} — ảnh ${i+1}`} decoding="async" onLoad={() => settle(source)} onError={() => settle(source)} />)}</div>
              : <img className={`memory-${memory.orientation}`} src={memory.image} alt={memory.caption} decoding="async" onLoad={() => settle(memory.image)} onError={() => settle(memory.image)} />}
            <p>{memory.caption}</p>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
    {departure && <motion.div className="memory-sky-flight" style={{width:departure.rect.width,height:departure.rect.height}} initial={{x:departure.rect.x,y:departure.rect.y,scale:1,borderRadius:4}} animate={{x:departure.target.x-departure.rect.width/2,y:departure.target.y-departure.rect.height/2,scale:12/departure.rect.width,borderRadius:'50%'}} transition={{duration:1.15,ease:[.45,0,.2,1]}} onAnimationComplete={() => onCollected(memories.length,index)}><img src={departure.image} alt="" /></motion.div>}
    <nav className="memory-navigation" aria-label="Chuyển ký ức"><button className="memory-arrow" type="button" aria-label="Ký ức trước" disabled={index===0||transitioning||!onPrevious} onClick={() => finish(-1)}><ArrowLeft aria-hidden="true" /></button><button className="memory-arrow" type="button" aria-label="Ký ức tiếp theo" disabled={transitioning} onClick={() => finish(1)}><ArrowRight aria-hidden="true" /></button></nav>
    <div className="memory-progress" aria-label={`Đã xem ${collected} trong ${memories.length} ký ức`}>{memories.map((item,i) => <i key={item.id} className={i===index?'is-current':i<collected?'is-complete':''} />)}</div>
  </section>
}
