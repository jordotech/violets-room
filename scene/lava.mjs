import * as T from 'three'

const width=157,depth=137,drainSeconds=8.4
const {smoothstep}=T.MathUtils

// The pool uses local XY coordinates, with Z as height above the floor.
const poolShape=`
uniform float lavaTime,fill,draining;

float poolEdge(vec2 p){
 vec2 q=p/vec2(78.5,68.5);
 float a=atan(q.y,q.x+.0001);
 float retreat=pow(smoothstep(.04,1.,draining),.86);
 float lobes=.065*sin(3.*a+.7*draining)+.031*cos(7.*a-.5*draining);
 return mix(1.58,.061,retreat)+sin(retreat*3.14159)*lobes-length(q);
}

float poolHeight(vec2 p){
 float distanceToDrain=length(p);
 float wet=smoothstep(-.008,mix(.085,.037,draining),poolEdge(p));
 float surface=(7.6*fill-.2)*mix(1.,.18,smoothstep(0.,.79,draining));
 float waves=1.06*sin(dot(p,vec2(.105,.13))-2.5*lavaTime)
   +.52*sin(dot(p,vec2(-.16,.088))-3.2*lavaTime)
   +.43*sin(.29*distanceToDrain-3.6*lavaTime);
 float wall=min(78.5-abs(p.x),68.5-abs(p.y));
 surface+=(waves-.65*(1.-smoothstep(0.,3.,wall)))*fill*(1.-.84*draining);
 float throat=mix(.0029,.012,smoothstep(.4,.9,draining));
 float funnel=exp(-distanceToDrain*distanceToDrain*throat);
 surface-=(surface+.39)*funnel*smoothstep(0.,.75,draining);
 surface-=2.*smoothstep(.94,1.,draining);
 return mix(-.28,surface,wet);
}
`

const lavaPattern=poolShape+`
varying vec2 lavaPosition;
varying float lavaHeight,lavaTop;

vec2 cellSeed(vec2 cell){
 vec3 p=fract(vec3(cell.xyx)*vec3(.1031,.1030,.0973));
 p+=dot(p,p.yzx+33.33);
 return fract((p.xx+p.yz)*p.zy);
}

float crustEdges(vec2 p){
 vec2 cell=floor(p),local=fract(p);
 float nearest=8.,second=8.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
  vec2 offset=vec2(float(x),float(y));
  vec2 delta=offset+.15+.7*cellSeed(cell+offset)-local;
  float distance2=dot(delta,delta);
  second=min(second,max(nearest,distance2));
  nearest=min(nearest,distance2);
 }
 return second-nearest;
}

vec3 moltenFloor(){
 float r=length(lavaPosition);
 float a=atan(lavaPosition.y,lavaPosition.x+.0001);
 float swirl=smoothstep(0.,.32,draining);
 // Wind inward at a rate determined only by drain progress.
 float turn=draining*(2.8+2.2/(1.+.055*r));
 mat2 twist=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
 vec2 p=twist*lavaPosition*.085/max(.44,1.-draining*.56);
 p+=vec2(.058,-.039)*lavaTime;
 p+=.25*sin(p.yx*2.4+vec2(.38,-.32)*lavaTime)+.1*sin(p.yx*6.1+p*3.8);
 float edge=crustEdges(p);
 float hot=1.-smoothstep(.025,.22,edge);
 float rim=1.-smoothstep(.17,.47,edge);
 float ripples=.5+.5*sin(p.x*10.+p.y*9.+2.*sin(p.y*7.)-1.5*lavaTime);
 vec3 crust=mix(vec3(.061,.008,.004),vec3(.24,.035,.009),ripples);
 vec3 molten=mix(vec3(1.,.112,.008),vec3(1.,.64,.07),ripples);
 vec3 lava=mix(mix(crust,vec3(.69,.068,.007),rim),molten,hot);
 float currents=.5+.5*sin(4.*a+18.*log(1.+r*.065)+3.4*draining);
 lava=mix(lava,molten,pow(currents,5.)*.47*swirl);
 float lip=(1.-smoothstep(.023,.105,poolEdge(lavaPosition)))*smoothstep(.055,.34,draining);
 float sideDepth=smoothstep(0.,6.6,lavaHeight);
 vec3 side=mix(vec3(.18,.021,.004),vec3(.96,.19,.013),sideDepth)+lava*.22;
 return mix(side,lava,lavaTop)+lip*vec3(.59,.1,.004);
}
`

function makeSurface(uniforms){
 const material=new T.MeshStandardMaterial({roughness:.31,metalness:.12})
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader=poolShape+`
   varying vec2 lavaPosition;
   varying float lavaHeight,lavaTop;
  `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
   #include <beginnormal_vertex>
   float surface=poolHeight(position.xy);
   if(normal.z>.5){
    vec2 slope=vec2(surface-poolHeight(position.xy+vec2(.5,0.)),
                    surface-poolHeight(position.xy+vec2(0.,.5)));
    objectNormal=normalize(vec3(slope,.5));
   }
  `).replace('#include <begin_vertex>',`
   #include <begin_vertex>
   lavaPosition=position.xy;
   lavaTop=max(0.,normal.z);
   transformed.z=mix(-.28,surface,position.z);
   lavaHeight=transformed.z;
  `)
  shader.fragmentShader=lavaPattern+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   if(lavaHeight<.018 || poolEdge(lavaPosition)<0.)discard;
   vec3 lavaColor=moltenFloor();
   diffuseColor.rgb*=lavaColor*.65;
  `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance+=lavaColor*.84;
  `)
 }
 // Side strips join the surface so the raised liquid has a visible depth.
 const geometry=new T.BoxGeometry(width,depth,1,64,56,1).translate(0,0,.5)
 const surface=new T.Mesh(geometry,material)
 surface.name='Lava surface'
 surface.frustumCulled=false
 surface.receiveShadow=true
 return surface
}

function makeBubbles(uniforms){
 const instances=48
 const dome=new T.SphereGeometry(1,16,10,0,2*Math.PI,0,Math.PI/2).rotateX(Math.PI/2)
 const circle=new T.RingGeometry(.87,1,24)
 const phases=new Float32Array(instances*2)
 const phase=new T.InstancedBufferAttribute(phases,2)
 dome.setAttribute('bubble',phase)
 circle.setAttribute('bubble',phase)
 const timing=poolShape+`
  attribute vec2 bubble;
  float cycle(){return fract(lavaTime*(.26+bubble.x*.16)+bubble.y);}
  float live(vec2 p){return smoothstep(.12,.72,fill)*(1.-smoothstep(.48,.78,draining))
    *smoothstep(.013,.16,poolEdge(p));}
 `
 const gloss=new T.MeshStandardMaterial({roughness:.24,metalness:.1,color:0xfe791b,emissive:0xbd3205,emissiveIntensity:.67})
 gloss.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader=timing+'varying vec3 bubbleNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec2 p=instanceMatrix[3].xy;
   float t=cycle();
   float size=(2.2+4.4*bubble.x)*smoothstep(.09,.49,t)*(1.-smoothstep(.63,.70,t))*live(p);
   bubbleNormal=position;
   transformed*=vec3(size,size,size*.82);
   transformed.z+=poolHeight(p)-.14;
  `)
  shader.fragmentShader='varying vec3 bubbleNormal;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float cap=bubbleNormal.z;
   float highlight=pow(max(0.,dot(normalize(bubbleNormal),vec3(-.35,.26,.9))),23.);
   totalEmissiveRadiance*=mix(vec3(2.1,3.,.7),vec3(.68,.84,.66),smoothstep(.12,.76,cap));
   totalEmissiveRadiance+=vec3(1.4,.73,.18)*highlight;
  `)
 }
 const ripple=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  blending:T.AdditiveBlending,
  vertexShader:timing+`
   varying float opacity;
   void main(){
    vec2 p=instanceMatrix[3].xy;
    float t=cycle(),spread=smoothstep(.63,1.,t);
    opacity=smoothstep(.62,.69,t)*(1.-spread)*live(p);
    vec2 ripple=p+position.xy*(2.2+4.4*bubble.x)*(1.+1.71*spread);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(ripple,poolHeight(ripple)+.09,1.);
   }
  `,
  fragmentShader:`
   varying float opacity;
   void main(){gl_FragColor=vec4(1.,.48,.08,.76*opacity);}
  `
 })
 const caps=new T.InstancedMesh(dome,gloss,instances),rings=new T.InstancedMesh(circle,ripple,instances)
 caps.frustumCulled=rings.frustumCulled=false
 rings.renderOrder=1
 const matrix=new T.Matrix4()
 let seed=56
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 for(let i=0;i<instances;i++){
  const x=(i%8+.2+random()*.6)*width/8-width/2
  const y=(Math.floor(i/8)+.19+random()*.62)*depth/6-depth/2
  phases[i*2]=random()
  phases[i*2+1]=random()
  matrix.makeTranslation(x,y,0)
  caps.setMatrixAt(i,matrix);rings.setMatrixAt(i,matrix)
 }
 return [caps,rings]
}

function makeDrain(){
 const grate=new T.Group()
 grate.name='Lava drain'
 const iron=new T.MeshStandardMaterial({color:0x63545b,metalness:.56,roughness:.48})
 const hole=new T.Mesh(new T.CircleGeometry(6.8,40),new T.MeshBasicMaterial({color:0x211015}))
 hole.position.z=.06
 grate.add(hole)
 const rim=new T.Mesh(new T.TorusGeometry(6.7,.48,8,40),iron)
 rim.position.z=.29
 grate.add(rim)
 for(const x of [-4.5,-2.25,0,2.25,4.5]){
  const bar=new T.Mesh(new T.BoxGeometry(.78,2*Math.sqrt(39-x*x),.29),iron)
  bar.position.set(x,0,.24)
  grate.add(bar)
 }
 return grate
}

export function createLava(room,foundation,rugs,props,reducedMotion){
 const uniforms={lavaTime:{value:0},fill:{value:0},draining:{value:0}}
 const {lavaTime,fill,draining}=uniforms
 const pool=new T.Group()
 pool.name='Lava pool'
 pool.rotation.x=-Math.PI/2
 pool.position.set(width/2,0,-depth/2)
 const surface=makeSurface(uniforms)
 const bubbles=makeBubbles(uniforms),grate=makeDrain()
 pool.add(surface,...bubbles,grate)
 foundation.add(pool)
 const glow=new T.PointLight(0xff4811,0,132,2)
 glow.position.set(width/2,18,-depth/2)
 room.add(glow)
 const floaters=props.map(object=>{
  const top=new T.Box3().setFromObject(object).max.y
  return {object,home:object.position.y,roll:object.rotation.z,top}
 })

 let active=false,level=0,age=0
 let projectorLight=1,solidsChanged=false
 function renderState(){
  const d=draining.value
  const wet=level>0 && d<1
  const still=reducedMotion.matches
  const rugsVisible=!wet || (!d && fill.value<.17)
  solidsChanged=false
  pool.visible=wet
  grate.visible=d>0 && wet
  for(const bubble of bubbles)bubble.visible=!still && wet
  for(const rug of rugs){
   if(rug.visible!==rugsVisible)solidsChanged=true
   rug.visible=rugsVisible
  }
  glow.intensity=wet?1600*fill.value*(1-smoothstep(d,.13,1)):0

  floaters.forEach(({object,home,roll,top},i)=>{
   const afloat=smoothstep(fill.value,.09,.7)
   const plunge=(still?Number(wet):smoothstep(age,2.2+i*.26,5.2+i*.39))
    *(1-smoothstep(d,.79,.995))
   const wave=age*(i?4.1:5.2)+i*1.8
   const bob=still?0:afloat*(1-plunge)*(2.05+1.85*Math.sin(wave))
   const y=wet?home+bob-(top+2.9)*plunge:home
   const angle=wet && !still?roll+Math.sin(wave*.76)*afloat*(1-plunge)*.12:roll
   const visible=y-home+top>0
   if(object.position.y!==y || object.rotation.z!==angle || object.visible!==visible)solidsChanged=true
   object.position.y=y
   object.rotation.z=angle
   object.visible=visible
   if(i===0)projectorLight=wet?1-smoothstep(plunge,.18,.87):1
  })
 }

 function settle(){
  level=Number(active)
  fill.value=level
  draining.value=0
  age=0
  lavaTime.value=0
  renderState()
 }
 renderState()

 return {
  set(value){
   active=value
   if(reducedMotion.matches)settle()
  },
  step(elapsed){
   if(reducedMotion.matches){
    const changed=level!==Number(active) || draining.value!==0 || age!==0
    if(changed)settle()
    else solidsChanged=false
    return changed
   }
   if(!active && !level){solidsChanged=false;return false}
   lavaTime.value+=elapsed*(active?1:.22)
   age+=elapsed
   if(active){
    level=Math.min(1,level+elapsed/2.65)
    draining.value=Math.max(0,draining.value-elapsed/2.2)
   }else{
    draining.value=Math.min(1,draining.value+elapsed/drainSeconds)
    if(draining.value===1)level=0
   }
   fill.value=smoothstep(level,0,1)
   renderState()
   if(!level){draining.value=0;lavaTime.value=0;age=0}
   return true
  },
  get projectorLight(){return projectorLight},
  get solidsChanged(){return solidsChanged}
 }
}
