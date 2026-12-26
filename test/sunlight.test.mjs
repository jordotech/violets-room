import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createSunlight} from '../scene/sunlight.mjs'
import {createBreeze} from '../scene/oak.mjs'

function setup(){
 const tree=new T.Group(),clock={value:0}
 const wall=new T.Group()
 wall.add(tree)
 wall.visible=false
 const panes=[45.5,112.5].map(x=>{
  const pane=new T.Group(),drape=new T.Group()
  pane.position.x=x
  drape.name='Drape'
  drape.scale.x=.3
  pane.add(drape)
  wall.add(pane)
  return pane
 })
 const oak=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial())
 tree.add(oak)
 const rug=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial())
 const sun=createSunlight(tree,panes,[rug],clock)
 const renderer={passes:[],setRenderTarget(target){this.target=target},
  render(scene){this.passes.push(scene)}}
 const camera=new T.OrthographicCamera(-100,100,100,-100,1,500)
 camera.position.set(79,200,-60)
 camera.lookAt(79,0,-60)
 camera.updateMatrixWorld()
 return {clock,tree,panes,sun,rug,camera,renderer}
}

test('a sunny cutaway keeps the wind moving when only the floor is visible',()=>{
 const {clock,tree,sun,camera,renderer}=setup()
 const step=createBreeze(tree,[],{matches:false},clock)
 sun.update(renderer,0,0)
 assert.ok(step(.05,camera,0,sun.visible(camera)))
 assert.ok(clock.value>0)
 sun.update(renderer,1,0)
 assert.ok(!step(.05,camera,0,sun.visible(camera)))
})

test('the shadow map follows the oak clock, stays cached when paused and respects each drape',()=>{
 const {tree,panes,sun,rug,renderer,clock,camera}=setup()
 const shader={uniforms:{},fragmentShader:T.ShaderLib.standard.fragmentShader}
 rug.material.onBeforeCompile(shader)
 sun.update(renderer,0,0)
 sun.update(renderer,0,0)
 assert.equal(renderer.passes.length,1)
 const caster=renderer.passes[0].children[0]
 assert.equal(caster.geometry,tree.children[0].geometry)
 assert.equal(caster.material.uniforms.breezeTime,clock)
 assert.equal(renderer.target,null)
 clock.value+=.08
 sun.update(renderer,0,0)
 assert.equal(renderer.passes.length,2)
 const widths=shader.uniforms.paneWidth.value
 assert.ok(widths.x>14 && widths.y>14)
 panes[0].children[0].scale.x=1
 sun.update(renderer,0,0)
 assert.ok(widths.x===0 && widths.y>14)
 panes[1].children[0].scale.x=1
 clock.value+=.08
 sun.update(renderer,0,0)
 assert.equal(renderer.passes.length,2)
 assert.ok(!sun.visible(camera))
})
