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

// Both meshes sample the same travelling gust. Custom glTF attributes keep
// Blender's Z-up axes, so convert the leaf offset before finding its stem.
export const wind=`
uniform float breezeTime;
attribute vec3 _bend;
vec3 turnLeaf(vec3 v, vec2 sc) {
 vec3 axis=normalize(vec3(.38,.53,1.));
 return v*sc.y+cross(axis,v)*sc.x+axis*dot(axis,v)*(1.-sc.y);
}
`
export const bend=`
vec3 blade=vec3(_bend.x,_bend.z,-_bend.y);
vec3 stem=position-blade;
float t=breezeTime;
float delay=dot(stem,vec3(.036,.013,.021));
float gust=.76+.24*sin(.69*t-delay*.52);
float reach=smoothstep(5.,62.,length(stem.xz-vec2(0.,68.)));
float sway=gust*reach*(.91*sin(1.31*t-delay)+.34*sin(2.19*t+.6*delay));
vec3 drift=vec3(sway,-.30*sway*sign(stem.x),.27*sway);
float phase=dot(stem,vec3(.59,.37,.23));
float flutter=gust*(.095*sin(4.6*t-delay+phase)+.043*sin(7.3*t-phase));
vec2 turn=vec2(sin(flutter),cos(flutter));
if(dot(blade,blade)>0.)objectNormal=turnLeaf(objectNormal,turn);
`

export function createBreeze(tree,panes,reducedMotion,clock={value:0}){
 for(const {geometry} of tree.children){
  if(!geometry.hasAttribute('_bend')){
   geometry.setAttribute('_bend',new T.BufferAttribute(new Float32Array(geometry.attributes.position.count*3),3))
  }
 }
 for(const mat of new Set(tree.children.map(part=>part.material))){
  const compile=mat.onBeforeCompile
  mat.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer)
   shader.uniforms.breezeTime=clock
   shader.vertexShader=wind+shader.vertexShader
    .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+bend)
    .replace('#include <begin_vertex>', 'vec3 transformed=stem+drift+turnLeaf(blade,turn);')
  }
 }
 const frustum=new T.Frustum(),matrix=new T.Matrix4()
 let pending=0
 return (dt,camera,closed,sunlit=false)=>{
  if(reducedMotion.matches || closed===1 || (!sunlit && !tree.parent?.visible))return false
  pending+=dt
  if(pending<1/24)return false
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const elapsed=pending
  pending=0
  if(!sunlit && !panes.some(p=>frustum.intersectsObject(p)))return false
  clock.value+=elapsed
  return true
 }
}

// Small clearings around the oak, in inches relative to its trunk. Vary depth
// so leaves can hide a glow and the lights move past each other on orbit.
const clearings=[
 [-42,63,32],[-28,35,19],[-37,51,39],[-23,66,24],
 [-45,32,27],[-30,52,35],[-39,42,18],[-26,24,34],
 [-40,57,21],[-24,39,42],[-34,30,46],[-22,51,23],
 [25,48,23],[42,28,36],[38,61,26],[27,26,27],
 [45,55,33],[36,39,19],[23,62,37],[44,39,31],
 [29,53,43],[39,24,25],[22,38,20],[41,47,38]
]

export function createFireflies(tree,clock){
 // A single draw of camera-facing glows. Keep them out of the oak's shadow pass.
 const geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
 const glow=new T.InstancedBufferAttribute(new Float32Array(clearings.length*4),4)
 geometry.setAttribute('glow',glow)
 geometry.instanceCount=clearings.length
 const material=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  stencilWrite:true,stencilRef:1,stencilFunc:T.EqualStencilFunc,
  vertexShader:`
   attribute vec4 glow;
   varying vec2 offset;
   varying float flash;
   void main(){
    offset=position.xy*2.;
    flash=glow.w;
    vec4 center=modelViewMatrix*vec4(glow.xyz,1.);
    center.xy+=position.xy*(4.+3.*flash);
    gl_Position=projectionMatrix*center;
   }`,
  fragmentShader:`
   varying vec2 offset;
   varying float flash;
   void main(){
    float r2=dot(offset,offset);
    float halo=.48*exp(-5.*r2)+.43*exp(-30.*r2);
    float core=1.-smoothstep(.002,.021,r2);
    vec3 light=vec3(1.,.88,.21)*halo+vec3(1.,1.,.68)*core;
    gl_FragColor=vec4(light,flash);
   }`
 })
 const lights=new T.Mesh(geometry,material)
 lights.name='Fireflies'
 lights.position.copy(tree.position)
 lights.frustumCulled=false
 lights.raycast=()=>{}
 tree.parent.add(lights)
 return (night,closed)=>{
  const dusk=T.MathUtils.smoothstep(night,.55,1)
  lights.visible=dusk>0 && closed<1 && tree.parent.visible
  if(!lights.visible)return
  const t=clock.value
  clearings.forEach(([x,y,z],i)=>{
   const phase=i*2.4
   const cycle=t*(1.65+.37*Math.sin(i*5))+phase
   const pulse=.5+.5*Math.cos(cycle+.31*Math.sin(t*.94+phase))
   const drift=t*.73+phase
   glow.setXYZW(i,x+2.4*Math.sin(drift),y+1.55*Math.sin(1.42*drift)+.45*Math.sin(3*t+i),
    z+1.8*Math.cos(.83*drift),dusk*pulse**3)
  })
  glow.needsUpdate=true
 }
}
