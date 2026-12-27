// Use one embedded recording. A tap must call play() in the same gesture on iPad.
export function createSpellSound(track,button,spell,effects){
 let muted=false,waiting=false,request=0
 function update(){
  const enabled=!muted && !waiting
  button.setAttribute('aria-pressed',enabled)
  button.title=enabled?'Mute room sounds':'Play room sounds'
 }
 function play(){
  if(muted || waiting)return
  effects?.play()
  if(!spell.active)return
  const id=++request
  track.currentTime=spell.time
  track.play().catch(()=>{
   if(id!==request)return
   effects?.pause()
   waiting=true
   update()
  })
 }
 function pause(){
  effects?.pause()
  request++
  track.pause()
 }
 button.onclick=()=>{
  muted=!muted && !waiting
  waiting=false
  update()
  if(muted)pause()
  else play()
 }
 update()
 return {
  start(preview=false){
   waiting=preview
   if(preview)effects?.pause()
   update()
   play()
  },
  animationDelta(elapsed){
   // Let the recording run continuously. A delayed render catches up to the sound.
   if(!track.paused && !track.ended && !waiting && !muted){
    return Math.max(0,track.currentTime-spell.time)
   }
   return elapsed
  },
  pause,play,
  stop(){
   request++
   track.pause()
   if(waiting && !muted)effects?.play()
   track.currentTime=0
   waiting=false
   update()
  }
 }
}
