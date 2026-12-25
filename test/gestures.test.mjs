import test from 'node:test'
import assert from 'node:assert/strict'
import {listenForTap} from '../scene/gestures.mjs'

function play(...events){
 const canvas=new EventTarget()
 let actions=0
 listenForTap(canvas,()=>actions++)
 for(const [type,id,x,y=120] of events){
  canvas.dispatchEvent(Object.assign(new Event('pointer'+type),{
   pointerType:'touch',pointerId:id,isPrimary:id===1,button:0,clientX:x,clientY:y
  }))
 }
 return actions
}

test('a small wobble is still one tap',()=>{
 assert.equal(play(['down',1,70],['move',1,73],['up',1,76]),1)
})
test('a finger parked over a toy during a pinch is never a tap',()=>{
 for(const lifts of [[1,2],[2,1]]){
  const up=id=>['up',id,id===1?5:80]
  assert.equal(play(['down',1,30],['down',2,80],['move',1,5],...lifts.map(up)),0)
 }
})
test('two or three fingertips landing together do not switch anything',()=>{
 assert.equal(play(['down',1,30],['down',2,80],['up',1,30],['up',2,80]),0)
 assert.equal(play(['down',1,30],['down',2,80],['down',3,60],['up',2,80],['up',1,30],['up',3,60]),0)
})
test('dragging back to the starting point does not trigger a toy',()=>{
 assert.equal(play(['down',1,80],['move',1,200],['move',1,77],['up',1,80]),0)
})
test('an interrupted gesture is ignored and the next single tap works',()=>{
 assert.equal(play(['down',1,36],['down',2,80],['cancel',1,36],['up',2,80],['down',1,20],['up',1,20]),1)
})
