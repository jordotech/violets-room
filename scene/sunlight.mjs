import * as T from 'three'
import {wind,bend} from './oak.mjs'

// Project daylight and moonlight along the same direction onto the window wall (z=0). Coordinates
// are in inches; the same transform is used outdoors and on the receiving floor.
const rays=new T.Vector2(.17,.94)
const project=`
uniform vec2 sunSlope;
vec2 atWindow(vec3 p){return p.xy-p.z*sunSlope;}
vec2 shadowUV(vec2 pane){return (pane-vec2(79.,56.))/vec2(128.,64.)+.5;}
`
const floorLight=project+`
uniform sampler2D oakShadow;
uniform vec2 paneWidth, paneCenter;
uniform float windowPower, nightMix;

vec3 dapple(vec3 light,vec3 p,vec3 albedo) {
 if(p.y<-.04 || p.y>25. || p.z>0. || p.x<0. || p.x>157.)return light;
 vec2 q=atWindow(p);
 vec2 delta=abs(q.x-paneCenter);
 float dx=min(delta.x,delta.y);
 float width=delta.x<delta.y?paneWidth.x:paneWidth.y;
 if(width<=0. || dx>width+2. || q.y<27. || q.y>84.)return light;
 // Penumbra broadens from the sill towards the far edge of the rug.
 float blur=(.55-.009*p.z)*(1.+.24*nightMix);
 float edge=min(width-dx,min(q.y-29.,82.-q.y));
 float beam=smoothstep(-blur,blur,edge)*smoothstep(0.,1.6,width);
 float sash=min(dx-.61,abs(q.y-57.)-.82);
 float glass=smoothstep(-blur,blur,sash);
 vec2 uv=shadowUV(q);
 vec2 stepUV=blur*.50/vec2(128.,64.);
 float shade=0.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
  shade+=texture2D(oakShadow,uv+vec2(float(x),float(y))*stepUV).r;
 }
 float lit=glass*(1.-shade/9.);
 vec3 cool=light*vec3(.57,.62,.73);
 vec3 warm=light*vec3(1.36,1.23,1.10)+vec3(.068,.035,.011);
 // Add only the light reaching the floor. Branches leave the lamp and stars intact.
 vec3 moon=light+lit*albedo*vec3(.010,.052,.18);
 return mix(light,mix(mix(cool,warm,lit),moon,nightMix),beam*windowPower);
}
`

export function createSunlight(tree,windows,receivers,clock){
 const target=new T.WebGLRenderTarget(256,128,{depthBuffer:false})
 const casters=new T.Scene(),camera=new T.Camera()
 const slope={value:rays}
 const shadow=new T.ShaderMaterial({
  uniforms:{breezeTime:clock,sunSlope:slope},side:T.DoubleSide,
  depthWrite:false,depthTest:false,
  vertexShader:wind+project+`
   void main(){
    vec3 objectNormal=normal;
    ${bend}
    vec3 p=(modelMatrix*vec4(stem+drift+turnLeaf(blade,turn),1.)).xyz;
    gl_Position=vec4(2.*shadowUV(atWindow(p))-1.,0.,1.);
   }`,
  fragmentShader:'void main(){gl_FragColor=vec4(1.);}'
 })
 // Share the real meshes, even when the viewer cuts away the window wall.
 tree.updateWorldMatrix(true,true)
 for(const part of tree.children){
  const caster=new T.Mesh(part.geometry,shadow)
  caster.matrixAutoUpdate=false
  caster.matrix.copy(part.matrixWorld)
  caster.frustumCulled=false
  casters.add(caster)
 }
 const widths=new T.Vector2(),power={value:0},nightMix={value:0}
 const centers=new T.Vector2(...windows.map(w=>w.position.x))
 const drapes=windows.map(w=>w.children.find(o=>o.name.startsWith('Drape')))
 const materials=new Set()
 for(const root of receivers)root.traverse(o=>{if(o.isMesh)materials.add(o.material)})
 for(const material of materials){
  const compile=material.onBeforeCompile
  material.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer)
   Object.assign(shader.uniforms,{sunSlope:slope,oakShadow:{value:target.texture},
    paneWidth:{value:widths},paneCenter:{value:centers},windowPower:power,nightMix})
   shader.fragmentShader=floorLight+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(windowPower>0.){
     vec3 roomPos=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;
     outgoingLight=dapple(outgoingLight,roomPos,diffuseColor.rgb);
    }
    #include <opaque_fragment>`)
  }
 }
 const patches=windows.map(({position:{x}})=>new T.Box3(
  new T.Vector3(x-33,-1,-91),new T.Vector3(x+17,25,-3)))
 const frustum=new T.Frustum(),matrix=new T.Matrix4()
 let last=-1
 return {
  visible(cam){
   if(!power.value)return false
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
   return patches.some((box,i)=>widths.getComponent(i)>0 && frustum.intersectsBox(box))
  },
  update(renderer,night,spell){
   drapes.forEach((d,i)=>widths.setComponent(i,Math.max(0,21-21.3*d.scale.x)))
   nightMix.value=night
   power.value=1-.83*spell
   if(!power.value || !widths.lengthSq() || last===clock.value)return
   last=clock.value
   renderer.setRenderTarget(target)
   renderer.render(casters,camera)
   renderer.setRenderTarget(null)
  }
 }
}
