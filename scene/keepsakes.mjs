import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const V=T.Vector3,pi=Math.PI
const paint=(color,roughness=.5)=>new T.MeshStandardMaterial({color,roughness})

// Bake the small sculpted pieces into one mesh per finish to keep draw calls low.
function sculpture(root){
 const batches=new Map()
 function add(material,geometry,x,y,z,angle=0){
  geometry.rotateZ(angle).translate(x,y,z)
  if(!batches.has(material))batches.set(material,[])
  batches.get(material).push(geometry)
  return geometry
 }
 function oval(material,x,y,z,w,h,d,angle=0){
  return add(material,new T.SphereGeometry(1,32,20).scale(w,h,d),x,y,z,angle)
 }
 function stroke(material,radius,...points){
  const line=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
  add(material,new T.TubeGeometry(line,points.length*5,radius,10),0,0,0)
  for(const p of [points[0],points.at(-1)])oval(material,...p,radius,radius,radius)
 }
 function finish(){
  for(const [material,parts] of batches){
   const mesh=new T.Mesh(mergeGeometries(parts),material)
   mesh.castShadow=mesh.receiveShadow=true
   root.add(mesh)
  }
 }
 return {add,oval,stroke,finish}
}

function texture(width,height,draw){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 draw(canvas.getContext('2d'))
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}

function flower(ctx,x,y,r,color){
 ctx.fillStyle=color
 for(let i=0;i<5;i++){
  const a=i*2*pi/5
  ctx.beginPath()
  ctx.ellipse(x+.59*r*Math.cos(a),y+.59*r*Math.sin(a),r*.51,r*.32,a,0,2*pi)
  ctx.fill()
 }
 ctx.fillStyle='#ffce71'
 ctx.beginPath();ctx.arc(x,y,r*.24,0,2*pi);ctx.fill()
}

function globeBase(root,model){
 const pink=paint(0xf37f94,.32),edge=paint(0xff9cab,.36)
 const profile=[[0,0],[1.79,0],[1.89,.04],[1.93,.12],[1.93,.53],[1.91,.58],[1.84,.62],[0,.62]]
 model.add(pink,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),96),0,0,0)
 model.oval(edge,0,.63,0,1.86,.14,1.86)
 model.add(edge,new T.TorusGeometry(1.82,.058,12,96).rotateX(pi/2),0,.66,0)
 const map=texture(1024,192,ctx=>{
  ctx.fillStyle='#fff4e9'
  ctx.font='900 94px Arial'
  ctx.textAlign='center'
  ctx.fillText('HELLO KITTY',512,130)
  for(const x of [135,889]){
   flower(ctx,x,97,35,'#ffebdd')
   flower(ctx,x+25,43,14,'#ffebdd')
   flower(ctx,x-24,148,12,'#ffebdd')
  }
 })
 const label=new T.Mesh(new T.CylinderGeometry(1.935,1.935,.44,64,1,true,-.61,1.22),
  new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 label.position.y=.325
 root.add(label)
}

function makeGlobe(root){
 const model=sculpture(root)
 const {oval,add,stroke}=model
 const white=paint(0xfff8ea,.36),black=paint(0x251720,.3),red=paint(0xce0c25,.32)
 const blush=paint(0xffaaab),gold=paint(0xffc256,.32),snow=paint(0xffe6da,.83)
 globeBase(root,model)
 oval(snow,0,.86,0,1.72,.31,1.72)
 // Flared kimono, wide sleeves and a black obi edged in gold.
 const skirt=new T.CylinderGeometry(.44,.74,1,48).scale(1,1,.73)
 add(red,skirt,0,1.61,0)
 oval(red,0,1.16,0,.79,.14,.56)
 for(const s of [-1,1]){
  oval(red,s*.72,1.64,0,.4,.53,.35,s*.29)
  oval(white,s*1.05,1.83,.04,.15,.17,.18)
 }
 oval(white,0,2.04,.27,.31,.25,.12)
 for(const s of [-1,1])stroke(red,.071,[s*.37,2.14,.31],[s*.2,1.98,.39],[0,1.82,.44])
 for(const [y,h,r,m] of [[1.64,.32,.64,black],[1.8,.038,.65,gold],[1.62,.026,.65,white],[1.48,.035,.66,gold]]){
  add(m,new T.CylinderGeometry(r,r,h,48).scale(1,1,.78),0,y,0)
 }
 oval(white,0,1.62,.51,.091,.057,.042)
 function blossom(x,y,z,r,m){
  for(let i=0;i<5;i++){
   const a=i*2*pi/5
   oval(m,x+.54*r*Math.cos(a),y+.54*r*Math.sin(a),z,r*.55,r*.32,.025,a)
  }
  oval(gold,x,y,z+.019,r*.2,r*.2,.018)
 }
 for(const s of [-1,1]){
  blossom(s*.8,1.78,.348,.108,blush)
  blossom(s*.78,1.48,.343,.083,blush)
  blossom(s*.41,1.29,.455,.085,blush)
 }
 // Porcelain face and rounded ears.
 oval(white,0,2.76,0,.98,.78,.71)
 for(const s of [-1,1]){
  const ear=new T.LatheGeometry([[0,0],[.305,.03],[.256,.24],[.143,.46],[.073,.51],[0,.52]].map(p=>new T.Vector2(...p)),32)
  add(white,ear.scale(1,1,.83),s*.56,3.15,0,-s*.37)
  oval(black,s*.394,2.67,.65,.066,.092,.045)
  for(let j=-1;j<=1;j++){
   const y=2.61+j*.126
   stroke(black,.017,[s*.729,y,.47],[s*.85,y+.019*j,.36],[s*.961,y+.057*j,.21])
  }
 }
 oval(gold,0,2.525,.684,.078,.044,.037)
 for(const s of [-1,1])oval(red,.43+s*.207,3.32-s*.048,.473,.176,.222,.105,-.25+s*.22)
 oval(red,.43,3.32,.57,.115,.118,.087)
 blossom(-.54,3.19,.467,.119,red)
 blossom(-.68,3.04,.457,.089,blush)
 // Folding fan with individually picked-out ribs.
 const fan=new T.RingGeometry(.06,.626,32,1,.62,1.67)
 add(gold,fan,.982,1.826,.416)
 for(let i=0;i<9;i++){
  const a=.62+1.67*i/8
  stroke(black,.009,[.982,1.826,.423],[.982+.59*Math.cos(a),1.826+.59*Math.sin(a),.423])
 }
 oval(white,1,1.87,.44,.138,.128,.088)
 // The tiny lantern rests in the snow beside the lowered paw.
 add(black,new T.CylinderGeometry(.19,.21,.09,20),-1.08,1.113,.43)
 add(white,new T.CylinderGeometry(.162,.17,.32,20),-1.08,1.302,.43)
 add(black,new T.CylinderGeometry(.058,.257,.153,20),-1.08,1.531,.43)
 for(const dx of [-.12,.12])stroke(black,.014,[-1.08+dx,1.14,.54],[-1.08+dx,1.46,.54])
 stroke(gold,.014,[-1.08,1.23,.601],[-1.08,1.39,.601])
 stroke(gold,.014,[-1.135,1.31,.601],[-1.025,1.31,.601])
 model.finish()

 // A clear cut-bottom dome with grazing reflections and two curved softbox highlights.
 const glass=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying vec3 n;
   void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 n;
   void main(){
    vec3 v=normalize(n);
    float rim=pow(1.-max(v.z,0.),2.2);
    vec2 p=v.xy-vec2(-.39,.68);
    p.y+=.24*p.x;
    float shine=exp(-34.*p.x*p.x-190.*p.y*p.y);
    float strip=exp(-510.*pow(abs(length(v.xy)-.914),2.))*smoothstep(.42,.87,v.x);
    gl_FragColor=vec4(mix(vec3(1.,.65,.73),vec3(1.),min(1.,shine+strip+rim)),.045+.61*rim+.87*shine+.39*strip);
   }`
 })
 const dome=new T.Mesh(new T.SphereGeometry(2.08,96,64,0,2*pi,0,Math.acos(-1.53/2.08)),glass)
 dome.position.y=2.44
 dome.renderOrder=3
 root.add(dome)
}

function floralCotton(){
 const map=texture(768,512,ctx=>{
  ctx.fillStyle='#fff7e8';ctx.fillRect(0,0,768,512)
  const petals=['#e88585','#ffa9a0','#efb461','#9aaed6','#efaaba']
  for(let i=0;i<24;i++)for(let j=0;j<16;j++){
   const x=16+i*32+7*Math.sin(i*3+j*12),y=16+j*32+7*Math.cos(i*9+j)
   ctx.fillStyle='#94a77e'
   ctx.beginPath();ctx.ellipse(x+6,y+8,5,2.3,-.7+i,0,2*pi);ctx.fill()
   flower(ctx,x,y,5+2*Math.cos(i+j*3),petals[(i*7+j*3+i*j)%5])
  }
 })
 return new T.MeshStandardMaterial({map,roughness:.95})
}

function makeBaby(root){
 const {oval,stroke,add,finish}=sculpture(root)
 const skin=paint(0xd78d69,.57),lip=paint(0xad534d),mouth=paint(0x6f3336)
 const lashes=paint(0x55322c),brow=paint(0xb97557),fabric=floralCotton(),trim=paint(0xffecd9)
 // Local Y runs along the quilt toward the pillow. Z is height above the quilt.
 oval(skin,0,3.37,1.84,1.1,1.22,1.06)
 oval(skin,0,5.43,2.04,1.98,2.19,2)
 oval(skin,0,4.77,2.53,1.68,1.45,1.46)
 oval(skin,0,5.02,3.947,.269,.22,.19)
 for(const s of [-1,1]){
  oval(skin,s*1.877,4.99,2.19,.25,.455,.29)
  oval(brow,s*1.96,4.98,2.42,.09,.219,.043)
  oval(brow,s*.129,4.945,4.103,.049,.035,.021)
  // Trace each eyelid over the curve of the cheeks.
  const face=(x,y)=>Math.max(2.04+2*Math.sqrt(1-(x/1.98)**2-((y-5.43)/2.19)**2),
   2.53+1.46*Math.sqrt(1-(x/1.68)**2-((y-4.77)/1.45)**2))
  function arch(m,r,coords){
   stroke(m,r,...coords.map(([x,y])=>[s*x,y,face(x,y)+.018]))
  }
  arch(lashes,.034,[[.37,5.39],[.55,5.31],[.774,5.292],[1,5.335],[1.145,5.42]])
  arch(brow,.032,[[.45,5.81],[.75,5.91],[1.04,5.86],[1.16,5.79]])
  for(let i=0;i<4;i++){
   const x=.81+.093*i,y=5.31+.027*i
   arch(lashes,.016,[[x,y],[x+.069,y-.077]])
  }
 }
 oval(mouth,0,4.444,3.955,.274,.18,.055)
 stroke(lip,.045,[-.283,4.389,3.931],[-.11,4.588,3.989],[0,4.56,4.012],[.11,4.588,3.989],[.283,4.389,3.931])
 stroke(lip,.047,[-.256,4.36,3.95],[0,4.303,3.968],[.256,4.36,3.95])
 oval(fabric,0,-.13,1.75,2.53,3.83,1.92)
 oval(fabric,0,-1.81,1.58,2.54,2.11,1.71)
 oval(trim,0,3.01,1.97,1.32,.22,1.09)
 oval(fabric,0,2.81,1.92,1.68,.55,1.34)
 for(const s of [-1,1]){
  const elbow=s<0?[-4.25,2.87,1.04]:[4.39,.45,1.06]
  const hand=s<0?[-4.66,5.21,1.87]:[5.94,1.94,2.12]
  stroke(skin,.57,[s*1.85,1.73,1.67],elbow)
  stroke(skin,.535,elbow,hand)
  const sleeve=new T.CylinderGeometry(.84,1.04,1.76,32)
  add(fabric,sleeve,s*2.23,s<0?2.1:1.58,1.62,s<0?1.99:-1.09)
  const [x,y,z]=hand
  oval(skin,x,y,z,.624,.698,.52)
  for(let finger=0;finger<4;finger++){
   const dx=(finger-1.5)*.259
   oval(skin,x+dx,y+.368-.079*Math.abs(finger-1.5),z+.232,.168,.372,.24,-s*.22)
  }
  oval(skin,x-s*.416,y+.071,z+.37,.223,.447,.213,s*.55)
  const knee=s<0?[-3.35,-5.33,1.29]:[1.83,-5.84,2.77]
  const ankle=s<0?[-.95,-7.32,1.02]:[3.47,-4.43,1.02]
  stroke(skin,.91,[s*1.27,-2.68,1.68],knee)
  const axis=new V(...ankle).sub(new V(...knee))
  const length=axis.length()
  const calf=new T.LatheGeometry([
   new T.Vector2(.906,0),new T.Vector2(.89,length*.18),
   new T.Vector2(.82,length*.41),new T.Vector2(.59,length*.84),
   new T.Vector2(.53,length)
  ],32)
  calf.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()))
  add(skin,calf,...knee)
  oval(skin,...ankle,.54,.54,.54)
  const foot=new V(...ankle)
  oval(skin,foot.x,foot.y-.56,foot.z,.538,1.05,.52,s*.12)
  for(let toe=0;toe<5;toe++){
   const radius=.177-.014*toe
   oval(skin,foot.x+s*(toe-1.5)*.175,foot.y-1.47+.063*toe,foot.z+.21,radius,.239,radius)
  }
 }
 finish()
}

export function installKeepsakes(treasures,doll){
 treasures.clear()
 const globe=new T.Group()
 globe.position.set(-16,0,-3)
 globe.rotation.y=pi
 treasures.add(globe)
 makeGlobe(globe)
 const glint=new T.PointLight(0xfff3ee,22,6)
 glint.position.set(-1.5,4.6,2.8)
 globe.add(glint)
 doll.clear()
 const baby=new T.Group()
 baby.position.y=-1.13
 baby.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new V(0,0,-1),new V(-1,0,0),new V(0,1,0)))
 doll.add(baby)
 makeBaby(baby)
}
