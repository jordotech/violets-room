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
