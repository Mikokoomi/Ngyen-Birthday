import { motion } from 'motion/react'
import { BIRTHDAY_CONFIG } from '../../config/birthdayConfig'
import { VaultState } from '../../constants/vaultStates'

const stateCopy = {
  [VaultState.LOCKED]: '__ / __',
  [VaultState.INVALID]: 'ERROR',
  [VaultState.VALIDATING]: 'CHECK',
  [VaultState.UNLOCKING]: 'OPEN',
  [VaultState.OPENING]: 'OPENING',
  [VaultState.OPENED]: 'OPEN',
}

export function VaultDisplay({ value, state }) {
  const slots = BIRTHDAY_CONFIG.displayFormat(value.padEnd(4, '_'))
  const transientState = [VaultState.INVALID, VaultState.VALIDATING, VaultState.UNLOCKING, VaultState.OPENING, VaultState.OPENED].includes(state)
  const content = transientState ? stateCopy[state] : slots
  const displayState = state === VaultState.INVALID ? 'invalid' : state === VaultState.VALIDATING ? 'validating' : [VaultState.UNLOCKING, VaultState.OPENING, VaultState.OPENED].includes(state) ? 'unlocked' : 'default'

  return (
    <div className="vault-display-shell">
      <span className="vault-display-caption">{state === VaultState.LOCKED ? 'ENTER CODE' : 'ACCESS'}</span>
      <motion.output key={`${state}-${content}`} className="vault-display" data-status={displayState} aria-live="polite" initial={{ opacity: 0.45 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }}>{content}</motion.output>
      <span className="vault-status-indicator" data-status={displayState} aria-hidden="true" />
    </div>
  )
}
