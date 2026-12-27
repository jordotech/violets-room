import * as T from 'three'

const {smoothstep}=T.MathUtils
const V=T.Vector3
const TAU=2*Math.PI

export const spellColors=[0x6edfff,0x60ffb2,0xf59cff,0xffb359]

export function createSpellEffects(){
 const group=new T.Group()
 group.visible=false
 const beams=new T.Group(),ribbons=new T.Group()
 group.add(beams,ribbons)
 const cylinder=new T.CylinderGeometry(1,1,1,12,1,true)
 const lasers=[0x57ffae,0xff54df,0x66c6ff,0xffdc78,0xc8a0ff].map((color,index)=>{
  const beam=new T.Group()
  for(const [radius,ink,opacity] of [[2.2,color,.15],[.93,color,.57],[.28,0xffffff,.96]]){
   const mesh=new T.Mesh(cylinder,new T.MeshBasicMaterial({
    color:ink,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,
    forceSinglePass:true,blending:T.AdditiveBlending
   }))
   mesh.scale.set(radius,1,radius)
   beam.add(mesh)
  }
  beam.renderOrder=1
  beams.add(beam)
  return {beam,hue:[.43,.88,.55,.13,.74][index]}
 })
 const rainbow=Array.from({length:7},(_,i)=>{
  const hue=.94+i*.095
  const material=new T.MeshBasicMaterial({
   color:new T.Color().setHSL(hue%1,.83,.64),transparent:true,depthWrite:false
  })
  const mesh=new T.Mesh(new T.BufferGeometry(),material)
  mesh.renderOrder=1
  ribbons.add(mesh)
  return {mesh,hue}
 })
 const rockets=[
  {at:3.4,burst:4.32,goal:new V(40,84,-88),hue:.03,radius:24},
  {at:4.22,burst:5.36,goal:new V(118,78,-83),hue:.89,radius:26},
  {at:5.65,burst:6.8,goal:new V(79,87,-50),hue:.13,radius:33}
 ]
 const sparks=Array.from({length:110},(_,i)=>{
  // Distribute the sparks around a sphere so the burst reads from every side.
  const y=1-2*(i+.5)/110,r=Math.sqrt(1-y*y),a=i*2.399963
  return {x:r*Math.cos(a),y,z:r*Math.sin(a),speed:.65+.35*(i*71%109)/109}
 })
 const target=new V(),direction=new V(),up=new V(0,1,0)
 const pearl=new V()
 const tint=hue=>2+(hue%1)
 function start(variant,tipAt){
  group.visible=true
  beams.visible=variant===1
  ribbons.visible=variant===2
  for(const {beam} of lasers)beam.visible=false
  if(variant===2){
   const origin=tipAt(3.4).clone()
   rainbow.forEach(({mesh},i)=>{
    const rise=(i-3)*2.6
    const curve=new T.CatmullRomCurve3([
     origin.clone(),new V(44,67+rise,-46),new V(37,82+rise,-90),
     new V(80,76+rise,-112),new V(124,54+rise,-86),
     new V(119,28+rise*.6,-37),new V(89,10+rise*.4,-28)
    ])
    mesh.geometry.dispose()
    mesh.geometry=new T.TubeGeometry(curve,96,1.14,6)
    mesh.geometry.setDrawRange(0,0)
   })
  }
  if(variant===3){
   for(const rocket of rockets)rocket.origin=tipAt(rocket.at).clone()
  }
 }
 function shoot(t,tip,dot){
  const time=t-3.4
  const wave=time<1.15?0:time<2.35?1:2
  const phase=time-[0,1.15,2.35][wave]
  const reach=smoothstep(phase,0,.34)*(1-smoothstep(time,3.65,4.24))
  const count=[3,4,5][wave]
  lasers.forEach(({beam,hue},i)=>{
   beam.visible=time>=0 && reach>.001 && i<count
   if(!beam.visible)return
   const angle=[-2.48,-.52,1.06][wave]+(i-(count-1)/2)*.33+.24*Math.sin(phase*2)
   target.set(78+64*Math.cos(angle),43+13*Math.sin(angle*2+phase*2+i),-68+54*Math.sin(angle))
   target.lerpVectors(tip,target,reach)
   direction.subVectors(target,tip)
   beam.position.lerpVectors(tip,target,.5)
   beam.scale.y=direction.length()
   beam.quaternion.setFromUnitVectors(up,direction.normalize())
   dot(target.x,target.y,target.z,15,.8*reach,4,tint(hue))
   for(let j=0;j<8;j++){
    const a=j*TAU/8+time,spread=2+4*(.5+.5*Math.sin(time*3+j))
    dot(target.x+spread*Math.cos(a),target.y+spread*Math.sin(a),target.z,2.8,.57*reach,2,tint(hue))
   }
  })
 }
 function paint(t,dot){
  rainbow.forEach(({mesh,hue},i)=>{
   const age=t-3.4-i*.063
   const length=smoothstep(age,0,2.27)
   const fade=1-smoothstep(t,6.8+i*.052,8.75+i*.08)
   const segments=Math.floor(96*length)
   mesh.geometry.setDrawRange(0,segments*36)
   mesh.material.opacity=.92*fade
   mesh.visible=segments>0 && fade>0
   if(!mesh.visible)return
   for(let j=0;j<12;j++){
    const travel=length-j*.044
    if(travel<0)break
    const p=mesh.geometry.parameters.path.getPointAt(travel,pearl)
    dot(p.x,p.y+Math.sin(j+t*3)*2,p.z,12-j*.63,fade*(.83-j*.05),j===0?4:1,tint(hue))
   }
  })
 }
 function fireworks(t,dot){
  for(const {at,burst,goal,hue,radius,origin} of rockets){
   const age=t-burst
   if(t<at || age>3.7)continue
   if(age<0){
    for(let i=0;i<18;i++){
     const progress=(t-at-i*.018)/(burst-at)
     if(progress<0)break
     pearl.lerpVectors(origin,goal,progress)
     pearl.y+=12*Math.sin(Math.PI*progress)
     dot(pearl.x,pearl.y,pearl.z,16-i*.68,1-i*.05,i===0?4:1,tint(hue))
    }
    continue
   }
   const fade=1-smoothstep(age,.55,3.7)
   const spread=radius*(1-Math.exp(-age*1.8))
   sparks.forEach(({x,y,z,speed},i)=>{
    for(let j=0;j<3;j++){
     const tail=Math.max(0,age-j*.095)
     const distance=(j===0?spread:radius*(1-Math.exp(-tail*1.8)))*speed
     const twinkle=.65+.35*Math.sin(t*6+i*2.4)
     dot(goal.x+x*distance,goal.y+y*distance-3.5*tail*tail,goal.z+z*distance,
      j===0?4+3*twinkle:2.8,fade*twinkle*(1-.26*j),j===0?4:0,tint(hue+.09*speed))
    }
   })
  }
 }
 return {
  group,start,
  stop(){group.visible=false},
  step(variant,t,tip,dot){
   if(variant===1)shoot(t,tip,dot)
   if(variant===2)paint(t,dot)
   if(variant===3)fireworks(t,dot)
  }
 }
}
