// The embedded reel has ten 1.4-second slots. Switches click in both directions.
const slots=['creak','close','out','in','draw','part','lamp','switch','lift','lid']
const pairs={
 Closet:['close','creak'], Trundle:['in','out'], Curtains:['part','draw'],
 Lamp:['lamp','lamp'], 'Main light':['switch','switch'], 'Flower lid':['lid','lift']
}
export function cueFor(key,on){return pairs[key]?.[Number(on)]}

// Equal energy per octave. Independent, circular bands of random samples
// avoid a click at the loop boundary and need no ongoing JS work.
export function pinkNoise(rate){
 const data=new Float32Array(2**Math.ceil(Math.log2(rate*4)))
 for(let step=1;step<=rate/80;step*=2){
  const first=Math.random()-.5
  let from=first
  for(let i=0;i<data.length;i+=step){
   const to=i+step===data.length?first:Math.random()-.5
   for(let j=0;j<step;j++)data[i+j]+=.032*(from+(to-from)*j/step)
   from=to
  }
 }
 return data
}

export function createRoomSounds(reel){
 let ctx,bank,noise,playing=false,enabled=true
 const live=new Map()
 function unlock(){
  if(!window.AudioContext)return false
  if(!ctx){
   ctx=new AudioContext()
   bank=ctx.decodeAudioData(reel.slice().buffer).catch(()=>null)
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
  return true
 }
 function stop(key,fade=.035){
  const item=live.get(key)
  if(!item)return
  live.delete(key)
  const {source,volume}=item
  if(!source.buffer)return
  const gain=volume.gain,now=ctx.currentTime
  gain.cancelScheduledValues(now)
  gain.setValueAtTime(gain.value,now)
  gain.linearRampToValueAtTime(0,now+fade)
  source.stop(now+fade)
 }
 function start(key,slot){
  if(!enabled || !unlock())return
  const source=ctx.createBufferSource(),volume=ctx.createGain()
  live.set(key,{source,volume})
  source.connect(volume).connect(ctx.destination)
  source.onended=()=>{if(live.get(key)?.source===source)live.delete(key)}
  if(slot==='pink'){
   if(!noise){
    const signal=pinkNoise(ctx.sampleRate)
    noise=ctx.createBuffer(1,signal.length,ctx.sampleRate)
    noise.copyToChannel(signal,0)
   }
   source.buffer=noise
   source.loop=true
   volume.gain.setValueAtTime(0,ctx.currentTime)
   volume.gain.linearRampToValueAtTime(1,ctx.currentTime+.38)
   source.start()
   return
  }
  bank.then(buffer=>{
   if(!buffer || live.get(key)?.source!==source)return
   source.buffer=buffer
   source.start(0,slots.indexOf(slot)*1.4,1.4)
  })
 }
 return {
  action(key,on){
   if(key==='Pink noise'){
    playing=on
    stop(key,.28)
    if(on)start(key,'pink')
    return
   }
   const cue=cueFor(key,on)
   if(!cue)return
   stop(key)
   start(key,cue)
  },
  pause(){
   enabled=false
   for(const key of live.keys())stop(key)
  },
  play(){
   enabled=true
   if(playing && !live.has('Pink noise'))start('Pink noise','pink')
  },
  reset(){
   playing=false
   for(const key of live.keys())stop(key)
  }
 }
}
