import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {installOak} from '../scene/oak.mjs'

test('both windows frame the same oak without blocking curtain taps or the cutaway',()=>{
 const windows=[new T.Group(),new T.Group()]
 const tree=new T.Group(),paint=new T.MeshStandardMaterial()
 const leaves=new T.Mesh(new T.BoxGeometry(),paint)
 const bark=new T.Mesh(new T.BoxGeometry(),paint)
 tree.add(leaves,bark)
 const daylight=installOak(tree,windows)
 for(const w of windows){
  const pane=w.getObjectByName('Sky')
  assert.equal(pane.material.depthWrite,false)
  assert.equal(pane.material.stencilZPass,T.ReplaceStencilOp)
  assert.ok(pane.renderOrder<leaves.renderOrder)
  for(const part of tree.children){
   assert.ok(part.material.stencilWrite)
   assert.equal(part.material.stencilFunc,T.EqualStencilFunc)
   assert.equal(part.material.stencilRef,pane.material.stencilRef)
   assert.equal(part.castShadow,false)
  }
  const ray=new T.Raycaster(new T.Vector3(0,57,-100),new T.Vector3(0,0,1))
  w.updateMatrixWorld()
  assert.equal(ray.intersectObject(w)[0].object,pane)
 }
 daylight(0)
 const noon=paint.color.g
 daylight(1)
 assert.ok(paint.color.g<noon)
})

test('breeze only redraws visible windows and pauses without a time jump',async()=>{
 const {createBreeze}=await import('../scene/oak.mjs')
 const tree=new T.Group()
 const wood=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial())
 tree.add(wood)
 new T.Group().add(tree)
 const pane=new T.Mesh(new T.PlaneGeometry(35,58))
 const camera=new T.OrthographicCamera(-40,40,40,-40,.1,500)
 camera.position.z=100
 camera.updateMatrixWorld()
 const motion={matches:false}
 const breeze=createBreeze(tree,[pane],motion)
 const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader}
 wood.material.onBeforeCompile(shader)
 const phase=()=>shader.uniforms.breezeTime.value
 assert.equal(phase(),0)
 assert.ok(breeze(.05,camera,0))
 const start=phase()
 assert.ok(start>0)
 assert.ok(!breeze(.05,camera,1))
 tree.parent.visible=false
 assert.ok(!breeze(.05,camera,0))
 tree.parent.visible=true
 pane.position.x=120
 pane.updateMatrixWorld()
 assert.ok(!breeze(.05,camera,0))
 pane.position.x=0
 pane.updateMatrixWorld()
 motion.matches=true
 assert.ok(!breeze(.05,camera,0))
 assert.equal(phase(),start)
 motion.matches=false
 assert.ok(breeze(.05,camera,.5))
 assert.ok(Math.abs(phase()-start-.05)<.001)
})
