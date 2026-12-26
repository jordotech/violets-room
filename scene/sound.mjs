// Use one embedded recording. A tap must call play() in the same gesture on iPad.
export function createSpellSound(track,button,spell){
 let muted=false,waiting=false,request=0
 function update(){
  const enabled=!muted && !waiting
  button.setAttribute('aria-pressed',enabled)
  button.title=enabled?'Mute wand sounds':'Play wand sounds'
 }
 function play(){
  if(!spell.active || muted || waiting)return
  const id=++request
  track.currentTime=spell.time
  track.play().catch(()=>{
   if(id!==request)return
   waiting=true
   update()
  })
 }
 function pause(){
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
   pause()
   track.currentTime=0
   waiting=false
   update()
  }
 }
}
