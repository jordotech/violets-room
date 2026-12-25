import {RoomControls,configureRoomOrbit} from '../scene/gestures.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {OrthographicCamera,Vector3} from 'three'

function room(){
 const canvas=Object.assign(new EventTarget(),{
  style:{},ownerDocument:new EventTarget(),clientWidth:1024,clientHeight:768,
  setPointerCapture(){},releasePointerCapture(){},
  getBoundingClientRect:()=>({width:1024,height:768,left:0,top:0})
 })
 const camera=new OrthographicCamera(-185,185,139,-139,.1,2000)
 const orbit=new RoomControls(camera,canvas)
 configureRoomOrbit(orbit)
 orbit.target.set(78,41,-68)
 camera.position.set(342,306,223)
 orbit.update();camera.updateMatrixWorld()
 function send(type,id,x,y=384){
  const target=type==='down'||type==='cancel'?canvas:canvas.ownerDocument
  target.dispatchEvent(Object.assign(new Event('pointer'+type),{
   pointerId:id,pointerType:'touch',clientX:x,clientY:y,pageX:x,pageY:y
  }))
  camera.updateMatrixWorld()
 }
 return {camera,orbit,send}
}

test('a spread over a toy keeps the toy beneath the fingers',()=>{
 const {send,camera}=room()
 const mark=new Vector3(.5,0,0).unproject(camera)
 send('down',1,718);send('down',2,818)
 send('move',1,668);send('move',2,868)
 send('up',1,668);send('up',2,868)
 assert.ok(Math.abs(camera.zoom-2)<.01)
 assert.ok(Math.abs(mark.project(camera).x-.5)<.06)
})
test('two fingers cannot push the whole room off the screen',()=>{
 const {send,orbit}=room()
 send('down',1,90);send('down',2,190)
 for(let i=1;i<=32;i++){send('move',1,90+25*i);send('move',2,190+25*i)}
 send('up',1,890);send('up',2,990)
 assert.ok(orbit.target.distanceTo(new Vector3(78,41,-68))<125)
})

test('overlapping fingers followed by another pinch leave the camera usable',()=>{
 const {send,camera,orbit}=room()
 send('down',1,400);send('down',2,400);send('move',2,400)
 send('move',2,500);send('up',1,400);send('up',2,500)
 assert.ok(Number.isFinite(camera.zoom))
 assert.ok(orbit.target.toArray().every(Number.isFinite))
})
test('a twist, a third finger and a cancellation still allow another pinch',()=>{
 const {send,camera}=room()
 send('down',1,400);send('down',2,600);send('move',1,500,284);send('move',2,500,484)
 send('down',3,700);send('move',2,510);send('cancel',3,700);send('cancel',2,510);send('cancel',1,500)
 const before=camera.zoom
 send('down',1,450);send('down',2,550);send('move',2,620);send('up',1,450);send('up',2,620)
 assert.ok(camera.zoom>before)
})

test('200 erratic gestures, including crossed fingers, stay finite and recover',()=>{
 const {send,camera,orbit}=room()
 let seed=456
 function rand(n){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return Math.floor((seed/4294967296)*n)
 }
 for(let run=0;run<200;run++){
  const hands=[]
  for(let i=0;i<1+run%5;i++){
   hands.push(i+1)
   send('down',i+1,rand(1024),rand(768))
  }
  for(let j=0;j<18;j++){
   const finger=hands[rand(hands.length)]
   if(j>12 && hands.length>1){
    hands.splice(hands.indexOf(finger),1)
    send(rand(2)?'cancel':'up',finger,rand(1024),rand(768))
   }else send('move',finger,j%4?rand(1024):512,j%4?rand(768):384)
  }
  for(const id of hands)send('up',id,512)
  assert.ok(camera.zoom>=orbit.minZoom && camera.zoom<=orbit.maxZoom)
  assert.ok(camera.matrixWorld.elements.every(Number.isFinite))
  assert.ok(orbit.target.distanceTo(new Vector3(78,41,-68))<125)
 }
 const previous=camera.position.clone()
 send('down',1,200);send('move',1,415);send('up',1,415)
 assert.ok(camera.position.distanceTo(previous)>1)
})
