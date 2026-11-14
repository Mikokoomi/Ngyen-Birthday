export const ExperienceState = Object.freeze({
  INTRO: 'INTRO', MEMORY: 'MEMORY', CONSTELLATION_REVEAL: 'CONSTELLATION_REVEAL',
  EMPTY_STAR: 'EMPTY_STAR', CAMERA_CAPTURE: 'CAMERA_CAPTURE',
  CONSTELLATION_COMPLETE: 'CONSTELLATION_COMPLETE', BIRTHDAY_REVEAL: 'BIRTHDAY_REVEAL', LIGHT_GATHER: 'LIGHT_GATHER',
  CAKE_SCENE: 'CAKE_SCENE', CANDLE_BLOW: 'CANDLE_BLOW', LETTER_READY: 'LETTER_READY',
  LETTER_OPEN: 'LETTER_OPEN', VOICE_MESSAGE: 'VOICE_MESSAGE', ENDING: 'ENDING',
})

export const initialExperience = { state: ExperienceState.INTRO, memoryIndex: 0, memoryDirection: 1, collectedMemories: 0, capturedImage: null }

export function experienceReducer(current, action) {
  switch (action.type) {
    case 'START_MEMORIES': return { ...current, state: ExperienceState.MEMORY }
    case 'COLLECT_MEMORY': {
      if (current.state !== ExperienceState.MEMORY || (action.index !== undefined && action.index !== current.memoryIndex)) return current
      const nextIndex = current.memoryIndex + 1
      const count = Math.max(current.collectedMemories, nextIndex)
      return nextIndex >= action.total
        ? { ...current, collectedMemories: count, state: ExperienceState.CONSTELLATION_REVEAL }
        : { ...current, collectedMemories: count, memoryIndex: nextIndex, memoryDirection: 1 }
    }
    case 'PREVIOUS_MEMORY':
      return current.state === ExperienceState.MEMORY && current.memoryIndex > 0 && action.index === current.memoryIndex
        ? { ...current, memoryIndex: current.memoryIndex - 1, memoryDirection: -1 }
        : current
    case 'SHOW_MISSING_STAR': return current.state === ExperienceState.CONSTELLATION_REVEAL ? { ...current, state: ExperienceState.EMPTY_STAR } : current
    case 'OPEN_CAMERA': return [ExperienceState.CONSTELLATION_REVEAL, ExperienceState.EMPTY_STAR].includes(current.state) ? { ...current, state: ExperienceState.CAMERA_CAPTURE } : current
    case 'COMPLETE_STAR': return { ...current, capturedImage: action.image ?? null, state: ExperienceState.CONSTELLATION_COMPLETE }
    case 'SHOW_BIRTHDAY': return { ...current, state: ExperienceState.BIRTHDAY_REVEAL }
    case 'GATHER_LIGHT': return current.state === ExperienceState.BIRTHDAY_REVEAL ? { ...current, state: ExperienceState.LIGHT_GATHER } : current
    case 'SHOW_CAKE': return current.state === ExperienceState.LIGHT_GATHER ? { ...current, state: ExperienceState.CAKE_SCENE } : current
    case 'READY_TO_BLOW': return { ...current, state: ExperienceState.CANDLE_BLOW }
    case 'CANDLE_BLOWN': return { ...current, state: ExperienceState.LETTER_READY }
    case 'OPEN_LETTER': return { ...current, state: ExperienceState.LETTER_OPEN }
    case 'PLAY_VOICE': return [ExperienceState.LETTER_OPEN, ExperienceState.VOICE_MESSAGE].includes(current.state) ? { ...current, state: ExperienceState.VOICE_MESSAGE } : current
    case 'FINISH': return { ...current, state: ExperienceState.ENDING }
    case 'RESTART': return initialExperience
    default: return current
  }
}
