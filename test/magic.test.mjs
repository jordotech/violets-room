import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createSpell} from '../scene/magic.mjs'

function stage(){
 const scene=new T.Scene(),room=new T.Group(),wand=new T.Group()
 scene.add(room);room.add(wand)
 wand.name='Magic_wand';wand.position.set(84,32.7,-15.5);wand.rotation.y=.27
 const tip=new T.Object3D(),gem=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial())
 tip.name='Spell_tip';tip.position.y=6.1;gem.name='Wand_jewel';wand.add(tip,gem)
 const floor=new T.Mesh(new T.BoxGeometry(157,1,137))
 floor.position.set(78.5,-.5,-68.5)
 const bed=new T.Mesh(new T.BoxGeometry(75,26,44))
 bed.position.set(60,13,-110)
 room.add(floor,bed)
 const spell=createSpell(room,scene)
 return {spell,wand,gem,room,scene}
}
test('one cast at a time, lift, airborne spell, rain, afterglow and a clean return',()=>{
 const {spell,wand,gem,scene}=stage()
 const rest=wand.position.clone(),rotation=wand.quaternion.clone()
 assert.equal(spell.start(),true)
 assert.equal(spell.start(),false)
 const n=scene.children.length
 spell.step(1.7)
 assert.ok(wand.position.y>50 && gem.material.emissiveIntensity>0)
 spell.step(4.6)
 assert.ok(spell.effects.children.some(o=>o.isMesh && o.visible))
 spell.step(4)
 assert.ok(spell.effects.children.some(o=>o.isPoints && o.geometry.drawRange.count>120))
 assert.ok(spell.active && spell.effects.visible)
 spell.step(4)
 assert.ok(!spell.active && !spell.effects.visible)
 assert.deepEqual(wand.position,rest);assert.ok(wand.quaternion.equals(rotation))
 assert.ok(spell.start());spell.step(4);spell.cancel()
 assert.deepEqual(wand.position,rest)
 assert.equal(scene.children.length,n)
 assert.equal(spell.active,false)
})
test('rain finds the actual exposed surfaces and avoids hidden furniture',()=>{
 const {spell,room}=stage()
 const lid=new T.Mesh(new T.BoxGeometry(157,2,137))
 lid.position.set(78.5,80,-68.5);lid.visible=false;room.add(lid)
 spell.start();spell.step(10.7)
 const drops=spell.effects.getObjectByName('Stardust')
 const p=drops.geometry.attributes.position
 const heights=Array.from({length:drops.geometry.drawRange.count},(_,i)=>p.getY(i))
 assert.ok(heights.some(y=>y>=26 && y<27))
 assert.ok(heights.some(y=>y>=0 && y<1))
 assert.ok(heights.every(y=>y<27))
})

test('successive casts cycle through the four effects and reset clears each one',()=>{
 const {spell,wand}=stage()
 const home=wand.position.clone()
 const dust=spell.effects.getObjectByName('Stardust')
 for(const color of [0x8199ff,0x60ffb2,0xf59cff,0xffb359,0x8199ff]){
  assert.ok(spell.start())
  assert.equal(spell.color.getHex(),color)
  assert.equal(spell.start(),false)
  spell.step(6)
  assert.ok(dust.geometry.drawRange.count>0)
  assert.ok(wand.position.distanceTo(home)>10)
  spell.cancel()
  assert.ok(!spell.effects.visible)
  assert.deepEqual(wand.position,home)
 }
})
