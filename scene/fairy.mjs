import * as T from 'three'

const colors=[0xff3984,0xa44bff,0xffae17].map(hex=>new T.Color(hex))
const sparksPerFairy=100
const {smoothstep}=T.MathUtils

function makePixieDust(){
 const count=colors.length*(sparksPerFairy+1),geometry=new T.BufferGeometry()
 const positions=new T.Float32BufferAttribute(count*3,3)
 const style=new T.Float32BufferAttribute(count*2,2)
 positions.setUsage(T.DynamicDrawUsage);style.setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',positions);geometry.setAttribute('style',style)
 const inks=new Float32Array(count*3)
 for(let i=0;i<count;i++)colors[i%colors.length].toArray(inks,i*3)
 geometry.setAttribute('color',new T.BufferAttribute(inks,3))
 const material=new T.ShaderMaterial({
  vertexColors:true,uniforms:{height:{value:800}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float height;
   attribute vec2 style;
   varying float strength; varying vec3 ink;
   void main(){
    ink=color;strength=style.y;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_PointSize=clamp(style.x*height*projectionMatrix[1][1]*.5,1.,96.);
   }
  `,
  fragmentShader:`
   varying float strength; varying vec3 ink;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float r=length(p);
    if(strength<0.){gl_FragColor=vec4(ink,-strength*exp(-5.*r*r));return;}
    float glow=exp(-7.*r*r);
    float flare=pow(max(0.,1.-.83*(sqrt(abs(p.x))+sqrt(abs(p.y)))),4.);
    vec3 sparkle=mix(ink,vec3(1.,.96,.81),.45*glow);
    gl_FragColor=vec4(sparkle,(glow+flare*2.4)*strength*(1.-smoothstep(.74,1.,r)));
   }
  `
 })
 const points=new T.Points(geometry,material)
 points.frustumCulled=false
 points.renderOrder=2
 points.onBeforeRender=renderer=>{material.uniforms.height.value=renderer.domElement.height}
 return {points,positions,style,count}
}

export function createFairy(scene,reducedMotion){
 const effect=new T.Group()
 effect.name='Flower box fairies'
 effect.visible=false
 scene.add(effect)
 const sphere=new T.SphereGeometry(1,10,8)
 const pose=new T.Object3D()
 function batch(geometry,count,color){
  const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({color}),count)
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  effect.add(mesh)
  return mesh
 }
 const dresses=batch(new T.ConeGeometry(1,2,8),colors.length,0xffffff)
 const heads=batch(sphere,colors.length,0xffe0ae)
 const wings=batch(sphere,colors.length*2,0xffffff)
 const dust=makePixieDust()
 effect.add(dust.points)
 colors.forEach((color,i)=>{
  dresses.setColorAt(i,color)
  const pearl=color.clone().lerp(new T.Color(0xffffff),.52)
  wings.setColorAt(2*i,pearl);wings.setColorAt(2*i+1,pearl)
 })
 // Each leg has a destination and a duration. Short legs are little
 // double takes and approaches, with time to hover between longer flights.
 const visits=[
  // Pink leans in to inspect the pickle, backs up, then peeks again.
  {delay:0,look:[67,27,-20],pause:[4,7.5],legs:[
   [2.5,[24,26,-30],[47,40,-33],[61,34,-26]],
   [.85,[64,31,-24],[65,30,-24]],
   [.55,[60,33,-26]],[1.35,[61,32,-24],[64,30,-24]],
   [2.4,[78,36,-25],[91,51,-42],[83,54,-62]],
   [1.2,[86,57,-68]],[2.4,[104,76,-80],[127,133,-75]]
  ]},
  // Purple visits the bedtime doll and settles briefly beside its face.
  {delay:.62,look:[52,31,-111],pause:[4.7,8.6],legs:[
   [3.25,[16,35,-53],[25,53,-91],[47,43,-101]],
   [1.1,[49,37,-105],[51,35,-106]],
   [1.45,[52,35,-106]],[.84,[48,39,-101]],
   [2.3,[65,57,-92],[86,58,-80]],
   [1.05,[82,54,-78]],[2.65,[61,77,-88],[68,132,-102]]
  ]},
  // Gold chases a ripple across the rug, dips to the unicorn and flits back.
  {delay:1.45,look:[132,15,-49],pause:[5.6,8.5],legs:[
   [2.2,[34,36,-49],[65,19,-65],[82,17,-63]],
   [1.85,[99,34,-72],[118,28,-60],[123,23,-51]],
   [.86,[127,21,-48]],[.58,[125,26,-47]],[1.26,[128,23,-51]],
   [1.8,[120,42,-36],[95,54,-59]],
   [1.55,[90,55,-71],[93,60,-72]],[2.5,[117,84,-50],[126,134,-29]]
  ]}
 ]
 let end=0
 for(const visit of visits){
  let from=new T.Vector3(9,11,-10)
  let at=0
  visit.legs.unshift([1.35,[9,14.5,-13],[10,15,-22],[13,20,-26]])
  visit.legs=visit.legs.map(([duration,...coords])=>{
   const path=new T.CatmullRomCurve3([from,...coords.map(v=>new T.Vector3(...v))])
   const leg={at,duration,path}
   at+=duration
   from=path.points.at(-1)
   return leg
  })
  visit.end=at
  end=Math.max(end,at+visit.delay+3.6)
 }
 const lights=colors.map(color=>{
  const light=new T.PointLight(color,0,40)
  light.castShadow=true
  light.shadow.mapSize.set(128,128)
  light.shadow.camera.near=.35
  light.shadow.normalBias=.12
  light.shadow.bias=-.002
  light.shadow.intensity=.62
  light.shadow.autoUpdate=false
  scene.add(light)
  return light
 })
 const arms=batch(sphere,colors.length*2,0xffd6a2)
 const p=new T.Vector3(),ahead=new T.Vector3()
 function flight(i,t,out){
  const visit=visits[i]
  let leg=visit.legs[0]
  for(const next of visit.legs){
   if(next.at>t)break
   leg=next
  }
  leg.path.getPoint(smoothstep(t,leg.at,leg.at+leg.duration),out)
  const drift=smoothstep(t,1,2)*(reducedMotion.matches?.15:1)
  out.y+=drift*(.49*Math.sin(t*4.3+i)+.28*Math.sin(t*2.2-i))
  out.x+=drift*.43*Math.sin(t*2.6+i)
 }
 function place(mesh,index,x,y,z,sx,sy,sz,tilt,yaw){
  pose.position.set(x,y,z);pose.scale.set(sx,sy,sz)
  pose.rotation.set(0,yaw,tilt,'YXZ')
  pose.updateMatrix();mesh.setMatrixAt(index,pose.matrix)
 }
 let time=0
 function cancel(){
  effect.visible=false
  for(const light of lights)light.intensity=0
 }
 return {
  get active(){return effect.visible},
  start(){
   if(effect.visible)return
   time=0;effect.visible=true
   for(const visit of visits)visit.yaw=Math.PI
   dust.points.geometry.setDrawRange(0,0)
  },
  cancel,
  step(dt){
   if(!effect.visible)return false
   time+=dt
   if(time>=end){cancel();return true}
   for(let i=0;i<colors.length;i++){
    const visit=visits[i],t=time-visit.delay
    flight(i,t,p)
    flight(i,t+.24,ahead)
    const size=smoothstep(t,0,.36)*(1-smoothstep(t,visit.end-.88,visit.end))
    const [arrive,leave]=visit.pause
    const curious=smoothstep(t,arrive-.5,arrive)*(1-smoothstep(t,leave,leave+.5))
    const wave=smoothstep(t,visit.end-4,visit.end-3.5)*(1-smoothstep(t,visit.end-2.7,visit.end-2.2))
    // Ease into the shortest turn so hovering never snaps their gaze around.
    const target=Math.atan2(ahead.x-p.x+curious*(visit.look[0]-p.x),ahead.z-p.z+curious*(visit.look[2]-p.z))
    const delta=target-visit.yaw
    visit.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-7*dt))
    const yaw=visit.yaw
    const flap=reducedMotion.matches?.7:.69+.29*Math.sin(t*29+i)
    const lean=.52*curious
    place(dresses,i,p.x,p.y,p.z,size*.93,size*1.16,size*.79,0,yaw)
    place(heads,i,p.x+lean*Math.sin(yaw),p.y+1.46-.3*curious,p.z+lean*Math.cos(yaw),size*.66,size*.69,size*.64,0,yaw)
    for(let j=0;j<2;j++){
     const side=j?1:-1
     place(wings,i*2+j,p.x+side*Math.cos(yaw)*.99,p.y+.97,p.z-side*Math.sin(yaw)*.99,
      size*flap,size*1.85,size*.22,-side*.75,yaw)
     const reach=j?wave*(2.1+.45*Math.sin(t*10+i)):curious*.8
     place(arms,i*2+j,p.x+side*.69*Math.cos(yaw),p.y+.28+reach*.45,p.z-side*.69*Math.sin(yaw),
      size*.14,size*.74,size*.14,side*(.62+reach),yaw)
    }
    const light=lights[i]
    light.position.copy(p)
    light.intensity=size*(175+20*Math.sin(t*3+i))*smoothstep(t,0,1.25)
    light.shadow.needsUpdate=size>0
    const halo=colors.length*sparksPerFairy+i
    dust.positions.setXYZ(halo,p.x,p.y+.45,p.z)
    dust.style.setXY(halo,16,-.58*size)
    for(let j=0;j<sparksPerFairy;j++){
     const tail=j/sparksPerFairy,ago=t-3.6*tail,index=j*colors.length+i
     flight(i,ago,p)
     const a=j*2.39996+i,spread=.45+4.6*tail
     dust.positions.setXYZ(index,p.x+spread*Math.cos(a),p.y-9*tail*tail+spread*.43*Math.sin(a*2),p.z+spread*Math.sin(a))
     const shine=.6+.4*Math.sin(time*4+a)
     const fade=smoothstep(ago,0,.5)*(1-smoothstep(ago,visit.end-.9,visit.end))
     dust.style.setXY(index,1.4+2.8*shine+(j%10===0?2.7:0),fade*(1-tail)*shine)
    }
   }
   for(const mesh of [heads,dresses,wings,arms])mesh.instanceMatrix.needsUpdate=true
   dust.positions.needsUpdate=dust.style.needsUpdate=true
   dust.points.geometry.setDrawRange(0,dust.count)
   return true
  }
 }
}
