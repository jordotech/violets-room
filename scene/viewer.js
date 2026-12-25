import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import data from './room.glb'
const loading=document.getElementById('loading')
function loadError(){loading.textContent='Could not open the room. Try reloading in a browser with WebGL 2 enabled.'}
window.addEventListener('error',loadError,{once:true})
const scene=new T.Scene(),cam=new T.OrthographicCamera(-150,150,150,-150,.1,2000),r=new T.WebGLRenderer({antialias:true,alpha:true})
document.body.prepend(r.domElement)
r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
const orbit=new OrbitControls(cam,r.domElement),center=new T.Vector3(78,41,-68)
orbit.target.copy(center);orbit.maxPolarAngle=1.47;orbit.minPolarAngle=.15;orbit.minZoom=.7;orbit.maxZoom=46
function view(x,z,zoom=1){orbit.target.copy(center);cam.position.copy(center).add(new T.Vector3(x,265,z));cam.zoom=zoom;cam.updateProjectionMatrix();orbit.update()}
view(264,291)
function resize(){const w=innerWidth,h=innerHeight;r.setSize(w,h);cam.right=139*Math.max(w/h,1);cam.left=-cam.right;cam.top=cam.right*h/w;cam.bottom=-cam.top;cam.updateProjectionMatrix()}
onresize=resize;resize()
const sky=new T.HemisphereLight(0xfff6ed,0xffd1ca,2.1),sun=new T.DirectionalLight(0xffebcc,2),pink=new T.PointLight(0xff2181,0,42),lamp=new T.PointLight(0xffb45b,0,75)
sun.position.set(42,280,32);sun.target.position.copy(center);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-150,right:150,top:150,bottom:-150,near:1,far:550});sun.shadow.normalBias=.16
pink.position.set(96,29,-19);lamp.position.set(141,17,-73)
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
const noise=get('NoiseMachine').children[1];noise.material=noise.material.clone()
const keys=['Trundle','Closet','Flower lid','Pink light','Night','Pendant'],active=keys.map(()=>false),values=keys.map(()=>0)
const buttons=keys.map((k,i)=>{let el=document.createElement('button');el.textContent=k;el.setAttribute('aria-pressed',false);el.onclick=()=>toggle(i);document.querySelector('nav').append(el);return el})
for(const [label,x,y,z,dx,dz,zoom] of [['Poster',0,59,-112,360,47,5.4],['Kitty',154,62,-70,-380,22,5.3],['Vanity',79,25,-13,85,-312,4.65],['Unicorn',132,12,-49,-350,118,5.8],['Bean bag',39,8,-19,110,-315,4.4],['Pickle',66.8,26.37,-20,105,-460,21.5]]){
 const button=document.createElement('button');button.textContent=label;button.dataset.toy=label
 button.onclick=()=>{orbit.target.set(x,y,z);cam.position.copy(orbit.target).add(new T.Vector3(dx,label==="Poster"?46:label==="Pickle"?85:184,dz));cam.zoom=zoom;cam.updateProjectionMatrix();orbit.update();dirty=true}
 document.querySelector('nav').append(button)
}
function toggle(i){active[i]=!active[i];buttons[i].setAttribute('aria-pressed',active[i]);if(i===1&&active[i])view(315,-172);if(i===3&&active[i])view(175,-310,1.35);if(i===0&&active[i])view(-172,320);if(i===4)document.body.classList.toggle('night',active[i])}
document.querySelector('#reset').onclick=()=>{active.forEach((a,i)=>{if(a)toggle(i)});view(264,291)}
const ray=new T.Raycaster();let start
r.domElement.addEventListener('pointerdown',e=>start=[e.clientX,e.clientY])
r.domElement.addEventListener('pointerup',e=>{
if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return
ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
for(const hit of ray.intersectObject(room)){
let o=hit.object,n='';while(o&&o.visible){n+=o.name+' ';o=o.parent}if(o)continue
const i=[/Trundle|Elora/,/Closet/,/Flower/,/NoiseMachine/,/Projector/,/Pendant/].findIndex(re=>re.test(n));if(i>=0)toggle(i);break
}})
let last=0,dirty=true;orbit.addEventListener('change',()=>dirty=true);addEventListener('resize',()=>dirty=true)
function loop(now){
requestAnimationFrame(loop)
const dt=Math.min(.06,(now-last)/1000);last=now
values.forEach((v,i)=>{let d=Number(active[i])-v;if(d){dirty=true;values[i]+=Math.sign(d)*Math.min(Math.abs(d),dt*1.32)}})
if(!dirty)return;dirty=false
let [t,c,f,p,n,h]=values.map(v=>v*v*(3-2*v))
get('Trundle').position.z=-113+46.5*t;get('ClosetDoor1').rotation.y=-.91*c;get('ClosetDoor-1').rotation.y=.81*c;get('FlowerLid').position.y=13+8*f
get('Pendant').visible=!!h
get('WallWest').visible=cam.position.x>78;get('WallEast').visible=cam.position.x<78;get('WallNorth').visible=get('Dream_catcher').visible=cam.position.z>-68;get('WallSouth').visible=get('Mirror').visible=cam.position.z< -68
pink.intensity=325*p;noise.material.color.set(0xfff4fc).lerp(new T.Color(0xff2181),p);noise.material.emissive.set(0xff128a).multiplyScalar(p*1.7)
vanityLight.intensity=178*(1-.97*n);lamp.intensity=1550*n;sky.intensity=2.1-1.33*n;sky.color.set(0xfff6ed).lerp(new T.Color(0x747be9),n);sun.intensity=2-1.76*n
r.render(scene,cam)
if(loading.isConnected)loading.remove()
}
if(location.hash==='#kitty')document.querySelector('[data-toy="Kitty"]').click()
if(location.hash==='#poster')document.querySelector('[data-toy="Poster"]').click()
if(location.hash==='#vanity')document.querySelector('[data-toy="Vanity"]').click()
if(location.hash==='#pickle')document.querySelector('[data-toy="Pickle"]').click()
requestAnimationFrame(loop)
},loadError)
