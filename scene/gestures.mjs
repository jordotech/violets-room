import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'

// OrbitControls divides the current finger spacing by the previous one.
// Ignore a collapsed pinch instead of feeding zero or NaN into the camera.
export class RoomControls extends OrbitControls {
 _dollyOut(scale){
  if(scale>0 && Number.isFinite(scale))super._dollyOut(scale)
 }
}

// A tap is a single pointer that stays close to where it started throughout.
// OrbitControls handles the actual rotating, pinching and panning.
export function listenForTap(canvas,onTap){
 let candidate
 const cancel=()=>{candidate=undefined}
 canvas.addEventListener('pointerdown',e=>{
  candidate=e.isPrimary && e.button===0 ? e : undefined
 })
 function check(e){
  if(!candidate)return
  const tolerance=candidate.pointerType==='touch'?10:5
  if(candidate.pointerId!==e.pointerId ||
     Math.hypot(e.clientX-candidate.clientX,e.clientY-candidate.clientY)>tolerance)cancel()
 }
 canvas.addEventListener('pointermove',check)
 canvas.addEventListener('pointercancel',cancel)
 canvas.addEventListener('lostpointercapture',cancel)
 canvas.addEventListener('pointerup',e=>{
  check(e)
  if(!candidate)return
  cancel()
  onTap(e)
 })
}

// Keep the point under a pinch centered between the fingertips, and move
// camera and target together when the player pans past a wall.
export function configureRoomOrbit(orbit){
 orbit.zoomToCursor=true
 orbit.maxPolarAngle=1.47
 orbit.minPolarAngle=.15
 orbit.minZoom=.7
 orbit.maxZoom=46
 const delta=orbit.target.clone()
 orbit.addEventListener('change',()=>{
  const t=orbit.target
  delta.set(Math.max(0,Math.min(157,t.x)),Math.max(0,Math.min(108,t.y)),Math.max(-137,Math.min(0,t.z))).sub(t)
  if(delta.lengthSq()>0){
   t.add(delta)
   orbit.object.position.add(delta)
   orbit.object.updateMatrixWorld()
  }
 })
}

// Keep the full canvas for gestures and close-ups. Offset its projection so
// the target lands halfway between the title bar and the drawer at any zoom.
export function frameRoom(camera,width,height,top,bottom){
 const scale=Math.max(253/width,237/Math.max(1,height-top-bottom))
 camera.right=width*scale/2
 camera.left=-camera.right
 camera.top=height*scale/2
 camera.bottom=-camera.top
 camera.setViewOffset(width,height,0,(bottom-top)/2,width,height)
}
