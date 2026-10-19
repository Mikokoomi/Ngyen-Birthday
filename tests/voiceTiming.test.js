import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { detectSpeechWindows, transcriptAtTime } from '../src/lib/voiceTiming.js'
import { voiceTranscript } from '../src/config/voiceTranscript.js'

test('detects separated speech and ignores silent start/end', () => {
  const samples = new Float32Array(3000)
  for (let i = 300; i < 900; i++) samples[i] = .2 * Math.sin(i)
  for (let i = 1700; i < 2400; i++) samples[i] = .1 * Math.sin(i)
  const windows = detectSpeechWindows([samples], 1000)
  assert.equal(windows.length, 2)
  assert.ok(windows[0].start > .2 && windows[0].end < 1)
  assert.ok(windows[1].start > 1.6 && windows[1].end < 2.5)
})
test('letters hold during silence and finish with the last spoken interval', () => {
  const transcript = [{ start: 0, end: 5, text: 'abcdefghij' }]
  const windows = [{ start: .5, end: 1.5 }, { start: 3, end: 4 }]
  assert.equal(transcriptAtTime(transcript, .2, windows), '')
  assert.equal(transcriptAtTime(transcript, 1.6, windows), 'abcde')
  assert.equal(transcriptAtTime(transcript, 2.9, windows), 'abcde')
  assert.equal(transcriptAtTime(transcript, 4.2, windows), 'abcdefghij')
})
test('preserves previous paragraphs in gaps and after ending, supports seeking', () => {
  const transcript = [{ start: 0, end: 1, text: 'Hello.' }, { start: 3, end: 4, text: 'Xin chào.' }]
  assert.equal(transcriptAtTime(transcript, 2), 'Hello.')
  assert.equal(transcriptAtTime(transcript, 5), 'Hello.\n\nXin chào.')
  assert.equal(transcriptAtTime(transcript, 0), '')
})
test('manual word cues override the energy approximation', () => {
  const transcript = [{ start: 0, end: 4, text: 'Hello, chúc mừng.', words: [{start: .3, text: 'Hello,'}, {start: 2, text: ' chúc'}, {start: 2.4, text: ' mừng.'}] }]
  assert.equal(transcriptAtTime(transcript, 1.7, []), 'Hello,')
  assert.equal(transcriptAtTime(transcript, 2.2, []), 'Hello, chúc')
})
test('silent tracks and empty input are safe', () => {
  assert.deepEqual(detectSpeechWindows([new Float32Array(500)], 1000), [])
  assert.deepEqual(detectSpeechWindows([], 16000), [])
  assert.equal(transcriptAtTime([], 1), '')
})

test('the shipped recording decodes as PCM and holds text through its silence', () => {
  const wav = readFileSync(new URL('../public/audio/letter.wav', import.meta.url))
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF')
  let rate, channels, pcm
  for (let offset = 12; offset + 8 <= wav.length;) {
    const kind = wav.toString('ascii', offset, offset + 4)
    const size = wav.readUInt32LE(offset + 4)
    const data = offset + 8
    if (kind === 'fmt ') {
      assert.equal(wav.readUInt16LE(data), 1)
      channels = wav.readUInt16LE(data + 2)
      rate = wav.readUInt32LE(data + 4)
      assert.equal(wav.readUInt16LE(data + 14), 16)
    }
    if (kind === 'data') pcm = wav.subarray(data, data + size)
    offset = data + size + size % 2
  }
  assert.equal(channels, 1)
  const samples = Float32Array.from({ length: pcm.length / 2 }, (_, i) => pcm.readInt16LE(i * 2) / 32768)
  const duration = samples.length / rate
  assert.ok(duration > 2.79 && duration < 2.8)
  const windows = detectSpeechWindows([samples], rate)
  assert.ok(windows.length > 0)
  assert.ok(windows[0].start > .5)
  assert.ok(windows.at(-1).end < 1.9)
  assert.equal(transcriptAtTime(voiceTranscript, .5, windows, duration), '')
  assert.equal(transcriptAtTime(voiceTranscript, 1.9, windows, duration), voiceTranscript[0].text)
  assert.equal(transcriptAtTime(voiceTranscript, 2.7, windows, duration), voiceTranscript[0].text)
})
