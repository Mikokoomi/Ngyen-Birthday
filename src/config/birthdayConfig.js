export const birthdayConfig = {
  name: 'Ngọc Yến',
  introText: 'Có vài điều mình muốn giữ lại trên bầu trời này.',
  missingStarText: 'Nhưng hình như vẫn còn thiếu một ngôi sao.',
  finalStarText: 'Có lẽ ngôi sao này nên là hôm nay.',
  cameraPrompt: 'Giữ lại khoảnh khắc này nhé?',
  birthdayTitle: 'Chúc mừng sinh nhật',
  cakeWishText: 'Ước một điều đi.',
  cakeBlowText: 'Rồi thổi nến nhé.',
  letterHint: 'Còn một thứ nữa.',
  finalText: 'Happy Birthday, Ngọc Yến ✦',
  // Short sample normalized to PCM so playback and silence analysis share an
  // identical timeline on Safari/Chromium; keep the original M4A as the master.
  voiceSource: '/audio/letter.wav',
}

// Kept for the reusable legacy Vault scene.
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
