import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createMediaSession, mediaProblem, requestMedia, waitForCameraFrame } from '../src/lib/mediaDevices.js'
import { createBlowDetector } from '../src/lib/blowDetector.js'

test('late streams from a cancelled request are stopped without killing the new stream', () => {
  const session = createMediaSession()
  const first = session.begin()
  const second = session.begin()
  let firstStopped = false, secondStopped = false
  assert.equal(session.own(first, () => { firstStopped = true }), false)
  assert.equal(session.own(second, () => { secondStopped = true }), true)
  assert.equal(firstStopped, true)
  assert.equal(secondStopped, false)
  assert.equal(session.isCurrent(first), false)
  session.stop()
  assert.equal(secondStopped, true)
  assert.equal(session.isCurrent(second), false)
})

test('incompatible camera constraints fall back to a basic camera request', async () => {
  const calls = []
  const stream = { id: 'camera' }
  const devices = { async getUserMedia(constraints) {
    calls.push(constraints)
    if (calls.length === 1) throw new DOMException('unsupported size', 'OverconstrainedError')
    return stream
  } }
  assert.equal(await requestMedia('video', { width: { ideal: 720 } }, { secure: true, devices }), stream)
  assert.deepEqual(calls[1], { video: true, audio: false })
})

test('front-camera fallback keeps selfie preference while relaxing unsupported constraints', async () => {
  const calls = []
  const stream = { id: 'front-camera' }
  const devices = { async getUserMedia(constraints) {
    calls.push(constraints)
    if (calls.length === 1) throw new DOMException('exact facing mode unsupported', 'OverconstrainedError')
    return stream
  } }
  const video = { facingMode: { exact: 'user' }, width: { ideal: 720 }, height: { ideal: 960 } }
  assert.equal(await requestMedia('video', video, { secure: true, devices }), stream)
  assert.deepEqual(calls[0], { video, audio: false })
  assert.deepEqual(calls[1], { video: { facingMode: { ideal: 'user' } }, audio: false })
})

test('camera permission denial never retries or silently selects another device', async () => {
  let calls = 0
  const devices = { async getUserMedia() { calls++; throw new DOMException('denied', 'NotAllowedError') } }
  await assert.rejects(requestMedia('video', { facingMode: { exact: 'user' } }, { secure: true, devices }), { name: 'NotAllowedError' })
  assert.equal(calls, 1)
})

test('permission rejection is surfaced once, and distinct device errors stay distinct', async () => {
  let calls = 0
  await assert.rejects(requestMedia('audio', true, { secure: true, devices: { async getUserMedia() { calls++; throw new DOMException('denied', 'NotAllowedError') } } }), { name: 'NotAllowedError' })
  assert.equal(calls, 1)
  assert.equal(mediaProblem({ name: 'NotAllowedError' }, 'audio').status, 'denied')
  assert.equal(mediaProblem({ name: 'NotReadableError' }, 'audio').status, 'busy')
  assert.equal(mediaProblem({ name: 'NotFoundError' }, 'video').status, 'not-found')
  await assert.rejects(requestMedia('video', true, { secure: false }), { name: 'InsecureContextError' })
})

test('camera becomes ready only after frames arrive, not just metadata', async () => {
  const video = Object.assign(new EventTarget(), { readyState: 0, videoWidth: 0, videoHeight: 0 })
  const controller = new AbortController()
  let resolved = false
  const ready = waitForCameraFrame(video, controller.signal).then(() => { resolved = true })
  video.videoWidth = 720; video.videoHeight = 960; video.readyState = 1
  video.dispatchEvent(new Event('resize'))
  await Promise.resolve()
  assert.equal(resolved, false)
  video.readyState = 2; video.dispatchEvent(new Event('loadeddata'))
  await ready
  assert.equal(resolved, true)
})

test('cancelling camera readiness removes the pending frame wait', async () => {
  const controller = new AbortController()
  const video = Object.assign(new EventTarget(), { readyState: 0 })
  const ready = waitForCameraFrame(video, controller.signal)
  controller.abort()
  await assert.rejects(ready, { name: 'AbortError' })
})

function calibrated(noise = .003) {
  const detect = createBlowDetector()
  const samples = new Float32Array(1024).fill(noise)
  for (let t = 0; t <= 660; t += 20) assert.equal(detect(samples, t).detected, false)
  return detect
}

test('quiet but sustained breath is detected after calibration', () => {
  const detect = calibrated()
  const breath = new Float32Array(1024).fill(.045)
  let result
  for (let t = 700; t <= 980; t += 20) result = detect(breath, t)
  assert.equal(result.detected, true)
})

test('a click, ambient noise and background-tab gaps do not count as a breath', () => {
  const detect = calibrated(.035)
  const noise = new Float32Array(1024).fill(.035)
  const spike = new Float32Array(1024).fill(.2)
  assert.equal(detect(spike, 700).detected, false)
  for (let t = 720; t <= 1500; t += 20) assert.equal(detect(noise, t).detected, false)
  assert.equal(detect(spike, 1520).detected, false)
  assert.equal(detect(spike, 1540).detected, false)
  assert.equal(detect(spike, 6000).detected, false)
})
