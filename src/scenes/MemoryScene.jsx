import { motion } from 'motion/react'

export function MemoryScene() {
  return <section className="memory-scene" aria-labelledby="memory-title"><div className="memory-stars" /><motion.div className="memory-copy" initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25, duration: 0.9 }}><p>Scene 02 · coming next</p><h2 id="memory-title">Memory Universe</h2><span>Một bầu trời đầy những điều đáng nhớ.</span></motion.div></section>
}
