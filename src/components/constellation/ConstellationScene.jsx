import { ChibiStar } from '../experience/ChibiStar'
import { meteorAngle, meteorSlope } from '../../config/meteors'
import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { constellationHitArea } from '../../lib/constellationHitArea'
import { useStageSize } from '../../hooks/useStageSize'
import { X } from 'lucide-react'
import { constellationEdges, constellationPath, constellationPoints } from '../../config/constellation'
import { memories } from '../../config/memories'
import { useExperienceMotion } from '../../hooks/useExperienceMotion'

const captionTop = Math.max(...constellationPoints.map(point => point.y)) * 100

export function ConstellationScene({ mode, capturedImage, onReady, onMissingStar, onComplete, stagedReveal = false, starsAlreadyVisible = false }) {
  const reduced = useExperienceMotion()
  const [chartRef,chartSize]=useStageSize()
  const activeButton=useRef(null)
  const closeMemory=()=>{setSelected(null);activeButton.current?.focus()}
  const [visibleStars,setVisibleStars]=useState(0)
  const starStep=.55
  const starRevealDuration=constellationPoints.length*starStep
  useEffect(()=>{
    const timers=constellationPoints.map((_,index)=>setTimeout(()=>setVisibleStars(index+1),index*starStep*1000))
    return ()=>timers.forEach(clearTimeout)
  },[])
  const complete = mode === 'complete'
  const [departing,setDeparting] = useState(false)
  const [selected,setSelected] = useState(null)
  const [spark,setSpark] = useState(null)
  const arrangementDelay = complete && stagedReveal && !starsAlreadyVisible ? starRevealDuration : 0
  const arrangementDuration = reduced ? 2.2 : 3.8
  const lineStart = arrangementDelay + arrangementDuration + .65
  const chartPoints = complete ? constellationPoints : constellationPoints.map(point => ({ ...point, ...point.scattered }))
  const lineDuration = reduced ? .25 : .9
  const linesFinish = lineStart + lineDuration
  const departureDuration = reduced ? .3 : 1.9
  useEffect(() => {
    if (selected !== null) return
    if (mode === 'reveal' && onReady) {
      const timer=setTimeout(onReady,starRevealDuration*1000)
      return () => clearTimeout(timer)
    }
    if (complete && !departing) {
      const timer=setTimeout(() => setDeparting(true),(linesFinish+1.25)*1000)
      return () => clearTimeout(timer)
    }
  },[mode,complete,departing,selected,onReady,linesFinish,starRevealDuration])
  useEffect(() => {
    if (!departing || !onComplete) return
    const timer=setTimeout(onComplete,departureDuration*1000)
    return () => clearTimeout(timer)
  },[departing,departureDuration,onComplete])
  useEffect(() => {
    if (selected === null) return
    const close = e => { if(e.key==='Escape') closeMemory() }
    window.addEventListener('keydown',close)
    return () => window.removeEventListener('keydown',close)
  },[selected])
  useEffect(()=>{
    if(!spark) return
    const timer=setTimeout(()=>setSpark(null),800)
    return ()=>clearTimeout(timer)
  },[spark])
  const activate = point => {
    if(point.missing) {
      if(complete && capturedImage) setSelected('capture')
      else onMissingStar?.()
    } else if(point.mapMemory) setSelected(point.id)
    else if(point.decorative) setSpark(point.id)
    else setSelected(point.memoryIndex)
  }
  function starPosition(point, index) {
    const { x, y, scattered } = point
    const bend = reduced ? 0 : index % 2 ? .24 : -.24
    return {
      left: scattered.x * 100 + '%',
      top: scattered.y * 100 + '%',
      '--star-mid-x': ((scattered.x+x)/2 + (y-scattered.y)*bend)*100 + '%',
      '--star-mid-y': ((scattered.y+y)/2 - (x-scattered.x)*bend)*100 + '%',
      '--star-end-x': x*100 + '%',
      '--star-end-y': y*100 + '%',
      '--star-delay': arrangementDelay + 's',
      '--star-duration': arrangementDuration + 's',
      clipPath: point.missing ? 'none' : constellationHitArea(chartPoints[index],chartPoints,chartSize.width),
    }
  }
  const memory = typeof selected === 'number' ? memories[selected] : constellationPoints.find(point=>point.id===selected)?.mapMemory ?? null
  return <section className={`cinematic-scene constellation-scene reference-constellation is-${mode}`} aria-label="Chòm sao Nhân Mã">
    <div ref={chartRef} className="reference-chart">
      <svg className="reference-artwork constellation-chart-lines" viewBox="0 0 100 100" aria-hidden="true">
        <motion.g initial={{opacity:0}} animate={{opacity:complete&&!departing?1:0}}
          transition={{delay:complete&&!departing?lineStart:0,duration:departing?.3:lineDuration}}>
          {constellationEdges.map(edge=><path key={edge.from+edge.to} d={constellationPath(edge)}/>)}
        </motion.g>
      </svg>
      {complete && <motion.div className="constellation-caption"
        style={{ top: `calc(${captionTop}% + 20px)` }}
        initial={{ opacity: 0 }} animate={{ opacity: departing ? 0 : 1 }}
        transition={{ delay: departing ? 0 : linesFinish, duration: .25 }}>
        <span aria-hidden="true">♐️</span>
        <span>SAGITTARIUS</span>
      </motion.div>}
      {departing && !reduced && constellationPoints.map((point,index)=>{
        const travel=35+index*3
        return <motion.span key={point.id} aria-hidden="true" className="constellation-launch"
          style={{left:`${point.x*100}%`,top:`${point.y*100}%`,'--meteor-angle':`${-meteorAngle}deg`}}
          initial={{x:0,y:0,opacity:0}} animate={{x:`-${travel}vmin`,y:`${travel*meteorSlope}vmin`,opacity:[0,1,0]}}
          transition={{delay:index*.06,duration:1.35,ease:'easeIn'}}><i /></motion.span>
      })}
      {constellationPoints.map((point,index)=><motion.button key={point.id} initial={{opacity:0}} animate={{opacity:index<visibleStars&&!departing?1:0}} transition={{delay:departing&&!reduced?index*.06:0,duration:departing?.22:.45,ease:'easeOut'}} disabled={departing||index>=visibleStars} type="button" data-star-id={point.id} className={`reference-hotspot${complete&&!point.missing?' is-arranging':''}${point.missing?' reference-camera':''}${point.missing&&!complete?' is-inviting':''}${spark===point.id?' is-sparkling':''}`} style={starPosition(point,index)} aria-label={point.missing?'Ngôi sao chụp ảnh':point.mapMemory?`Xem kỷ niệm ${point.mapMemory.title}`:point.decorative?`Ngôi sao trang trí ${point.id.slice(1)}`:`Xem kỷ niệm ${memories[point.memoryIndex].title}`} onClick={event=>{activeButton.current=event.currentTarget;activate(point)}}><motion.span className="reference-chibi" initial={{opacity:1}} animate={point.missing?{opacity:[.5,1,.5],scale:reduced?1:[1,1.12,1]}:{opacity:1}} transition={point.missing?{duration:1.5,repeat:Infinity,ease:'easeInOut'}:{duration:.3}}><ChibiStar /></motion.span></motion.button>)}
    </div>
    {selected!==null && <div className="chart-memory-backdrop" onClick={closeMemory}><div className="chart-memory-card" role="dialog" aria-modal="true" onKeyDown={e=>{if(e.key==='Tab'){e.preventDefault();e.currentTarget.querySelector('button')?.focus()}}} aria-label={memory?`Kỷ niệm ${memory.title}`:'Ảnh kỷ niệm cuối'} onClick={e=>e.stopPropagation()}>
      <button autoFocus className="chart-memory-close" aria-label="Đóng kỷ niệm" onClick={closeMemory}><X/></button>
      {memory ? <><h2>{memory.title}</h2><div className={`chart-memory-images${memory.images?' is-pair':''}`}>{(memory.images??[memory.image]).map(src=><img key={src} src={src} alt={memory.caption}/>)}</div><p>{memory.caption}</p></> : <img className="chart-captured" src={capturedImage} alt="Ảnh kỷ niệm cuối"/>}
    </div></div>}
  </section>
}
