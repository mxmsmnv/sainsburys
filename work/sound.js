import prompts from './prompts.mp3'
let ctx,out,speech,voice,enabled=true
export function unlock(){
 if(!window.AudioContext)return
 if(!ctx){
  ctx=new AudioContext();out=ctx.createGain();out.gain.value=enabled?.69:0;out.connect(ctx.destination)
  vehicles=ctx.decodeAudioData(carSounds.slice().buffer).catch(()=>null)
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
 if(id==='cart'){friction(.28,.044,1300);tone(880,.09,.038);tone(1340,.15,.024,.074);tone(430,.16,.03,.122)}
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
export async function foley(id,effort=0,outside=false){
 if(!ctx||!enabled)return
 if(id==='door'){friction(1.02,.085,925);friction(.84,.064,2850,.06);tone(215,.82,.013,0,355,'triangle');tone(365,.26,.011,.77,143);id='latch'}
 if(id==='drop')friction(.23,.046,2700,.02)
 let b=await bagBuffer
 if(!b||!enabled)return
 let [from,len,vol]=clips[id],src=ctx.createBufferSource(),g=ctx.createGain()
 src.buffer=b;let at=ctx.currentTime
 if(id.startsWith('shoe')){
  const rate=.96+effort*.18+(Number(id.at(-1))%2)*.036
  src.playbackRate.value=rate
  vol*=.82+.42*effort
  if(outside)vol*=.88
  const eq=ctx.createBiquadFilter()
  eq.type='lowpass';eq.frequency.value=outside?2850:7200
  src.connect(eq).connect(g)
  len/=rate
 }else src.connect(g)
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.012);g.gain.setValueAtTime(vol,at+len-.052);g.gain.linearRampToValueAtTime(0,at+len)
 g.connect(out);src.start(at,from,len*src.playbackRate.value)
}
import carSounds from './motor.mp3'
let vehicles
const effects={unlock:[0,.62,.83],open:[2.44,1.93,1.65],close:[4.63,1.3,.88],handle:[6.45,.95,.93],shut:[8.27,.99,1.25],start:[9.75,2.84,1.32],road:[12.6,7,1.53]}
export async function motor(id){
 if(!ctx||!enabled)return
 if(id==='unlock'){tone(1710,.085,.047);tone(1710,.081,.05,.139)}
 if(id==='open')friction(1.18,.023,1610,.08)
 if(id==='start'){tone(64,.64,.048,.13,143,'triangle');friction(.59,.086,353,.17)}
 if(id==='road'){friction(6.8,.08,324);friction(6.7,.022,1400)}
 let b=await vehicles;if(!enabled||!b)return
 let [from,len,vol]=effects[id],src=ctx.createBufferSource(),g=ctx.createGain(),now=ctx.currentTime
 src.buffer=b;g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(vol,now+.012);g.gain.setValueAtTime(vol,now+len-.24);g.gain.linearRampToValueAtTime(0,now+len)
 src.connect(g).connect(out);src.start(now,from,len)
}
let engine
export function rpm(v){
 if(!ctx)return
 if(v<0){if(engine){engine.g.gain.setTargetAtTime(0,ctx.currentTime,.09);for(let o of engine.parts)o.stop(ctx.currentTime+.44);engine=null}return}
 if(!engine){
 let g=ctx.createGain();g.gain.value=0;g.connect(out)
 let parts=[1,2,3,4.02].map((m,i)=>{let o=ctx.createOscillator(),a=ctx.createGain();a.gain.value=[.53,.32,.15,.055][i];o.type=i?'sine':'triangle';o.connect(a).connect(g);o.start(ctx.currentTime);return o})
 engine={parts,g}
 }
 engine.g.gain.setTargetAtTime(.072+.011*v,ctx.currentTime,.12)
 engine.parts.forEach((o,i)=>o.frequency.setTargetAtTime((44+8*v-(v>5?15:0))*[1,2,3,4.02][i],ctx.currentTime,.13))
}

// Synthesise a tyre rumble and four staggered castor bearings once. The
// short metallic resonances follow the axle impacts rather than footsteps.
let rollBuffer,rolling
function wheelBed(){
 const hz=ctx.sampleRate,buffer=ctx.createBuffer(2,Math.round(hz*3.6),hz)
 for(let channel=0;channel<2;channel++){
 const samples=buffer.getChannelData(channel)
 let low=0,mid=0
 for(let i=0;i<samples.length;i++){
 const t=i/hz,white=Math.random()*2-1
 low+=.031*(white-low);mid+=.155*(white-mid)
 samples[i]=(low*.84+mid*.18)*(.87+.09*Math.cos(t*39)+.04*Math.sin(t*108))
 }
 for(let wheel=0;wheel<4;wheel++){
 const turns=24+wheel
 for(let n=0;n<turns;n++){
 const at=Math.floor(samples.length*(n+Math.random()*.25+wheel*.18)/turns)
 const amp=(wheel%2===channel?1:.47)*(.4+.6*Math.random())
 for(let j=0;j<hz*.05;j++){
 const t=j/hz
 const body=.133*Math.sin(t*2*Math.PI*(142+wheel*18))*Math.exp(-93*t)
 const mesh=(.056*Math.sin(t*2*Math.PI*(890+wheel*137))+.039*Math.sin(t*13228))*Math.exp(-151*t)
 samples[(at+j)%samples.length]+=amp*(body+mesh+.11*(Math.random()-.5)*Math.exp(-307*t))
 }
 }
 }
 }
 return buffer
}
export function roll(speed=0,outdoors=false){
 if(!ctx)return
 const now=ctx.currentTime
 if(!enabled||speed<.035||document.hidden){
 if(rolling){
 rolling.gain.gain.cancelScheduledValues(now)
 rolling.gain.gain.setTargetAtTime(0,now,.034)
 rolling.source.stop(now+.18);rolling=null
 }
 return
 }
 if(!rolling){
 const source=ctx.createBufferSource(),gain=ctx.createGain(),tone=ctx.createBiquadFilter()
 source.buffer=rollBuffer??=wheelBed();source.loop=true
 gain.gain.value=0;tone.type='lowpass';tone.Q.value=.42
 source.connect(tone).connect(gain).connect(out);source.start(now,Math.random()*3)
 rolling={source,gain,tone}
 }
 const v=Math.min(speed/3.15,1.65)
 rolling.source.playbackRate.setTargetAtTime(.29+.76*v,now,.065)
 rolling.tone.frequency.setTargetAtTime(outdoors?3900:2350,now,.09)
 rolling.gain.gain.setTargetAtTime((outdoors?.69:.5)*Math.sqrt(v),now,.05)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)roll()})

// Filter a looping noise bed and short, scattered impacts through the master bus.
let shower,level=-1
export function rainfall(amount,shelter){
 if(!ctx)return
 const volume=amount*(1-.86*shelter)
 if(level===volume)return
 level=volume
 if(!shower&&!volume)return
 if(!shower){
  const buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
  const samples=buffer.getChannelData(0)
  let burst=0
  for(let i=0;i<samples.length;i++){
   if(Math.random()<95/ctx.sampleRate)burst=Math.random()*.65
   burst*=.989
   samples[i]=(Math.random()*2-1)*(.31+burst)
  }
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
  gain.gain.value=0
  src.buffer=buffer;src.loop=true
  src.connect(filter).connect(gain).connect(out);src.start()
  shower={filter,gain,src}
 }
 const {filter,gain,src}=shower
 filter.frequency.setTargetAtTime(5200-4650*shelter,ctx.currentTime,.14)
 gain.gain.setTargetAtTime(volume*.49,ctx.currentTime,.13)
 if(!volume){src.stop(ctx.currentTime+.75);shower=null}
}
