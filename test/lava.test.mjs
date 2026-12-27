import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createLava} from '../scene/lava.mjs'

function roomWithLava(){
 const room=new T.Group(),foundation=new T.Group(),rug=new T.Group()
 const floorProp=height=>{
  const prop=new T.Group()
  const mesh=new T.Mesh(new T.BoxGeometry(4,height,4))
  mesh.position.y=height/2
  prop.add(mesh)
  return prop
 }
 const projector=floorProp(6),chair=floorProp(26)
 room.add(foundation,rug,projector,chair)
 const motion={matches:false}
 const lava=createLava(room,foundation,[rug],[projector,chair],motion)
 const pool=foundation.getObjectByName('Lava pool')
 return {lava,motion,rug,projector,chair,pool,tick(seconds){
  let remaining=seconds
  while(remaining>0){
   const step=Math.min(.05,remaining)
   lava.step(step)
   remaining-=step
  }
 }}
}

test('props bob, sink and recover with the lava as it drains',()=>{
 const {lava,rug,projector,chair,pool,tick}=roomWithLava()
 lava.set(true)
 tick(1.7)
 assert.ok(!rug.visible && pool.visible)
 assert.ok(projector.position.y>0 && chair.position.y>0)
 tick(4)
 assert.ok(!projector.visible && !chair.visible)
 assert.equal(lava.projectorLight,0)
 lava.set(false)
 tick(5)
 assert.ok(pool.getObjectByName('Lava drain').visible && pool.visible)
 assert.ok(!rug.visible && !projector.visible)
 tick(3.5)
 assert.ok(rug.visible && projector.visible && chair.visible && !pool.visible)
 assert.equal(projector.position.y,0)
 assert.equal(chair.rotation.z,0)
 assert.equal(lava.projectorLight,1)
 assert.equal(lava.step(.05),false)
})

test('a second tap during the drain refills, and Reduce Motion settles the scene',()=>{
 const {lava,motion,rug,projector,pool,tick}=roomWithLava()
 lava.set(true);tick(3)
 lava.set(false);tick(4)
 lava.set(true);tick(1)
 assert.ok(pool.visible && pool.getObjectByName('Lava drain').visible && !rug.visible)
 tick(2)
 assert.ok(pool.visible && !pool.getObjectByName('Lava drain').visible && !rug.visible)
 motion.matches=true
 lava.step(.05)
 assert.ok(pool.visible && !projector.visible)
 lava.set(false)
 assert.ok(!pool.visible && rug.visible && projector.visible)
})
