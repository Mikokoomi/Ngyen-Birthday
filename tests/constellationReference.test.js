import { test } from 'node:test'
import assert from 'node:assert/strict'
import { constellationEdges, constellationPoints, constellationPointById } from '../src/config/constellation.js'
import { constellationHitArea } from '../src/lib/constellationHitArea.js'
import { memories } from '../src/config/memories.js'
import { skyPlacement } from '../src/lib/storyGeometry.js'

test('Sagittarius Teapot has six unchanged memory bindings, two map-only memories and a camera at Polis',()=>{
  assert.equal(constellationPoints.length,9)
  assert.deepEqual(constellationPoints.filter(p=>p.memoryIndex!==undefined).map(p=>memories[p.memoryIndex].title),['19/3','5/4','26/4','17/6','6/8','19/8'])
  assert.equal(constellationPoints.filter(p=>p.decorative).length,0)
  assert.equal(constellationPointById.M7.mapMemory.title,'29/3')
  assert.equal(constellationPointById.M8.mapMemory.title,'11/4')
  assert.equal(constellationPointById.M8.mapMemory.caption,'Yến Ngọc vs Tuấn Minh')
  assert.equal(memories.length,6)
  const { C } = constellationPointById
  assert.equal(C.missing,true)
  assert.deepEqual(C.scattered,{x:C.x,y:C.y})
  assert.ok(constellationEdges.some(edge=>edge.to==='C'))
  assert.ok(constellationPoints.filter(p=>!p.missing).every(p=>p.x!==p.scattered.x || p.y!==p.scattered.y))
})
test('hit polygons contain their own center and exclude every other center at each target viewport',()=>{
  for(const [w,h] of [[375,667],[390,844],[430,932],[1280,720]]) {
    const size=Math.min(w*.9,h*.76,620)
    for(const p of constellationPoints) {
      const polygon=constellationHitArea(p,constellationPoints,size).slice(8,-1).split(',').map(s=>s.split(' ').map(v=>parseFloat(v)-22))
      const inside=(x,y)=>polygon.every((a,i)=>{const b=polygon[(i+1)%polygon.length];return (b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0])>=-1e-8})
      assert.ok(inside(0,0))
      for(const other of constellationPoints.filter(q=>q!==p)) assert.ok(!inside((other.x-p.x)*size,(other.y-p.y)*size))
      const position=skyPlacement(w,h,p)
      assert.ok(Math.abs(position.x-((w-size)/2+p.x*size))<.001)
    }
  }
})
