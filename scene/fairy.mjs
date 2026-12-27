import * as T from 'three'

const V=T.Vector3
const {smoothstep,lerp}=T.MathUtils
const TAU=Math.PI*2,end=10.8
const standard=(color,roughness=.65)=>new T.MeshStandardMaterial({color,roughness})

function makeFairy(){
 const body=new T.Group(),head=new T.Group()
 const skin=standard(0xffbc8c),gold=standard(0xffd342,.41),hairShade=standard(0xe8a52f)
 const dress=standard(0x75ce33,.43),leaves=standard(0x52b532)
 const shoes=standard(0x4ea428),white=standard(0xfff7dc),blue=standard(0x3789ba),pupil=standard(0x29243b)
 const sphere=new T.SphereGeometry(1,20,14)
 function oval(parent,material,x,y,z,sx,sy,sz){
  const mesh=new T.Mesh(sphere,material)
  mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh)
  return mesh
 }
 function limb(parent,material,from,to,radius){
  const a=new V(...from),b=new V(...to),vector=b.clone().sub(a)
  const mid=a.addScaledVector(vector,.5)
  const segment=oval(parent,material,mid.x,mid.y,mid.z,radius,vector.length()*.67,radius)
  segment.quaternion.setFromUnitVectors(new V(0,1,0),vector.normalize())
 }
 head.position.set(0,3.75,.03);body.add(head)
 oval(head,skin,0,.03,.1,1.65,1.83,1.38)
 oval(head,gold,0,1,-.35,1.74,1.24,1.53)
 oval(head,hairShade,0,2.01,-.66,.93,.34,.93)
 oval(head,gold,0,2.61,-.73,1.01,.99,.96)
 oval(head,gold,-.61,1.09,.98,1.04,.51,.56).rotation.z=.42
 oval(head,gold,.87,1.21,.93,.75,.31,.48).rotation.z=-.53
 oval(head,skin,0,-.12,1.4,.17,.22,.24)
 const smile=standard(0xb65f56)
 oval(head,smile,.04,-.69,1.28,.41,.11,.14).rotation.z=.11
 for(const side of [-1,1]){
  oval(head,skin,side*1.52,-.15,0,.35,.52,.29)
  const eye=new T.Group()
  eye.position.set(side*.66,.09,1.28);eye.rotation.y=side*.27;head.add(eye)
  oval(eye,white,0,0,0,.47,.35,.14)
  oval(eye,blue,-side*.055,.003,.12,.24,.29,.077)
  oval(eye,pupil,-side*.045,.013,.18,.127,.192,.048)
  oval(eye,white,-.072,.115,.218,.078,.085,.036)
  oval(head,hairShade,side*.64,.58,1.21,.41,.082,.092).rotation.z=-side*.12
 }
 oval(body,skin,0,2.28,.04,.48,.64,.46)
 oval(body,dress,0,.86,.01,1.28,1.47,.83)
 const skirt=new T.Mesh(new T.LatheGeometry([
  new T.Vector2(0,-1.7),new T.Vector2(1.94,-1.64),new T.Vector2(1.54,-.78),new T.Vector2(.8,.4)
 ],28),dress)
 body.add(skirt)
 // Separate pointed panels give the dress its leaf-shaped hem.
 for(let i=0;i<8;i++){
  const angle=i*TAU/8
  const petal=oval(body,i%2?dress:leaves,1.39*Math.cos(angle),-1.03,1.12*Math.sin(angle),.66,1.23,.39)
  petal.rotation.order='YXZ'
  petal.rotation.y=Math.PI*.5-angle
  petal.rotation.x=-.44
 }
 const arms=[],legs=[]
 for(const side of [-1,1]){
  const arm=new T.Group()
  arm.position.set(side*1.02,1.64,.1);body.add(arm)
  limb(arm,skin,[0,0,0],[side*.65,-1.02,.09],.27)
  limb(arm,skin,[side*.65,-.99,.09],[side*1.25,-1.63,.45],.22)
  oval(arm,skin,side*1.33,-1.65,.5,.26,.32,.22)
  arms.push(arm)
  const leg=new T.Group()
  leg.position.set(side*.65,-1.15,0);body.add(leg)
  limb(leg,skin,[0,0,0],[side*.03,-1.48,.24],.34)
  limb(leg,skin,[side*.03,-1.45,.24],[side*.27,-2.8,-.04],.25)
  oval(leg,shoes,side*.25,-2.82,.19,.39,.3,.62)
  oval(leg,white,side*.25,-2.59,.61,.25,.25,.25)
  legs.push(leg)
 }
 const wingInk=new T.MeshStandardMaterial({
  color:0xfff1b1,emissive:0xa77328,emissiveIntensity:.56,roughness:.28,side:T.DoubleSide,
  transparent:true,opacity:.72,depthWrite:false,forceSinglePass:true
 })
 const wingVeins=new T.LineBasicMaterial({color:0xffe6a3,transparent:true,opacity:.68,depthWrite:false})
 function wingShape(points){
  const shape=new T.Shape()
  shape.moveTo(0,0)
  for(const p of points)shape.bezierCurveTo(...p)
  return shape
 }
 const silhouettes=[
  wingShape([[1.3,2.8,3.1,6.8,5.7,6.8],[7.6,6.7,6.0,2.4,0,0]]),
  wingShape([[2.2,1.0,6.9,1.4,6.4,-.97],[6.0,-2.9,2.4,-1.9,0,0]])
 ]
 const wings=[]
 for(const side of [-1,1]){
  const root=new T.Group(),panels=new T.Group()
  root.position.set(side*.55,1.28,-.67)
  panels.scale.x=side
  root.add(panels);body.add(root)
  for(const shape of silhouettes){
   const mesh=new T.Mesh(new T.ShapeGeometry(shape,18),wingInk)
   const outline=new T.LineLoop(new T.BufferGeometry().setFromPoints(shape.getPoints(24)),wingVeins)
   panels.add(mesh,outline)
  }
  for(const last of [[5.9,5.55],[5.9,-.98]]){
   const stem=new T.QuadraticBezierCurve(
    new T.Vector2(0,0),new T.Vector2(3.1,last[1]*.26),new T.Vector2(...last))
   panels.add(new T.Line(new T.BufferGeometry().setFromPoints(stem.getPoints(16)),wingVeins))
  }
  wings.push(root)
 }
 body.scale.setScalar(1.66)
 return {body,head,arms,legs,wings}
}

function makePixieDust(){
 const count=168,geometry=new T.BufferGeometry()
 const positions=new T.Float32BufferAttribute(count*3,3)
 const style=new T.Float32BufferAttribute(count*2,2)
 positions.setUsage(T.DynamicDrawUsage);style.setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',positions);geometry.setAttribute('style',style)
 const material=new T.ShaderMaterial({
  uniforms:{height:{value:800}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float height;
   attribute vec2 style;
   varying float strength;
   void main(){
    strength=style.y;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_PointSize=clamp(style.x*height*projectionMatrix[1][1]*.5,1.,96.);
   }
  `,
  fragmentShader:`
   varying float strength;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float r=length(p);
    float glow=exp(-7.*r*r);
    float flare=pow(max(0.,1.-.83*(sqrt(abs(p.x))+sqrt(abs(p.y)))),4.);
    vec3 gold=mix(vec3(1.,.49,.055),vec3(1.,.93,.56),glow);
    gl_FragColor=vec4(gold,(glow+flare*2.4)*strength*(1.-smoothstep(.74,1.,r)));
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
 const {body,head,arms,legs,wings}=makeFairy()
 const {points,positions,style,count}=makePixieDust()
 const effect=new T.Group()
 const light=new T.PointLight(0xffb129,0,82,2)
 effect.name='Tinker Bell flight'
 effect.add(body,points,light);scene.add(effect);effect.visible=false
 const route=new T.CatmullRomCurve3([
  [-9,50,-53],[21,53,-52],[49,67,-78],[78,66,-65],[99,71,-54],[133,127,-39],[150,151,-31]
 ].map(p=>new V(...p)))
 const point=new V()
 let time=0,active=false

 function flight(t,out){
  if(t<4.35)route.getPoint(.5*smoothstep(t,.08,4.35),out)
  else if(t<7.38){
   route.getPoint(.5,out)
   const turn=smoothstep(t,4.35,7.38)
   out.x+=4.7*Math.sin(TAU*turn)
   out.z+=4.4*Math.sin(Math.PI*turn)**2
  }else route.getPoint(.5+.5*smoothstep(t,7.38,10.08),out)
  out.y+=.93*Math.sin(t*4.7)*smoothstep(t,.45,1.8)
  return out
 }

 function cancel(){
  active=false
  effect.visible=false
  light.intensity=0
 }

 return {
  start(){
   if(active)return
   time=0
   active=true
   effect.visible=true
   body.visible=true
   flight(0,body.position)
   points.geometry.setDrawRange(0,0)
  },
  cancel,
  step(dt){
   if(!active)return false
   time+=dt
   if(time>=end){cancel();return true}
   const calm=reducedMotion.matches
   const t=time
   flight(t,body.position)
   const spin=calm?0:TAU*(smoothstep(t,2.15,3.05)+smoothstep(t,3.12,4.2))
   const glance=smoothstep(t,4.38,5.18)-smoothstep(t,6.02,7.05)
   body.rotation.set(-.34*smoothstep(t,7.34,9.02),lerp(1.5,2.19,smoothstep(t,1.28,2.85))+spin,
    calm?0:.2*Math.sin(t*2.8)*(1-smoothstep(t,4.05,4.5))-.14*smoothstep(t,7.4,8.6))
   head.rotation.y=glance*1.08-.81*(smoothstep(t,5.2,5.85)-smoothstep(t,6.65,7.18))
   head.rotation.x=.18*glance-.23*smoothstep(t,7.48,8.3)
   for(let i=0;i<2;i++){
    const side=i===0?-1:1
    wings[i].rotation.y=side*(calm?.39:.42+.84*Math.sin(t*32))
    arms[i].rotation.z=side*(.62+.3*Math.sin(t*3+i)+.41*smoothstep(t,7.34,9))
    legs[i].rotation.x=.23*Math.sin(t*5+i*1.9)-.46
   }
   body.visible=t<9.5
   light.position.copy(body.position)
   light.intensity=1100*smoothstep(t,.13,1.25)*(1-smoothstep(t,8.6,9.75))
   const n=calm?Math.floor(count*.5):count
   for(let i=0;i<n;i++){
    const ago=t-i*.0135
    const a=i*2.39996
    const trail=(i+1)/n
    flight(Math.max(0,ago),point)
    const spread=1.3+6.2*trail
    const twinkle=.65+.35*Math.sin(t*5.3+i)
    positions.setXYZ(i,point.x+spread*Math.cos(a),point.y-3-9*trail+1.9*Math.sin(a*.67),point.z+spread*Math.sin(a))
    const fade=smoothstep(ago,.3,1.43)*(1-smoothstep(ago,8.8,9.95))
    style.setXY(i,2.3+3.7*twinkle+(i%9===0?4:0),fade*(1-trail)*twinkle)
   }
   positions.needsUpdate=style.needsUpdate=true
   points.geometry.setDrawRange(0,n)
   return true
  }
 }
}
