import { test } from 'node:test'
import assert from 'node:assert/strict'
import { startBackgroundMusic } from '../src/lib/backgroundMusic.js'

function setup({ blocked = false, withGraph = false } = {}) {
  const events = new EventTarget()
  const audio = new EventTarget()
  let calls=0, time=0, frame
  Object.assign(audio,{paused:true,volume:1,currentTime:42,play(){calls++;if(blocked)return Promise.reject(Object.assign(new Error(),{name:'NotAllowedError'}));this.paused=false;return Promise.resolve()},pause(){this.paused=true}})
  let graphCount=0, gain
  class Context extends EventTarget {
    state='running'
    createMediaElementSource(){graphCount++;return {connect(){return {connect(){}}}}}
    createGain(){gain={gain:{value:1}};return gain}
  }
  const options={events,AudioContextClass:withGraph?Context:null,raf:fn=>{frame=fn;return 1},cancelRaf:()=>{frame=null},now:()=>time}
  return {audio,events,options,unblock(){blocked=false},tick(t){time=t;frame?.()},get calls(){return calls},get gain(){return gain?.gain.value},get graphCount(){return graphCount}}
}
const settle=async()=>{await Promise.resolve();await Promise.resolve();await Promise.resolve()}
test('autoplay denial retries in the first gesture, fades for two seconds, then removes gesture listeners',async()=>{
  const s=setup({blocked:true})
  const dispose=startBackgroundMusic(s.audio,s.options)
  await settle()
  assert.equal(s.audio.paused,true)
  s.unblock();s.events.dispatchEvent(new Event('pointerdown'));await settle()
  s.tick(1000);assert.equal(s.audio.volume,.125)
  s.tick(2000);assert.equal(s.audio.volume,.25)
  s.events.dispatchEvent(new Event('click'));await settle()
  assert.equal(s.calls,2)
  assert.equal(s.audio.loop,true)
  assert.equal(s.audio.currentTime,42)
  dispose();assert.equal(s.audio.paused,true)
})
test('StrictMode cleanup/restart reuses one audio graph and cancels old listeners/fades',async()=>{
  const s=setup({withGraph:true})
  const first=startBackgroundMusic(s.audio,s.options)
  first()
  const last=startBackgroundMusic(s.audio,s.options)
  await settle();s.tick(2000)
  assert.equal(s.graphCount,1)
  assert.equal(s.gain,.25)
  assert.equal(s.audio.volume,1)
  last();s.events.dispatchEvent(new Event('click'));await settle()
  assert.equal(s.calls,2)
  assert.equal(s.gain,0)
})
test('load errors stop fading and future play retries without throwing',async()=>{
  const s=setup({blocked:true})
  const dispose=startBackgroundMusic(s.audio,s.options)
  await settle();s.audio.dispatchEvent(new Event('error'))
  s.unblock();s.events.dispatchEvent(new Event('click'));await settle()
  assert.equal(s.calls,1)
  assert.equal(s.audio.volume,0)
  dispose()
})
