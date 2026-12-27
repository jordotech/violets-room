import test from 'node:test'
import assert from 'node:assert/strict'
import {OrthographicCamera,Vector3} from 'three'
import {frameRoom} from '../scene/gestures.mjs'

test('rotating the screen or stowing controls keeps the camera target in the clear space',()=>{
 const camera=new OrthographicCamera()
 camera.position.z=450
 camera.updateMatrixWorld()
 for(const [width,height,top,bottom] of [
  [768,1024,88,162],[1024,768,88,162],[390,844,100,254],[844,390,9,110],
  [320,568,92,254],[568,320,8,109],[1440,900,92,162],[900,1440,92,162],
  [1024,768,0,60],[768,1024,0,60]
 ]){
  for(const zoom of [1,2.18,21.5]){
   camera.zoom=zoom
   frameRoom(camera,width,height,top,bottom)
   const target=new Vector3().project(camera)
   const centerY=(1-target.y)*height/2
   assert.ok(Math.abs(centerY-(height+top-bottom)/2)<.01)
   assert.equal(camera.zoom,zoom)
   const corner=new Vector3(zoom===1?109:56,zoom===1?114:32,0).project(camera)
   if(zoom<=2.18){
    assert.ok(corner.x<=1 && (1-corner.y)*height/2>=top)
   }
   const dx=new Vector3(1,0,0).project(camera).x*width
   const dy=(new Vector3(0,1,0).project(camera).y-target.y)*height
   assert.ok(Math.abs(dx-dy)<.001)
  }
 }
})
