// Calibrate ambient noise first. Sustained breath is much quieter on some mics
// than the old fixed .115 RMS threshold. Ignore isolated clicks / short spikes.
export function createBlowDetector() {
  let startedAt = null
  let noise = 0
  let frames = 0
  let aboveSince = null
  let previousTime = null
  return (samples, now) => {
    let energy = 0
    for (const sample of samples) energy += sample * sample
    const rms = Math.sqrt(energy / Math.max(1, samples.length))
    startedAt ??= now
    const calibrating = now - startedAt < 650
    if (calibrating) { noise += (rms - noise) / ++frames; aboveSince = null }
    // Do not count time spent in a background tab as sustained breath.
    if (previousTime !== null && now - previousTime > 150) aboveSince = null
    previousTime = now
    const threshold = Math.max(.018, Math.min(.12, noise * 2.8 + .01))
    if (!calibrating) {
      if (rms >= threshold) aboveSince ??= now
      else { aboveSince = null; noise = noise * .99 + rms * .01 }
    }
    return { calibrating, level: Math.min(1, rms / threshold), detected: aboveSince !== null && now - aboveSince >= 240 }
  }
}
