import * as T from 'three'

// Paint sky first, marking the two openings in the stencil buffer. Only the
// outdoor meshes use this mask. The wall, sash and fabric keep normal depth.
export function installOak(tree,windows){
 const glass=new T.PlaneGeometry(35,58)
 const top=new T.Color(0x81cafa),bottom=new T.Color(0xffefd2)
 glass.setAttribute('color',new T.Float32BufferAttribute(
  [top,top,bottom,bottom].flatMap(c=>c.toArray()),3))
 const sky=new T.MeshBasicMaterial({
  vertexColors:true,depthWrite:false,side:T.DoubleSide,
  stencilWrite:true,stencilRef:1,stencilZPass:T.ReplaceStencilOp
 })
 for(const window of windows){
  const pane=new T.Mesh(glass,sky)
  pane.name='Sky'
  pane.position.set(0,57,1.5)
  pane.renderOrder=-1
  window.add(pane)
 }
 for(const part of tree.children){
  part.castShadow=part.receiveShadow=false
  part.raycast=()=>{} // The pane in front owns the tap, even between leaves.
  Object.assign(part.material,{stencilWrite:true,stencilRef:1,stencilFunc:T.EqualStencilFunc})
 }
 const night=new T.Color(.23,.36,.68),twilight=new T.Color(.035,.075,.26)
 return darkness=>{
  sky.color.setScalar(1).lerp(twilight,darkness)
  for(const part of tree.children)part.material.color.setScalar(1.58).lerp(night,darkness)
 }
}
