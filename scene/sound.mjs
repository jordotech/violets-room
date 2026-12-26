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
  sync(){
   // Catch up after a slow frame or interrupted playback without constant seeks.
   if(!track.paused && !track.seeking && Math.abs(track.currentTime-spell.time)>.22){
    track.currentTime=spell.time
   }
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
