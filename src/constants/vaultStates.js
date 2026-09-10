export const VaultState = Object.freeze({
  LOCKED: 'locked',
  ENTERING: 'entering',
  INVALID: 'invalid',
  VALIDATING: 'validating',
  UNLOCKING: 'unlocking',
  OPENING: 'opening',
  OPENED: 'opened',
})

export const isKeypadLocked = (state) => [VaultState.VALIDATING, VaultState.UNLOCKING, VaultState.OPENING, VaultState.OPENED].includes(state)
