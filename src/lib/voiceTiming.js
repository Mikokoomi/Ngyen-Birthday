// Energy-based silence detection, NOT speech recognition. Explicit per-word
// cues in voiceTranscript take precedence when editorially exact sync is needed.
export function detectSpeechWindows(channels, sampleRate) {
  const hop = Math.max(1, Math.round(sampleRate * .02))
  const length = channels[0]?.length ?? 0
  const energy = []
  for (let offset = 0; offset < length; offset += hop) {
    let rms = 0
    for (const samples of channels) {
      let sum = 0
      const end = Math.min(offset + hop, length)
      for (let i = offset; i < end; i++) sum += samples[i] ** 2
      rms = Math.max(rms, Math.sqrt(sum / (end - offset)))
    }
    energy.push(rms)
  }
  const peak = energy.reduce((max, value) => Math.max(max, value), 0)
  if (peak < .0001) return []
  const sorted = [...energy].sort((a,b) => a-b)
  const floor = sorted[Math.floor(sorted.length * .15)] ?? 0
  const threshold = Math.max(.0003, peak * .06, Math.min(floor * 3, peak * .13))
  const windows = []
  for (let i = 0; i < energy.length; i++) {
    if (energy[i] < threshold) continue
    const start = Math.max(0, i * hop / sampleRate - .015)
    const end = Math.min(length / sampleRate, (i+1) * hop / sampleRate + .02)
    const previous = windows.at(-1)
    if (previous && start - previous.end <= .035) previous.end = end
    else windows.push({ start, end })
  }
  return windows.filter(window => window.end - window.start >= .06)
}

export function transcriptAtTime(transcript, time, windows = null, duration = Infinity) {
  const text = []
  for (const segment of transcript) {
    if (time < segment.start) break
    const end = Math.min(segment.end, duration)
    // Optional [{ start, end, text }] uses absolute audio seconds and preserves
    // punctuation/spacing exactly as supplied. Gaps hold the previous text.
    if (segment.words?.length) {
      text.push(segment.words.filter(word => time >= word.start).map(word => word.text).join(''))
      continue
    }
    if (time >= end) { text.push(segment.text); continue }
    const active = windows === null ? [{ start: segment.start, end }] : windows.map(w => ({ start: Math.max(w.start, segment.start), end: Math.min(w.end, end) })).filter(w => w.end > w.start)
    const total = active.reduce((sum, w) => sum + w.end - w.start, 0)
    const elapsed = active.reduce((sum, w) => sum + Math.max(0, Math.min(time, w.end) - w.start), 0)
    const characters = Array.from(segment.text)
    const count = total > 0 ? Math.floor(characters.length * Math.min(1, elapsed / total) + 1e-6) : 0
    text.push(characters.slice(0, count).join(''))
  }
  return text.filter(Boolean).join('\n\n')
}
