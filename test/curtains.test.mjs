import test from 'node:test'
import assert from 'node:assert/strict'
import {createCurtains} from '../scene/curtains.mjs'

test('each pair closes separately and the shared control gathers both panels',()=>{
 const panels=Array.from({length:4},()=>({scale:{x:.30}}))
 const curtains=createCurtains([panels.slice(0,2),panels.slice(2)])
 assert.equal(curtains.toggle(1),true)
 curtains.step(.45)
 assert.equal(panels[0].scale.x,.3)
 assert.ok(panels[2].scale.x>.3 && panels[2].scale.x<1)
 assert.equal(panels[2].scale.x,panels[3].scale.x)
 assert.equal(curtains.toggle(),true)
 curtains.step(2)
 assert.ok(panels.every(p=>p.scale.x===1))
 assert.equal(curtains.toggle(),false)
 curtains.step(2)
 assert.ok(panels.every(p=>p.scale.x===.3))
 curtains.toggle(0)
 curtains.reset()
 curtains.step(2)
 assert.equal(curtains.closed,0)
})
