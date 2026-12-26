import test from 'node:test'
import assert from 'node:assert/strict'
import {createSpellSound} from '../scene/sound.mjs'
import {pinkNoise,cueFor} from '../scene/room-sounds.mjs'

test('two directions have their own sounds and projection is silent',()=>{
 for(const key of ['Trundle','Closet','Curtains','Flower lid']){
  assert.ok(cueFor(key,true))
  assert.ok(cueFor(key,false))
  assert.notEqual(cueFor(key,true),cueFor(key,false))
 }
 assert.equal(cueFor('Lamp',false),'lamp')
 assert.equal(cueFor('Main light',true),'switch')
 for(const key of ['Stars','Projector','Night','Pendant'])assert.equal(cueFor(key,true),undefined)
})

test('pink noise is soft and has more bass than treble',()=>{
 const signal=pinkNoise(48000)
 const rms=s=>Math.sqrt(s.reduce((sum,x)=>sum+x*x,0)/s.length)
 const level=rms(signal)
 assert.ok(level>.009 && level<.05)
 assert.ok(rms(signal.slice(1).map((x,i)=>x-signal[i]))<level)
 assert.ok(signal.length>=48000*4)
})

test('speaker and visibility changes control both spell and room audio',()=>{
 const events=[]
 const effects={pause:()=>events.push('quiet'),play:()=>events.push('resume')}
 const button={setAttribute(){}}
 const sound=createSpellSound({pause(){}},button,{active:false},effects)
 button.onclick()
 sound.play()
 assert.deepEqual(events,['quiet'])
 button.onclick()
 sound.pause()
 sound.play()
 assert.deepEqual(events,['quiet','resume','quiet','resume'])
})

test('reversing while the reel is still decoding cancels the first sound',async t=>{
 const {createRoomSounds}=await import('../scene/room-sounds.mjs')
 const started=[]
 class AudioContext{
  state='running'
  async decodeAudioData(){return {}}
  createBufferSource(){
   return {connect:x=>x,start:(_,offset)=>started.push(offset),stop(){if(!this.buffer)throw Error('Not started')}}
  }
  createGain(){return {gain:{cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){}},connect(){}}}
 }
 globalThis.window={AudioContext}
 globalThis.AudioContext=AudioContext
 t.after(()=>{delete globalThis.window;delete globalThis.AudioContext})
 const audio=createRoomSounds(new Uint8Array())
 audio.action('Closet',true)
 audio.action('Closet',false)
 await new Promise(r=>setImmediate(r))
 assert.deepEqual(started,[1.4])
})
