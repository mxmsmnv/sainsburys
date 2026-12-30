import prompts from './prompts.mp3'
let ctx,out,speech,voice,enabled=true
export function unlock(){
 if(!window.AudioContext)return
 if(!ctx){
  ctx=new AudioContext();out=ctx.createGain();out.gain.value=enabled?.69:0;out.connect(ctx.destination)
  bagBuffer=ctx.decodeAudioData(bagClips.slice().buffer).catch(()=>null)
  speech=ctx.decodeAudioData(prompts.slice().buffer).catch(()=>null)
 }
 if(ctx.state==='suspended')ctx.resume()
}
for(let ev of ['pointerdown','keydown'])window.addEventListener(ev,unlock,{capture:true,once:true})
export function mute(){unlock();enabled=!enabled;if(out)out.gain.setTargetAtTime(enabled?.69:0,ctx.currentTime,.01);return enabled}
function tone(hz,ms,vol,delay=0,end=hz,type='sine'){
 let t=ctx.currentTime+delay,g=ctx.createGain(),osc=ctx.createOscillator()
 osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+ms)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.setValueAtTime(vol,t+ms*.66);g.gain.exponentialRampToValueAtTime(.0001,t+ms)
 osc.connect(g).connect(out);osc.start(t);osc.stop(t+ms+.002)
}
function friction(d,vol,freq,delay=0){
 let b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate),a=b.getChannelData(0),s=ctx.createBufferSource(),f=ctx.createBiquadFilter()
 for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*vol*Math.sin(i/a.length*Math.PI)*(.68+.32*Math.sin(i*.009))
 s.buffer=b;f.type='bandpass';f.frequency.value=freq;s.connect(f).connect(out);s.start(ctx.currentTime+delay)
}
export function fx(id){
 if(!ctx||!enabled)return
 if(id==='scan'){tone(2430,.112,.13);tone(4860,.084,.021);tone(2410,.086,.014,.065)}
 if(id==='tap'){tone(1740,.155,.11);tone(3490,.11,.017)}
 if(id==='ok'){tone(1140,.092,.095);tone(1620,.15,.095,.105)}
 if(id==='lift')friction(.22,.046,2300)
 if(id==='place'){friction(.116,.097,680);tone(154,.073,.084,0,61);friction(.09,.04,2800,.055)}
 if(id==='print'){friction(.81,.048,2400);for(let i=0;i<14;i++)tone(610+i%3*27,.054,.016,i*.054,477,'triangle');friction(.1,.114,1100,.76)}
}
let turn=0
export function quiet(){turn++;if(voice){voice.stop();voice=null}}
export async function say(i){
 quiet();if(!enabled||!speech)return
 let current=turn,b=await speech;if(!b||turn!==current)return
 let [from,duration]=[[0,2.36],[3.1,2.96],[6.71,1.8],[8.93,1.73],[11.05,2.28]][i]
 voice=ctx.createBufferSource();voice.buffer=b
 let speaker=ctx.createBiquadFilter();speaker.type='highpass';speaker.frequency.value=210
 voice.connect(speaker).connect(out);voice.start(0,from,duration)
}

import bagClips from './bags.mp3'
let bagBuffer
const clips={
 open:[.175,1.97,.56], drop:[2.49,.57,.7], tear:[4.29,.56,.6], paper:[6.19,.85,.68],
 liftBag:[.72,.95,.52], brush:[.92,.52,.14], shoe0:[7.98,.31,.32],shoe1:[8.65,.34,.32],shoe2:[9.32,.31,.33],shoe3:[10,.31,.34], latch:[11.51,.54,.24]
}
export async function foley(id){
 if(!ctx||!enabled)return
 if(id==='door'){friction(1.02,.085,925);friction(.84,.064,2850,.06);tone(215,.82,.013,0,355,'triangle');tone(365,.26,.011,.77,143);id='latch'}
 if(id==='drop')friction(.23,.046,2700,.02)
 let b=await bagBuffer
 if(!b||!enabled)return
 let [from,len,vol]=clips[id],src=ctx.createBufferSource(),g=ctx.createGain()
 src.buffer=b;let at=ctx.currentTime
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.012);g.gain.setValueAtTime(vol,at+len-.052);g.gain.linearRampToValueAtTime(0,at+len)
 src.connect(g).connect(out);src.start(at,from,len)
}
