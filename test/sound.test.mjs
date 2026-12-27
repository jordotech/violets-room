import test from 'node:test'
import assert from 'node:assert/strict'
import {createSpellSound} from '../scene/sound.mjs'

function setup(){
 const spell={active:true,time:0}
 const track={
  paused:true,currentTime:0,starts:[],
  play(){this.starts.push(this.currentTime);this.paused=false;return Promise.resolve()},
  pause(){this.paused=true}
 }
 const button={setAttribute(key,value){this[key]=String(value)}}
 const sound=createSpellSound(track,button,spell)
 return {track,button,sound,spell}
}

test('tap starts sound immediately, mute and unmute follow the current flourish',()=>{
 const {track,button,sound,spell}=setup()
 sound.start()
 assert.deepEqual(track.starts,[0])
 button.onclick()
 assert.ok(track.paused)
 spell.time=4.5
 button.onclick()
 assert.deepEqual(track.starts,[0,4.5])
 track.currentTime=6.8
 assert.ok(Math.abs(sound.animationDelta(.14)-2.3)<1e-10)
 assert.equal(track.currentTime,6.8)
 sound.stop()
 assert.ok(track.paused)
 assert.equal(track.currentTime,0)
 spell.time=0
 sound.start()
 assert.deepEqual(track.starts,[0,4.5,0])
})

test('the automatic preview waits for a tap and respects mute across replays',()=>{
 const {track,button,sound,spell}=setup()
 sound.start(true)
 assert.deepEqual(track.starts,[])
 assert.equal(button['aria-pressed'],'false')
 spell.time=3.4
 button.onclick()
 assert.deepEqual(track.starts,[3.4])
 button.onclick()
 sound.stop()
 spell.time=0
 sound.start()
 assert.ok(track.paused)
 assert.deepEqual(track.starts,[3.4])
})

test('a rejected play request offers a second tap without breaking the spell',async()=>{
 const {track,button,sound,spell}=setup()
 const play=track.play
 track.play=()=>Promise.reject(new Error('gesture required'))
 sound.start()
 await Promise.resolve()
 assert.equal(button['aria-pressed'],'false')
 track.play=play
 spell.time=2
 button.onclick()
 assert.deepEqual(track.starts,[2])
})
