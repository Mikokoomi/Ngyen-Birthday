import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useState } from 'react'
import { Scene } from './constants/scenes'
import { MemoryScene } from './scenes/MemoryScene'
import { VaultScene } from './scenes/VaultScene'

function App() {
  const [activeScene, setActiveScene] = useState(Scene.VAULT)
  const enterMemoryUniverse = useCallback(() => setActiveScene(Scene.MEMORIES), [])

  return (
    <main className="experience-shell">
      <AnimatePresence mode="wait">
        {activeScene === Scene.VAULT ? (
          <motion.div key={Scene.VAULT} className="scene-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.025 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
            <VaultScene onComplete={enterMemoryUniverse} />
          </motion.div>
        ) : (
          <motion.div key={Scene.MEMORIES} className="scene-layer" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>
            <MemoryScene />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}

export default App
