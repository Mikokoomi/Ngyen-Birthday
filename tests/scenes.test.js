import { test } from 'node:test'
import assert from 'node:assert/strict'
import { experienceReducer, initialExperience } from '../src/constants/scenes.js'
import { memories } from '../src/config/memories.js'
import { constellationPoints, constellationEdges } from '../src/config/constellation.js'

const start = () => experienceReducer(initialExperience, { type: 'START_MEMORIES' })
const next = current => experienceReducer(current, { type: 'COLLECT_MEMORY', total: memories.length, index: current.memoryIndex })
const previous = current => experienceReducer(current, { type: 'PREVIOUS_MEMORY', index: current.memoryIndex })

test('previous stops at the first memory and revisiting does not finish the sequence early', () => {
  const first = start()
  assert.equal(previous(first), first)
  let current = next(first)
  current = previous(current)
  assert.equal(current.memoryIndex, 0)
  assert.equal(current.collectedMemories, 1)
  for (let repeat = 0; repeat < 10; repeat++) current = previous(next(current))
  assert.equal(current.state, 'MEMORY')
  assert.equal(current.collectedMemories, 1)
  for (let index = 0; index < memories.length - 1; index++) current = next(current)
  assert.equal(current.memoryIndex, memories.length - 1)
  assert.equal(current.state, 'MEMORY')
  current = next(current)
  assert.equal(current.state, 'CONSTELLATION_REVEAL')
  assert.equal(current.collectedMemories, memories.length)
})

test('stale next/previous callbacks cannot skip a memory or change a later scene', () => {
  const current = next(start())
  assert.equal(experienceReducer(current, { type: 'COLLECT_MEMORY', total: memories.length, index: 0 }), current)
  assert.equal(experienceReducer(current, { type: 'PREVIOUS_MEMORY', index: 0 }), current)
  const later = { ...current, state: 'CAMERA_CAPTURE' }
  assert.equal(next(later), later)
  assert.equal(previous(later), later)
})

test('the photo sequence finishes after memory 6 while star M7 stays connected', () => {
  assert.deepEqual(memories.map(memory => memory.id), [1, 2, 3, 4, 5, 6])
  let current = start()
  for (let index = 0; index < 6; index++) current = next(current)
  assert.equal(current.state, 'CONSTELLATION_REVEAL')
  assert.equal(current.memoryIndex, 5)
  assert.ok(constellationPoints.some(point => point.id === 'M7' && !point.missing))
  assert.ok(constellationEdges.some(edge => edge.from === 'M7' || edge.to === 'M7'))
})

test('the final star opens immediately and a late reveal timer cannot close the camera', () => {
  const reveal = { ...initialExperience, state: 'CONSTELLATION_REVEAL', collectedMemories: 6 }
  const camera = experienceReducer(reveal, { type: 'OPEN_CAMERA' })
  assert.equal(camera.state, 'CAMERA_CAPTURE')
  assert.equal(experienceReducer(camera, { type: 'SHOW_MISSING_STAR' }), camera)
  const waiting = experienceReducer(reveal, { type: 'SHOW_MISSING_STAR' })
  assert.equal(experienceReducer(waiting, { type: 'OPEN_CAMERA' }).state, 'CAMERA_CAPTURE')
})

test('album direction follows navigation without losing already collected memories', () => {
  const second=next(start())
  assert.equal(second.memoryDirection,1)
  const first=previous(second)
  assert.equal(first.memoryDirection,-1)
  assert.equal(first.collectedMemories,second.collectedMemories)
  assert.equal(next(first).memoryDirection,1)
})

test('cake waits for the light-gather handoff and ignores stale completion events', () => {
  const birthday={...initialExperience,state:'BIRTHDAY_REVEAL'}
  assert.equal(experienceReducer(birthday,{type:'SHOW_CAKE'}),birthday)
  const gathering=experienceReducer(birthday,{type:'GATHER_LIGHT'})
  assert.equal(gathering.state,'LIGHT_GATHER')
  const cake=experienceReducer(gathering,{type:'SHOW_CAKE'})
  assert.equal(cake.state,'CAKE_SCENE')
  assert.equal(experienceReducer(cake,{type:'GATHER_LIGHT'}),cake)
  assert.equal(experienceReducer(cake,{type:'SHOW_CAKE'}),cake)
})
