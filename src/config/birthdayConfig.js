export const BIRTHDAY_CONFIG = {
  code: '2711',
  displayFormat: (value) => `${value.slice(0, 2)} / ${value.slice(2, 4)}`,
  openedHoldMs: 1250,
}

export const VAULT_TIMING = {
  validation: 0.56,
  boltRetraction: 0.38,
  handleTurn: 0.48,
  releasePause: 0.2,
  doorRelease: 0.16,
  doorOpening: 1.45,
}

export const AUDIO_CUES = {
  keypad: 'keypad-click',
  unlock: 'lock-release',
  opening: 'vault-opening',
}
