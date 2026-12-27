import * as T from 'three'
import {createSpellEffects,spellColors} from './spell-effects.mjs'

const V=T.Vector3, tau=2*Math.PI
const {lerp}=T.MathUtils
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const burst=6.8, end=13.4
const beats=[1.94,2.62,3.38]
const bell=(t,at,width)=>Math.exp(-(((t-at)/width)**2))
function randomSource(){
 let seed=239
 return ()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
}

// One strip per stroke. The tangent faces the bristles toward the viewer even
// when the camera orbits through a loop. UV.x is distance along the stroke.
function brush(curve){
 const points=curve.getSpacedPoints(220),geometry=new T.BufferGeometry()
 const positions=[],tangents=[],uv=[],indices=[]
 for(let i=0;i<points.length;i++){
  const tangent=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)])
  for(const side of [-1,1]){
   positions.push(...points[i].toArray());tangents.push(...tangent.toArray())
   uv.push(i/(points.length-1),side)
  }
  const k=2*i
  if(i)indices.push(k-2,k-1,k,k,k-1,k+1)
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('direction',new T.Float32BufferAttribute(tangents,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setIndex(indices)
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{head:{value:0},age:{value:0},poof:{value:0}},
  vertexShader:`
   attribute vec3 direction;
   varying vec2 brushUV;
   uniform float poof;
   void main(){
    brushUV=uv;
    vec4 p=modelViewMatrix*vec4(position,1.);
    vec3 dir=mat3(modelViewMatrix)*direction;
    vec2 side=normalize(vec2(-dir.y,dir.x)+vec2(.0001));
    float width=9.+2.2*sin(uv.x*29.)+1.8*cos(uv.x*43.);
    p.xy+=side*uv.y*width*(1.+poof*.78);
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 brushUV;
   uniform float head,age,poof;
   void main(){
    float x=brushUV.x;
    float behind=head-x;
    if(behind<0.)discard;
    float taper=smoothstep(0.,.13,x)*smoothstep(0.,.067,behind);
    float y=brushUV.y+.064*sin(x*37.-age*3.);
    float s=abs(y)/(.27+.73*taper);
    float strands=.5+.5*sin(y*55.+sin(x*32.+age*3.)*1.7+x*21.);
    float filaments=pow(strands,5.)*smoothstep(.05,.35,s);
    float core=exp(-s*s*51.);
    float edge=exp(-s*s*6.);
    float glint=exp(-850.*pow(abs(y-.43*sin(x*20.+age*2.)),2.));
    vec3 ink=mix(vec3(.125,.60,1.),vec3(.53,.94,1.),edge);
    ink=mix(ink,vec3(1.),clamp(core+.7*glint+.38*filaments,0.,1.));
    float opacity=(.63*edge+.4*core+.69*glint+.52*filaments+.14);
    opacity*=1.-smoothstep(.52,1.,s);
    opacity*=smoothstep(0.,.018,behind)*smoothstep(0.,.035,x);
    opacity*=1.-smoothstep(.54,.95,behind);
    gl_FragColor=vec4(ink,min(opacity,1.)*(1.-poof));
   }`
 })
 const mesh=new T.Mesh(geometry,material)
 mesh.frustumCulled=false;mesh.renderOrder=1
 return mesh
}

// A single point batch draws the soft halos, dust and four-point glints.
// Sizes are in inches, so the glints follow the room when pinching.
function makeDust(){
 const geometry=new T.BufferGeometry()
 const p=new T.BufferAttribute(new Float32Array(2200*3),3).setUsage(T.DynamicDrawUsage)
 const style=new T.BufferAttribute(new Float32Array(2200*4),4).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',p);geometry.setAttribute('style',style)
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{height:{value:900}},
  vertexShader:`
   attribute vec4 style;
   uniform float height;
   varying vec3 detail;
   void main(){
    detail=style.yzw;
    // A landed glint straddles its surface. Bias the sprite in view
    // depth so the bottom half remains visible on the quilt and rug.
    vec4 mv=modelViewMatrix*vec4(position,1.);
    mv.z+=min(5.,style.x*.55);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(style.x*height*projectionMatrix[1][1]*.5,1.,192.);
   }`,
  fragmentShader:`
   varying vec3 detail;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float r=length(p);
    float flare=pow(max(0.,1.-sqrt(abs(p.x))*.76-sqrt(abs(p.y))*.76),4.);
    float star=detail.y;
    float a=star<0.?exp(-4.7*r*r):exp(-14.*r*r)+star*flare*2.7;
    vec3 ink=mix(vec3(.09,.48,1.),vec3(.47,.94,1.),min(detail.z,1.));
    if(detail.z>=2.){
     vec3 hue=clamp(abs(mod((detail.z-2.)*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);
     ink=mix(vec3(.28),vec3(1.),hue);
    }
    vec3 color=mix(ink,vec3(1.,.98,.91),smoothstep(.59,1.8,a));
    gl_FragColor=vec4(color,min(1.,a)*detail.x*(1.-smoothstep(.78,1.,r)));
   }`
 })
 const points=new T.Points(geometry,material)
 points.name='Stardust';points.frustumCulled=false;points.renderOrder=2
 points.onBeforeRender=renderer=>{material.uniforms.height.value=renderer.domElement.height}
 let count=0
 return {
  points,
  dot(x,y,z,size,alpha,star=0,tint=.45){
   if(alpha<=.001)return
   p.setXYZ(count,x,y,z);style.setXYZW(count++,size,alpha,star,tint)
  },
  finish(){
   geometry.setDrawRange(0,count);count=0;p.needsUpdate=style.needsUpdate=true
  }
 }
}

// A downward ray from each shower position finds the top of the actual
// furniture. Cull with world boxes first to avoid hundreds of full-scene picks.
function landingSites(room,wand,rand){
 const surfaces=[],sites=[]
 room.updateMatrixWorld(true)
 room.traverseVisible(o=>{
  if(!o.isMesh || o.parent===wand)return
  const bounds=new T.Box3().setFromObject(o)
  if(bounds.max.y>=-.1 && bounds.min.y<88)surfaces.push({o,bounds})
 })
 const ray=new T.Raycaster(new V(),new V(0,-1,0))
 const hits=[]
 for(let i=0;i<460;i++){
  const x=3+151*rand(),z=-3-131*rand()
  ray.ray.origin.set(x,104,z)
  hits.length=0
  for(const {o,bounds:b} of surfaces){
   if(x>=b.min.x && x<=b.max.x && z>=b.min.z && z<=b.max.z)o.raycast(ray,hits)
  }
  if(!hits.length)continue
  const hit=hits.reduce((a,b)=>a.distance<b.distance?a:b)
  const local=hit.point.clone().applyMatrix4(new T.Matrix4().copy(hit.object.matrixWorld).invert())
  sites.push({local,object:hit.object,phase:rand()*tau,size:rand(),delay:rand()*.93,speed:1.5+.83*rand()})
 }
 return sites
}

export function createSpell(room,scene){
 const wand=room.getObjectByName('Magic_wand'),tip=wand.getObjectByName('Spell_tip')
 const gem=wand.getObjectByName('Wand_jewel')
 const home=wand.position.clone(),rest=wand.quaternion.clone(),scale=wand.scale.clone()
 const enamel=gem.material
 const lit=enamel.clone();lit.emissive.set(0x56dfff)
 const effects=new T.Group(),light=new T.PointLight(0x6edfff,0,80,2)
 effects.name='Wish';effects.visible=false
 const dust=makeDust(),dot=dust.dot
 const variants=createSpellEffects()
 effects.add(dust.points,variants.group);scene.add(effects,light)
 const rand=randomSource(),point=new V(),axis=new V(),spin=new T.Quaternion()
 const center=new V(77,58,-58),restAngle=wand.rotation.y
 let time=0,active=false,landings=[],yaw=.72
 let variant=0,nextVariant=0
 function pose(t){
  const rise=smooth(.25,1.72,t),back=smooth(7.45,9.6,t)
  const airborne=rise*(1-back)
  const out=smooth(.55,1.8,t)*(1-smooth(7.38,9.1,t))
  let tilt=0,nod=0
  beats.forEach((at,i)=>{
   const side=i===1?1:-1
   tilt+=side*(.91*bell(t,at,.17)-.3*bell(t,at-.22,.12))
   nod+=bell(t,at,.15)
  })
  const paint=smooth(3.45,3.8,t)*(1-smooth(6.6,7.3,t))
  if(variant===1)tilt+=paint*1.12*Math.cos((t-3.56)*2.6)
  else if(variant===2)tilt+=paint*1.15*Math.sin((t-3.7)*1.8)
  else if(variant===3)nod+=paint*.8*Math.sin((t-3.4)*5)
  else tilt+=paint*.78*Math.sin((t-3.65)*5.1)
  const scaleUp=1+airborne*(.62+.1*nod+.23*bell(t,burst,.22))
  wand.scale.copy(scale).multiplyScalar(scaleUp)
  wand.position.lerpVectors(home,center,out)
  wand.position.y=lerp(home.y,center.y,airborne)+airborne*(3.2*Math.sin(t*3.8)-4*nod+9*bell(t,burst,.4))
  const flightAngle=lerp(restAngle,yaw,out)
  const sway=-tilt*7+airborne*5*Math.sin(t*2.9)
  wand.position.x+=sway*Math.cos(flightAngle)
  wand.position.z-=sway*Math.sin(flightAngle)
  wand.quaternion.copy(rest).multiply(spin.setFromAxisAngle(axis.set(0,1,0),flightAngle-restAngle))
  const turn=tau*(smooth(.82,1.61,t)-smooth(7.57,8.57,t))
  wand.rotateZ(tilt+turn+.14*airborne*Math.cos(t*4))
  wand.rotateX(.24*airborne*Math.sin(t*3.1))
  return tip.getWorldPosition(point)
 }
 // Sweep out across the bed, curl through the reading corner, then
 // spiral above the rug. Recompute each start from the animated jewel.
 const paths=[
  [3.4,2.28,[[49,62,-75],[21,48,-100],[34,37,-118],[83,45,-122],[121,77,-105],[87,89,-87],[50,67,-89],[73,50,-110],[134,61,-116]]],
  [4.16,2.26,[[112,62,-49],[143,37,-78],[122,22,-104],[74,23,-69],[52,43,-32],[87,54,-19],[136,35,-29],[141,56,-70],[111,86,-83]]],
  [4.96,1.82,[[49,57,-39],[23,34,-44],[37,23,-73],[106,35,-88],[127,63,-55],[83,81,-26],[32,86,-58],[57,93,-98],[96,84,-78],[80,75,-62]]]
 ]
 const strokes=paths.map(([at,duration,coords])=>{
  const curve=new T.CatmullRomCurve3([home.clone(),...coords.map(v=>new V(...v))])
  return {at,duration,curve,mesh:null}
 })
 const flecks=Array.from({length:260},()=>({
  u:rand(),phase:rand()*tau,r:rand(),speed:rand(),bright:rand()
 }))
 const trace=[]
 function start(angle=.72){
  if(active)return false
  yaw=angle;active=true;time=0;effects.visible=true
  variant=nextVariant
  nextVariant=(nextVariant+1)%spellColors.length
  light.color.setHex(spellColors[variant])
  lit.emissive.setHex(variant?spellColors[variant]:0x56dfff)
  gem.material=lit
  trace.length=0
  for(let i=0;i<=230;i++)trace.push(pose(i/30).clone())
  for(const stroke of strokes){
   if(variant){
    if(stroke.mesh)stroke.mesh.visible=false
    continue
   }
   stroke.curve.points[0].copy(pose(stroke.at))
   stroke.curve.updateArcLengths()
   if(stroke.mesh){
    effects.remove(stroke.mesh)
    stroke.mesh.geometry.dispose();stroke.mesh.material.dispose()
   }
   stroke.mesh=brush(stroke.curve)
   effects.add(stroke.mesh)
   stroke.samples=flecks.map(f=>stroke.curve.getPointAt(f.u))
  }
  if(variant)variants.start(variant,pose)
  pose(0)
  return true
 }
 function cancel(){
  active=false;time=0;effects.visible=false;light.intensity=0;landings=[]
  variants.stop()
  wand.position.copy(home);wand.quaternion.copy(rest);wand.scale.copy(scale)
  wand.updateMatrixWorld(true);gem.material=enamel
 }
 function step(dt){
  if(!active)return
  time+=dt
  if(time>=end){cancel();return}
  const t=time,poof=smooth(burst,burst+.45,t)
  const pulse=beats.reduce((sum,at)=>sum+bell(t,at,.12),0)+bell(t,burst,.22)*1.6
  const charge=smooth(0,.38,t)*(1-smooth(7.6,9.6,t))
  const tipPos=pose(t)
  lit.emissiveIntensity=charge*(.65+pulse)
  light.intensity=charge*(570+1000*pulse)
  light.position.copy(tipPos)
  const tint=[1,2.43,2.84,2.11][variant]
  dot(tipPos.x,tipPos.y,tipPos.z,28+pulse*19,.68*charge,-1,tint)
  dot(tipPos.x,tipPos.y,tipPos.z,14+pulse*22,.96*charge,5,tint)
  for(let i=0;i<98;i++){
   const f=flecks[i],a=t-.79*f.u
   if(a<0 || a>7.55)continue
   const p=trace[Math.round(a*30)]
   const jitter=(.35+f.r*4.7)*f.u
   dot(p.x+jitter*Math.sin(f.phase),p.y-4*f.u*f.u,p.z+jitter*Math.cos(f.phase),
       1.4+5*f.bright,charge*(1-f.u),i%5===0?5:0,variant?tint:f.bright)
  }
  if(variant){
   variants.step(variant,t,tipPos,dot)
   dust.finish()
   return
  }
  for(const {mesh,curve,at,duration,samples} of strokes){
   const age=(t-at)/duration
   mesh.visible=age>0 && poof<1
   const head=smooth(0,1,age)
   if(mesh.visible){
    const u=mesh.material.uniforms
    u.head.value=head;u.age.value=t-at;u.poof.value=poof
    const p=curve.getPointAt(head,point)
    dot(p.x,p.y,p.z,32,1-poof,-1)
    dot(p.x,p.y,p.z,24,1-poof,6,.9)
   }
   if(age<=0 || t>burst+1.3)continue
   const pop=Math.max(0,t-burst)
   for(let i=0;i<flecks.length;i++){
    const f=flecks[i]
    if(f.u>head)continue
    const p=samples[i],fade=1-smooth(burst+.1,burst+.64+f.speed*.63,t)
    const angle=f.phase+t*2.3,drift=2+f.r*6+pop*(13+18*f.speed)
    const x=p.x+Math.cos(angle)*drift,y=p.y+Math.sin(f.phase)*drift-20*pop*pop,z=p.z+Math.sin(angle)*drift
    const gleam=.5+.5*Math.sin(t*9+f.phase)
    const size=1.25+f.bright**4*10
    dot(x,y,z,size+.9*gleam,fade*(.54+.46*gleam),f.bright>.7?6:0,f.r)
    if(i%6===0 && pop>0)dot(x,y,z,12+pop*32,fade*.46*bell(pop,.3,.19),-1,f.r)
   }
  }
  if(t>=burst && !landings.length)landings=landingSites(room,wand,randomSource())
  for(const f of landings){
   const fall=(t-burst-f.delay)/f.speed
   if(fall<=0)continue
   const pos=point.copy(f.local).applyMatrix4(f.object.matrixWorld)
   const air=1-smooth(0,1,fall)
   const height=pos.y+.34+Math.max(0,1-fall**1.58)*(92-pos.y+8*f.size)
   const x=pos.x+air*4.6*Math.cos(f.phase+t*2.6),z=pos.z+air*3.8*Math.sin(f.phase+t*2.9)
   const blink=(.5+.5*Math.sin(t*(3.3+f.size*3)+f.phase))**4
   const fade=smooth(0,.14,fall)*(1-smooth(11.6+f.size*.8,end,t))
   const sparkle=blink+bell(fall,1,.04)
   dot(x,height,z,1.85+f.size*2.78+sparkle*5.8,fade*(.34+sparkle*.65+air*.24),6,f.size)
   if(fall<1)dot(x,height+1.46,z,2.35,air*fade*.6,0)
  }
  dust.finish()
 }
 const blueGlow=new T.Color(0x8199ff)
 return {effects,start,step,cancel,get active(){return active},get time(){return time},
  get color(){return variant?light.color:blueGlow},
  get glow(){return smooth(0,1.45,time)*(1-smooth(11.4,end,time))}}
}
