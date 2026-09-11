export const ExperienceState = Object.freeze({
  INTRO: 'INTRO', MEMORY: 'MEMORY', CONSTELLATION_REVEAL: 'CONSTELLATION_REVEAL',
  EMPTY_STAR: 'EMPTY_STAR', CAMERA_CAPTURE: 'CAMERA_CAPTURE',
  CONSTELLATION_COMPLETE: 'CONSTELLATION_COMPLETE', BIRTHDAY_REVEAL: 'BIRTHDAY_REVEAL',
  CAKE_SCENE: 'CAKE_SCENE', CANDLE_BLOW: 'CANDLE_BLOW', LETTER_READY: 'LETTER_READY',
  LETTER_OPEN: 'LETTER_OPEN', VOICE_MESSAGE: 'VOICE_MESSAGE', ENDING: 'ENDING',
})

export const initialExperience = { state: ExperienceState.INTRO, memoryIndex: 0, collectedMemories: 0, capturedImage: null }

export function experienceReducer(current, action) {
  switch (action.type) {
    case 'START_MEMORIES': return { ...current, state: ExperienceState.MEMORY }
    case 'COLLECT_MEMORY': {
      const count = current.collectedMemories + 1
      return count >= action.total
        ? { ...current, collectedMemories: count, state: ExperienceState.CONSTELLATION_REVEAL }
        : { ...current, collectedMemories: count, memoryIndex: current.memoryIndex + 1 }
    }
    case 'SHOW_MISSING_STAR': return { ...current, state: ExperienceState.EMPTY_STAR }
    case 'OPEN_CAMERA': return { ...current, state: ExperienceState.CAMERA_CAPTURE }
    case 'COMPLETE_STAR': return { ...current, capturedImage: action.image ?? null, state: ExperienceState.CONSTELLATION_COMPLETE }
    case 'SHOW_BIRTHDAY': return { ...current, state: ExperienceState.BIRTHDAY_REVEAL }
    case 'SHOW_CAKE': return { ...current, state: ExperienceState.CAKE_SCENE }
    case 'READY_TO_BLOW': return { ...current, state: ExperienceState.CANDLE_BLOW }
    case 'CANDLE_BLOWN': return { ...current, state: ExperienceState.LETTER_READY }
    case 'OPEN_LETTER': return { ...current, state: ExperienceState.LETTER_OPEN }
    case 'PLAY_VOICE': return { ...current, state: ExperienceState.VOICE_MESSAGE }
    case 'FINISH': return { ...current, state: ExperienceState.ENDING }
    case 'RESTART': return initialExperience
    default: return current
  }
}
