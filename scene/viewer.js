import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {RoomControls,listenForTap,configureRoomOrbit,frameRoom} from './gestures.mjs'
import {installStars} from './stars.js'
import {createSpell} from './magic.mjs'
import {createSpellSound} from './sound.mjs'
import {createRoomSounds} from './room-sounds.mjs'
import {installOak,createBreeze,createFireflies} from './oak.mjs'
import {createSunlight} from './sunlight.mjs'
import {createCurtains} from './curtains.mjs'
import {createLava} from './lava.mjs'
import {createFairy} from './fairy.mjs'
import {installKeepsakes} from './keepsakes.mjs'
import reel from '../assets/room.wav'
import wandAudio from '../assets/wand.mp3'
import data from './room.glb'
const loading=document.getElementById('loading')
function loadError(){loading.textContent='Could not open the room. Try reloading in a browser with WebGL 2 enabled.'}
window.addEventListener('error',loadError,{once:true})
const scene=new T.Scene(),cam=new T.OrthographicCamera(-150,150,150,-150,.1,2000),r=new T.WebGLRenderer({antialias:true,alpha:true,stencil:true})
document.body.prepend(r.domElement)
r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
const orbit=new RoomControls(cam,r.domElement),center=new T.Vector3(78,41,-68)
orbit.target.copy(center);configureRoomOrbit(orbit)
function view(x,z,zoom=1){orbit.target.copy(center);cam.position.copy(center).add(new T.Vector3(x,265,z));cam.zoom=zoom;cam.updateProjectionMatrix();orbit.update()}
view(264,291)
const drawer=document.querySelector('#drawerToggle')
const toolbar=document.querySelector('#toolbar'),controls=document.querySelector('#controls')
const animations=document.querySelector('#animations')
const cameraViews=document.querySelector('#camera')
const tabs=[...controls.querySelectorAll('[role=tab]')]
function selectTab(selected){
 for(const tab of tabs){
  const current=tab===selected
  tab.setAttribute('aria-selected',current)
  tab.tabIndex=current?0:-1
  document.getElementById(tab.getAttribute('aria-controls')).hidden=!current
 }
}
for(const tab of tabs){
 tab.onclick=()=>selectTab(tab)
 tab.onkeydown=e=>{
  const index=tabs.indexOf(tab)
  const next={ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[e.key]
  if(next===undefined)return
  e.preventDefault()
  selectTab(tabs[next])
  tabs[next].focus()
 }
}
const canvas=r.domElement
function resize(){
 const {clientWidth:w,clientHeight:h}=canvas
 if(!w || !h)return
 // CSS owns the display size. Writing the old pixel width back to the canvas
 // can stretch the mobile viewport after a landscape-to-portrait rotation.
 const ratio=r.getPixelRatio()
 if(canvas.width!==Math.floor(w*ratio) || canvas.height!==Math.floor(h*ratio))r.setSize(w,h,false)
 const header=toolbar.getBoundingClientRect(),tab=drawer.getBoundingClientRect()
 // In short landscape layouts the controls sit at the sides of the room.
 const side=tab.left>w/2
 frameRoom(cam,w,h,side?header.top:header.bottom,h-(side?controls.getBoundingClientRect().top:tab.top))
}
function showControls(open){
 toolbar.hidden=controls.hidden=!open
 drawer.setAttribute('aria-expanded',open)
 drawer.querySelector('span').textContent=open?'Hide controls':'Show controls'
}
drawer.onclick=()=>showControls(controls.hidden)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape' && !controls.hidden){
  showControls(false)
  drawer.focus()
 }
})
resize()
const sky=new T.HemisphereLight(0xfff6ed,0xffd1ca,2.1),sun=new T.DirectionalLight(0xffebcc,2),pink=new T.PointLight(0xff2181,0,42),lamp=new T.PointLight(0xffb45b,0,75)
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
sun.position.set(42,280,32);sun.target.position.copy(center);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-150,right:150,top:150,bottom:-150,near:1,far:550});sun.shadow.normalBias=.16
pink.position.set(96,29,-19);lamp.position.set(149,13,-73)
const mainLight=new T.PointLight(0xffe5bd,0,205,2),projectorGlow=new T.PointLight(0x246dff,0,26,2)
projectorGlow.position.set(115,11,-56)
scene.add(mainLight,projectorGlow)
// Local fill for the vanity: the mirror wall blocks the room's sun from this angle.
const vanityLight=new T.PointLight(0xf6ffff,0,21,2)
vanityLight.position.set(73,32.8,-26.9)
vanityLight.castShadow=true
vanityLight.shadow.mapSize.set(512,512)
vanityLight.shadow.camera.near=.25
vanityLight.shadow.normalBias=.013
vanityLight.shadow.bias=-.0002
scene.add(sky,sun,sun.target,pink,lamp,vanityLight)
new GLTFLoader().parse(data.buffer,'',({scene:room})=>{
scene.add(room);const get=n=>room.getObjectByName(n)
room.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}})
installKeepsakes(get('Vanity_treasures'),get('Bedtime_doll'))
const noise=get('NoiseMachine').children[1];noise.material=noise.material.clone()
const dome=get('Star_dome'),slider=get('Star_switch'),apertures=get('Star_apertures')
const shade=get('Lamp_shade'),globe=get('Ceiling_globe'),plate=get('Entry_switch')
// The globe, cage and stem form one light source. Keep them out of every shadow map.
get('Pendant').traverse(part=>{part.castShadow=false})
globe.getWorldPosition(mainLight.position)
const rockers=plate.children.filter(o=>o.name.startsWith('Rocker'))
for(const part of [dome,shade,globe,apertures])part.material=part.material.clone()
const stars=installStars(room,dome)
const spell=createSpell(room,scene),castButton=document.querySelector('#magic')
const fairy=createFairy(scene,reducedMotion)
let fairyPending=false
const effects=createRoomSounds(reel)
const panes=[get('Window1'),get('Window2')]
const curtains=createCurtains(panes.map(w=>w.children.filter(o=>o.name.startsWith('Drape'))))
const oak=get('Garden_oak')
const daylight=installOak(oak,panes)
const windClock={value:0}
const fireflies=createFireflies(oak,windClock)
const breeze=createBreeze(oak,panes.map(w=>w.getObjectByName('Sky')),reducedMotion,windClock)
const sunlight=createSunlight(oak,panes,['Foundation','Storybook_rug','Rug_fauna','Trundle','Play_mat','Beanbag'].map(get),windClock)
const projector=get('Projector'),projectorHome=projector.position.y
const lava=createLava(room,get('Foundation'),['Storybook_rug','Rug_fauna'].map(get),[projector,get('Chair')],reducedMotion)
const sound=createSpellSound(new Audio(wandAudio),document.querySelector('#sound'),spell,effects)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)sound.pause()
 else sound.play()
})
castButton.disabled=false
let shot=null
function cast(preview=false){
 if(spell.active)return
 const direction=cam.position.clone().sub(orbit.target)
 const yaw=Math.atan2(direction.x,direction.z)
 if(!spell.start(yaw))return
 sound.start(preview)
 castButton.disabled=true
 // Follow the rising wand, then ease back to show the whole shower.
 const target=orbit.target.clone()
 if(cam.zoom>3 || (cam.zoom>1.55 && target.distanceTo(get('Magic_wand').position)>50)){
  target.copy(get('Magic_wand').position)
  cam.zoom=2.9
 }
 shot={target,yaw,zoom:cam.zoom,angle:orbit.getPolarAngle()}
 dirty=true
}
function followSpell(){
 const t=spell.time
 const focus=T.MathUtils.smoothstep(t,0,1.25)
 const wide=T.MathUtils.smoothstep(t,1.85,3.98)
 const yaw=shot.yaw,angle=T.MathUtils.lerp(shot.angle,1.02,focus)
 orbit.target.copy(shot.target).lerp(new T.Vector3(80,52,-42),focus).lerp(center,wide)
 cam.position.setFromSphericalCoords(450,angle,yaw).add(orbit.target)
 const close=T.MathUtils.lerp(shot.zoom,2.38,focus)
 cam.zoom=T.MathUtils.lerp(close,1,wide)
 cam.updateProjectionMatrix();orbit.update()
 if(wide===1)shot=null
}
orbit.addEventListener('start',()=>shot=null)
castButton.onclick=()=>cast()
const keys=['Trundle','Closet','Flower lid','Pink noise','Night','Stars','Lamp','Main light'],active=keys.map(()=>false),values=keys.map(()=>0)
const buttons=keys.map((k,i)=>{let el=document.createElement('button');el.textContent=k;el.setAttribute('aria-pressed',false);el.onclick=()=>toggle(i);animations.append(el);return el})
function windowsView(){
 shot=null
 orbit.target.set(79,53,-5)
 cam.position.set(79,203,-455)
 cam.zoom=2.18
 cam.updateProjectionMatrix();orbit.update();dirty=true
}
const curtainButton=document.createElement('button')
curtainButton.textContent='Curtains'
curtainButton.setAttribute('aria-pressed','false')
function drawCurtains(index){
 if(index===undefined)windowsView()
 const shut=curtains.toggle(index)
 curtainButton.setAttribute('aria-pressed',curtains.pressed)
 effects.action('Curtains',shut)
}
curtainButton.onclick=()=>drawCurtains()
animations.append(curtainButton)
const lavaButton=document.createElement('button')
lavaButton.textContent='Floor is lava'
function setLava(active){
 lava.set(active)
 lavaButton.setAttribute('aria-pressed',active)
 dirty=true
}
function toggleLava(){setLava(lavaButton.getAttribute('aria-pressed')!=='true')}
lavaButton.setAttribute('aria-pressed','false')
lavaButton.onclick=toggleLava
animations.append(lavaButton)
for(const [label,x,y,z,dx,dz,zoom,dy=184] of [['Projector',115,6,-55,88,330,13,202],['Poster',0,59,-112,360,47,5.4,46],
 ['Sloths',65.5,72,-135,0,360,2.42,40],['Kitty',154,62,-70,-380,22,5.3],['Vanity',79,35,-13,14,-332,2.88,151],
 ['Hello',79,65,0,0,-360,10.5,40],['Unicorn',132,12,-49,-350,118,5.8],['Bean bag',39,8,-19,110,-315,4.4],['Pickle',66.8,26.37,-20,105,-460,21.5,85],
 ['Snow globe',63,26,-15,-35,-440,40,94],['Baby',58.5,30,-111,175,25,11,435]]){
 const button=document.createElement('button');button.textContent=label;button.dataset.toy=label
 button.onclick=()=>{shot=null;orbit.target.set(x,y,z);cam.position.copy(orbit.target).add(new T.Vector3(dx,dy,dz));cam.zoom=zoom;cam.updateProjectionMatrix();orbit.update();dirty=true}
 cameraViews.append(button)
}
const windowsButton=document.createElement('button')
windowsButton.textContent=windowsButton.dataset.toy='Windows'
windowsButton.onclick=windowsView
cameraViews.append(windowsButton)
const fairyButton=document.createElement('button')
fairyButton.textContent='Fairies'
fairyButton.onclick=()=>{
 if(!active[2])toggle(2)
 else fairyPending=true
}
animations.append(fairyButton)
function toggle(i){
 if(i<2 || i===3)shot=null
 active[i]=!active[i]
 effects.action(keys[i],active[i])
 buttons[i].setAttribute('aria-pressed',active[i])
 if(i===1 && active[i])view(315,-172)
 if(i===2)fairyPending=active[i]
 if(i===3 && active[i])view(175,-310,1.35)
 if(i===0 && active[i])view(-172,320)
 if(i===4)document.body.classList.toggle('night',active[i])
}
document.querySelector('#reset').onclick=()=>{
 shot=null;effects.reset();spell.cancel();sound.stop();castButton.disabled=false
 fairyPending=false;fairy.cancel()
 active.fill(false)
 for(const button of buttons)button.setAttribute('aria-pressed',false)
 document.body.classList.remove('night')
 curtains.reset()
 curtainButton.setAttribute('aria-pressed','false')
 setLava(false)
 dirty=true;view(264,291)
}
// Use the same controls for the 3D objects and keyboard-accessible buttons.
const targets=new Map()
function bindControl(label,...roots){
 for(const name of roots){
  const root=get(name)
  if(root)targets.set(root,keys.indexOf(label))
 }
}
bindControl('Trundle','Trundle','Elora_Twin')
bindControl('Closet','Closet','ClosetDoor1','ClosetDoor-1')
bindControl('Flower lid','Flower_box','FlowerLid')
bindControl('Pink noise','NoiseMachine')
bindControl('Stars','Projector')
bindControl('Lamp','Reading_lamp')
bindControl('Main light','Entry_switch','Pendant')
for(const name of ['Magic_wand','Wand_rest'])targets.set(get(name),'cast')
targets.set(get('Vanity_treasures'),'lava')
panes.forEach((w,index)=>{
 for(const part of w.children){
  // Ignore the wall sections above and below the opening. Include the sash,
  // sill and rod so even a tap centered on the crossbar moves the curtains.
  if(/^(Drape|Sky)/.test(part.name) ||
     (part.position.y>=27 && part.position.y<=90))targets.set(part,{window:index})
 }
})
const ray=new T.Raycaster()
function pickControl(e){
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 for(const hit of ray.intersectObject(room)){
  let o=hit.object,control
  while(o && o.visible){
   if(targets.has(o))control=targets.get(o)
   o=o.parent
  }
  if(o)continue
  if(control!==undefined)return control
  // Allow a small margin around the tiny switch at dollhouse scale.
  if(hit.object.parent===plate.parent && hit.point.distanceTo(plate.position)<4.2)return targets.get(plate)
  break
 }
}
listenForTap(r.domElement,e=>{
 const control=pickControl(e)
 if(control==='cast')cast()
 else if(control==='lava')toggleLava()
 else if(control?.window!==undefined)drawCurtains(control.window)
 else if(control!==undefined)toggle(control)
})
r.domElement.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse' && !e.buttons)r.domElement.style.cursor=pickControl(e)===undefined?'grab':'pointer'
})
let last=0,dirty=true
orbit.addEventListener('change',()=>dirty=true)
const layout=new ResizeObserver(()=>{resize();dirty=true})
for(const box of [canvas,toolbar,drawer.parentElement])layout.observe(box)
function loop(now){
requestAnimationFrame(loop)
const elapsed=Math.max(0,(now-last)/1000),dt=Math.min(.06,elapsed),animationStep=Math.min(.14,elapsed);last=now
if(spell.active && !document.hidden){
 spell.step(sound.animationDelta(animationStep))
 if(!spell.active)sound.stop()
 if(shot)followSpell()
 castButton.disabled=spell.active
 dirty=true
}
if(curtains.step(animationStep))dirty=true
values.forEach((v,i)=>{
 const d=Number(active[i])-v
 if(!d)return
 dirty=true
 const step=i<3?animationStep*[.79,1.15,1.45][i]:dt*1.32
 values[i]+=Math.sign(d)*Math.min(Math.abs(d),step)
})
const swaying=!document.hidden && breeze(animationStep,cam,curtains.closed,sunlight.visible(cam))
const flowing=!document.hidden && lava.step(animationStep)
if(flowing && lava.solidsChanged)dirty=true
if(fairyPending && values[2]===1 && !document.hidden){
 fairyPending=false
 fairy.start()
}
const flying=!document.hidden && fairy.step(animationStep)
fairyButton.disabled=fairyPending || fairy.active
if(!dirty && !swaying && !flowing && !flying)return
// Animated effects can render without refreshing the room's shadow maps.
r.shadowMap.autoUpdate=dirty || flying
sun.shadow.autoUpdate=vanityLight.shadow.autoUpdate=dirty
dirty=false
let [t,c,f,p,n,star,reading,main]=values.map(v=>v*v*(3-2*v))
get('Trundle').position.z=-113+46.5*t;get('ClosetDoor1').rotation.y=-.91*c;get('ClosetDoor-1').rotation.y=.81*c;get('FlowerLid').position.y=13+8*f
get('WallWest').visible=cam.position.x>78;get('WallEast').visible=cam.position.x<78;get('WallNorth').visible=get('Dream_catcher').visible=cam.position.z>-68;get('WallSouth').visible=get('Mirror').visible=cam.position.z< -68
pink.intensity=325*p;noise.material.color.set(0xfff4fc).lerp(new T.Color(0xff2181),p);noise.material.emissive.set(0xff128a).multiplyScalar(p*1.7)
vanityLight.intensity=178*(1-.97*n);lamp.intensity=1490*reading
shade.material.emissive.set(0xffbd61).multiplyScalar(1.22*reading)
mainLight.intensity=(5500+6200*n)*main
globe.material.emissive.set(0xffdfaa).multiplyScalar(1.75*main)
for(const rocker of rockers)rocker.rotation.x=.26*main-.13
const starPower=star*lava.projectorLight
stars.power.value=starPower
if(starPower)dome.localToWorld(stars.origin.set(0,2.24,0))
slider.position.y=.48*star
dome.material.emissive.set(0x1643c9).multiplyScalar(.78*starPower)
apertures.material.emissive.set(0x9ddfff).multiplyScalar(3*starPower)
projectorGlow.intensity=235*starPower
projectorGlow.position.y=11+projector.position.y-projectorHome
sky.intensity=2.1-1.33*n-.16*main*(1-n);sky.color.set(0xfff6ed).lerp(new T.Color(0x747be9),n);sun.intensity=2-1.76*n
const filtered=curtains.closed*(1-n)
sky.intensity*=1-.22*filtered
sun.intensity*=1-.54*filtered
daylight(n)
fireflies(n,curtains.closed)
const glow=spell.glow
if(glow>0){
 sky.color.lerp(spell.color,.61*glow)
 sky.intensity*=1-.39*glow;sun.intensity*=1-.72*glow
 mainLight.intensity*=1-.48*glow
}
sunlight.update(r,n,glow)
r.render(scene,cam)
if(loading.isConnected)loading.remove()
}
if(location.hash==='#moonlight' || location.hash==='#fireflies'){
 const night=keys.indexOf('Night')
 toggle(night)
 values[night]=1
}
if(location.hash==='#sunlight' || location.hash==='#moonlight'){
 orbit.target.set(73,4,-58)
 cam.position.set(138,404,133)
 cam.zoom=2.05
 cam.updateProjectionMatrix();orbit.update()
}
if(location.hash==='#fireflies')windowsView()
if(location.hash==='#magic')cast(true)
if(location.hash==='#stars'){
 toggle(keys.indexOf('Night'))
 toggle(keys.indexOf('Stars'))
}
for(const button of document.querySelectorAll('[data-toy]')){
 if(location.hash==='#'+button.dataset.toy.toLowerCase().replaceAll(' ','-'))button.click()
}
requestAnimationFrame(loop)
},loadError)
