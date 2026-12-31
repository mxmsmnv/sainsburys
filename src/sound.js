import tile from '../assets/tile.mp3'
import { doorVolume } from './doorAudio.js'
let shoes, slide
import prompts from '../assets/prompts.mp3'
let ctx,
  out,
  echo,
  wetness = 0,
  speech,
  voice,
  enabled = true
export function unlock() {
  if (!window.AudioContext) return
  if (!ctx) {
    ctx = new AudioContext()
    out = ctx.createGain()
    out.gain.value = enabled ? 0.69 : 0
    out.connect(ctx.destination)
    // The size of the room around the listener. Dry in the open air.
    const seconds = 0.95, tail = ctx.createBuffer(2, ctx.sampleRate * seconds, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const a = tail.getChannelData(c)
      let soft = 0
      for (let i = 0; i < a.length; i++) {
        const k = i / a.length
        soft += (0.75 - 0.62 * k) * (Math.random() * 2 - 1 - soft)
        a[i] = soft * (1 - k) ** 3.4
      }
    }
    const hall = ctx.createConvolver()
    hall.buffer = tail
    echo = ctx.createGain()
    echo.gain.value = 0
    out.connect(hall).connect(echo).connect(ctx.destination)
    ctx.decodeAudioData(tile.slice().buffer).then(buffer => { shoes = buffer }).catch(() => {})
    vehicles = ctx.decodeAudioData(carSounds.slice().buffer).catch(() => null)
    bagBuffer = ctx.decodeAudioData(bagClips.slice().buffer).catch(() => null)
    speech = ctx.decodeAudioData(prompts.slice().buffer).catch(() => null)
  }
  if (ctx.state === 'suspended') ctx.resume()
}
for (let ev of ['pointerdown', 'keydown'])
  window.addEventListener(ev, unlock, { capture: true, once: true })
export function acoustics(amount) {
  if (!echo || amount === wetness) return
  wetness = amount
  echo.gain.setTargetAtTime(amount, ctx.currentTime, 0.15)
}
// Something solid is struck: a few damped resonances and the scrape of contact.
function strike(modes, contact, delay = 0) {
  const at = ctx.currentTime + delay
  for (const [hz, level, ring] of modes) {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.frequency.setValueAtTime(hz * 1.015, at)
    o.frequency.exponentialRampToValueAtTime(hz, at + 0.02)
    g.gain.setValueAtTime(level, at)
    g.gain.exponentialRampToValueAtTime(0.0001, at + ring)
    o.connect(g).connect(out)
    o.start(at)
    o.stop(at + ring)
  }
  if (contact) friction(contact[0], contact[1], contact[2], delay)
}
export function mute() {
  unlock()
  enabled = !enabled
  if (!enabled) hearDoors(null)
  if (out) out.gain.setTargetAtTime(enabled ? 0.69 : 0, ctx.currentTime, 0.01)
  return enabled
}
// For instruments that mix their own sound. Null until the player has touched the page.
export const mixer = () => (ctx && ctx.state === 'running' ? { ctx, out, audible: enabled && !document.hidden } : null)
function tone(hz, ms, vol, delay = 0, end = hz, type = 'sine') {
  let t = ctx.currentTime + delay,
    g = ctx.createGain(),
    osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(hz, t)
  osc.frequency.exponentialRampToValueAtTime(end, t + ms)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.004)
  g.gain.setValueAtTime(vol, t + ms * 0.66)
  g.gain.exponentialRampToValueAtTime(0.0001, t + ms)
  osc.connect(g).connect(out)
  osc.start(t)
  osc.stop(t + ms + 0.002)
}
function friction(d, vol, freq, delay = 0) {
  let b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * d), ctx.sampleRate),
    a = b.getChannelData(0),
    s = ctx.createBufferSource(),
    f = ctx.createBiquadFilter()
  for (let i = 0; i < a.length; i++)
    a[i] =
      (Math.random() * 2 - 1) *
      vol *
      Math.sin((i / a.length) * Math.PI) *
      (0.68 + 0.32 * Math.sin(i * 0.009))
  s.buffer = b
  f.type = 'bandpass'
  f.frequency.value = freq
  s.connect(f).connect(out)
  s.start(ctx.currentTime + delay)
}
export function fx(id) {
  if (!ctx || !enabled) return
  if(id==='sizzle'){
    friction(3.2,.098,4100)
    for(let i=0;i<15;i++) friction(.09,.12,2200+i*180,i*.188)
  }
  if(id==='latch'){
    // The handle turns, the bolt springs back and the door meets its frame.
    strike([[2140, .016, .03], [3420, .011, .02]], [.024, .09, 3100])
    strike([[1260, .02, .045], [2730, .014, .03]], [.02, .1, 2400], .085)
    strike([[92, .13, .16], [171, .075, .1], [388, .028, .06]], [.05, .11, 620], .13)
  }
  if (id === 'busBell') {
    tone(987, .39, .087)
    tone(1480, .19, .04)
  }
  if (id === 'busDoors') {
    friction(.53, .1, 2900)
    tone(170, .41, .024, 0, 74, 'triangle')
    tone(66, .12, .055, .47, 38)
  }
  if (id === 'espresso') {
    tone(98, 1.43, 0.026, 0, 121, 'triangle')
    friction(1.55, 0.095, 2250)
    friction(0.86, 0.07, 5400, 0.64)
    for (let i = 0; i < 12; i++) tone(530+i*23, .048, .008, .18+i*.1, 385+i*25)
  }
  if (id === 'sip') {
    friction(.51, .047, 1600)
    friction(.36, .059, 680, .14)
    tone(169, .12, .017, .46, 85)
  }
  if (id === 'cart') {
    // Coated wire knocks against its neighbour in the stack.
    for (const [t, v] of [[0, 1], [.07, .6], [.12, .85], [.21, .35]])
      strike([[830 + 90 * Math.random(), .03 * v, .09], [1910, .019 * v, .07], [3270, .012 * v, .05]], [.026, .07 * v, 2600], t)
  }
  if (id === 'scan') {
    tone(2430, 0.112, 0.13)
    tone(4860, 0.084, 0.021)
    tone(2410, 0.086, 0.014, 0.065)
  }
  if (id === 'tap') {
    tone(1740, 0.155, 0.11)
    tone(3490, 0.11, 0.017)
  }
  if (id === 'ok') {
    tone(1140, 0.092, 0.095)
    tone(1620, 0.15, 0.095, 0.105)
  }
  if (id === 'lift') friction(0.22, 0.046, 2300)
  if (id === 'place') {
    strike([[118, .12, .09], [236, .05, .06], [540, .02, .035]], [.07, .12, 760])
    friction(.1, .035, 3000, .05)
  }
  if (id === 'print') {
    friction(0.81, 0.048, 2400)
    for (let i = 0; i < 14; i++) tone(610 + (i % 3) * 27, 0.054, 0.016, i * 0.054, 477, 'triangle')
    friction(0.1, 0.114, 1100, 0.76)
  }
}
let turn = 0
export function quiet() {
  turn++
  if (voice) {
    voice.stop()
    voice = null
  }
}
export async function say(i) {
  quiet()
  if (!enabled || !speech) return
  let current = turn,
    b = await speech
  if (!b || turn !== current) return
  let [from, duration] = [
    [0, 2.36],
    [3.1, 2.96],
    [6.71, 1.8],
    [8.93, 1.73],
    [11.05, 2.28],
  ][i]
  voice = ctx.createBufferSource()
  voice.buffer = b
  let speaker = ctx.createBiquadFilter()
  speaker.type = 'highpass'
  speaker.frequency.value = 210
  voice.connect(speaker).connect(out)
  voice.start(0, from, duration)
}

import bagClips from '../assets/bags.mp3'
let bagBuffer
const clips = {
  open: [0.175, 1.97, 0.56],
  drop: [2.49, 0.57, 0.7],
  tear: [4.29, 0.56, 0.6],
  paper: [6.19, 0.85, 0.68],
  liftBag: [0.72, 0.95, 0.52],
  brush: [0.92, 0.52, 0.14],
  shoe0: [7.98, 0.31, 0.32],
  shoe1: [8.65, 0.34, 0.32],
  shoe2: [9.32, 0.31, 0.33],
  shoe3: [10, 0.31, 0.34],
  latch: [11.51, 0.54, 0.24],
}
// No delayed playback after an audio decode. The next footfall picks up the buffer.
export function tileStep(index, effort, mat) {
  if (!ctx || !enabled || !shoes || document.hidden) return
  const src = ctx.createBufferSource(), gain = ctx.createGain(), eq = ctx.createBiquadFilter()
  src.buffer = shoes
  const rate = .95 + Math.random() * .085 + .12 * effort
  src.playbackRate.value = rate
  eq.type = 'lowpass'
  eq.frequency.value = mat ? 1050 : 3400 + 650 * effort
  eq.Q.value = .45
  gain.gain.value = (mat ? .092 : .165) * (.94 + Math.random() * .12 + .36 * effort)
  src.connect(eq).connect(gain).connect(out)
  src.start(ctx.currentTime, (index % 6) * .32, .32)
}

export function hearDoors(listener) {
  if (!slide) return
  const volume = enabled && !document.hidden ? doorVolume(listener, slide) : 0
  if (volume === slide.volume) return
  slide.volume = volume
  slide.gain.gain.setTargetAtTime(volume, ctx.currentTime, .023)
  if (!volume) {
    slide.src.stop(ctx.currentTime + .075)
    slide = null
  }
}

export function slidingDoor(listener, x, z, chiller = false) {
  if (!ctx || !enabled || document.hidden) return
  const source = {x, z, chiller}
  const volume = doorVolume(listener, source)
  if (!volume || (slide && ctx.currentTime - slide.start < .27)) return
  hearDoors(null)
  const duration = chiller ? .35 : .79
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let low = 0
  for (let i=0;i<data.length;i++) {
    const t=i/ctx.sampleRate, u=t/duration
    low += .13 * (Math.random() * 2 - 1 - low)
    const glide = Math.sin(Math.PI*u) ** 1.4
    const catchSound = Math.exp(-(((u-.898)/.044)**2))
    data[i] = (.102*low + .007*Math.sin(t*(710+250*u)))*glide +
      (.116*low+.029*Math.sin(t*640))*catchSound
  }
  const src = ctx.createBufferSource(), gain = ctx.createGain()
  src.buffer = buffer
  gain.gain.value = volume
  src.connect(gain).connect(out)
  src.onended = () => { if (slide?.src === src) slide = null }
  slide = {...source, src, gain, volume, start: ctx.currentTime}
  src.start()
}

export async function foley(id, effort = 0, outside = false) {
  if (!ctx || !enabled) return
  if (id === 'drop') friction(0.23, 0.046, 2700, 0.02)
  let b = await bagBuffer
  if (!b || !enabled) return
  let [from, len, vol] = clips[id],
    src = ctx.createBufferSource(),
    g = ctx.createGain()
  src.buffer = b
  let at = ctx.currentTime
  if (id.startsWith('shoe')) {
    const rate = 0.96 + effort * 0.18 + (Number(id.at(-1)) % 2) * 0.036
    src.playbackRate.value = rate
    vol *= 0.82 + 0.42 * effort
    if (outside) vol *= 0.88
    const eq = ctx.createBiquadFilter()
    eq.type = 'lowpass'
    eq.frequency.value = outside ? 2850 : 7200
    src.connect(eq).connect(g)
    len /= rate
  } else src.connect(g)
  g.gain.setValueAtTime(0, at)
  g.gain.linearRampToValueAtTime(vol, at + 0.012)
  g.gain.setValueAtTime(vol, at + len - 0.052)
  g.gain.linearRampToValueAtTime(0, at + len)
  g.connect(out)
  src.start(at, from, len * src.playbackRate.value)
}
import carSounds from '../assets/motor.mp3'
let vehicles
const effects = {
  unlock: [0, 0.62, 0.83],
  open: [2.44, 1.93, 1.65],
  close: [4.63, 1.3, 0.88],
  handle: [6.45, 0.95, 0.93],
  shut: [8.27, 0.99, 1.25],
  start: [9.75, 2.84, 1.32],
  road: [12.6, 7, 1.53],
}
export async function motor(id) {
  if (!ctx || !enabled) return
  if (id === 'unlock') {
    tone(1710, 0.085, 0.047)
    tone(1710, 0.081, 0.05, 0.139)
  }
  if (id === 'open') friction(1.18, 0.023, 1610, 0.08)
  if (id === 'start') {
    tone(64, 0.64, 0.048, 0.13, 143, 'triangle')
    friction(0.59, 0.086, 353, 0.17)
  }
  if (id === 'road') {
    friction(6.8, 0.08, 324)
    friction(6.7, 0.022, 1400)
  }
  let b = await vehicles
  if (!enabled || !b) return
  let [from, len, vol] = effects[id],
    src = ctx.createBufferSource(),
    g = ctx.createGain(),
    now = ctx.currentTime
  src.buffer = b
  g.gain.setValueAtTime(0, now)
  g.gain.linearRampToValueAtTime(vol, now + 0.012)
  g.gain.setValueAtTime(vol, now + len - 0.24)
  g.gain.linearRampToValueAtTime(0, now + len)
  src.connect(g).connect(out)
  src.start(now, from, len)
}
let engine
export function rpm(v) {
  if (!ctx) return
  if (v < 0) {
    if (engine) {
      engine.g.gain.setTargetAtTime(0, ctx.currentTime, 0.09)
      for (let o of engine.parts) o.stop(ctx.currentTime + 0.44)
      engine = null
    }
    return
  }
  if (!engine) {
    let g = ctx.createGain()
    g.gain.value = 0
    const tone = ctx.createBiquadFilter()
    tone.type = 'lowpass'
    tone.frequency.value = 340
    tone.connect(g)
    g.connect(out)
    // Six cylinders: the firing note, its half orders and a slightly uneven second bank.
    const wave = ctx.createPeriodicWave(new Float32Array(12), new Float32Array([0, .3, .24, 1, .2, .16, .52, .1, .1, .26, .05, .12]))
    let parts = [1, 1.004, .5, 2].map((m, i) => {
      let o = ctx.createOscillator(),
        a = ctx.createGain()
      a.gain.value = [0.62, 0.4, 0.2, 0.05][i]
      if (i < 2) o.setPeriodicWave(wave)
      else o.type = i === 2 ? 'sine' : 'triangle'
      o.connect(a).connect(tone)
      o.start(ctx.currentTime)
      return o
    })
    engine = { parts, g, tone }
  }
  engine.g.gain.setTargetAtTime(0.085 + 0.011 * v, ctx.currentTime, 0.12)
  engine.tone.frequency.setTargetAtTime(330 + 75 * v, ctx.currentTime, 0.15)
  engine.parts.forEach((o, i) =>
    o.frequency.setTargetAtTime(
      (33 + 6.4 * v - (v > 5 ? 14 : 0)) * [1, 1.004, 0.5, 2][i],
      ctx.currentTime,
      0.13,
    ),
  )
}

// Synthesise a tyre rumble and four staggered castor bearings once. The
// short metallic resonances follow the axle impacts rather than footsteps.
let rollBuffer, rolling
function wheelBed() {
  const hz = ctx.sampleRate,
    buffer = ctx.createBuffer(2, Math.round(hz * 3.6), hz)
  for (let channel = 0; channel < 2; channel++) {
    const samples = buffer.getChannelData(channel)
    let low = 0,
      mid = 0
    for (let i = 0; i < samples.length; i++) {
      const t = i / hz,
        white = Math.random() * 2 - 1
      low += 0.031 * (white - low)
      mid += 0.155 * (white - mid)
      samples[i] =
        (low * 0.84 + mid * 0.18) * (0.87 + 0.09 * Math.cos(t * 39) + 0.04 * Math.sin(t * 108))
    }
    for (let wheel = 0; wheel < 4; wheel++) {
      const turns = 24 + wheel
      for (let n = 0; n < turns; n++) {
        const at = Math.floor((samples.length * (n + Math.random() * 0.25 + wheel * 0.18)) / turns)
        const amp = (wheel % 2 === channel ? 1 : 0.47) * (0.4 + 0.6 * Math.random())
        for (let j = 0; j < hz * 0.05; j++) {
          const t = j / hz
          const body = 0.133 * Math.sin(t * 2 * Math.PI * (142 + wheel * 18)) * Math.exp(-93 * t)
          const mesh =
            (0.056 * Math.sin(t * 2 * Math.PI * (890 + wheel * 137)) + 0.039 * Math.sin(t * 13228)) *
            Math.exp(-151 * t)
          samples[(at + j) % samples.length] +=
            amp * (body + mesh + 0.11 * (Math.random() - 0.5) * Math.exp(-307 * t))
        }
      }
    }
  }
  return buffer
}
export function roll(speed = 0, outdoors = false) {
  if (!ctx) return
  const now = ctx.currentTime
  if (!enabled || speed < 0.035 || document.hidden) {
    if (rolling) {
      rolling.gain.gain.cancelScheduledValues(now)
      rolling.gain.gain.setTargetAtTime(0, now, 0.034)
      rolling.source.stop(now + 0.18)
      rolling = null
    }
    return
  }
  if (!rolling) {
    const source = ctx.createBufferSource(),
      gain = ctx.createGain(),
      tone = ctx.createBiquadFilter()
    source.buffer = rollBuffer ??= wheelBed()
    source.loop = true
    gain.gain.value = 0
    tone.type = 'lowpass'
    tone.Q.value = 0.42
    source.connect(tone).connect(gain).connect(out)
    source.start(now, Math.random() * 3)
    rolling = { source, gain, tone }
  }
  const v = Math.min(speed / 3.15, 1.65)
  rolling.source.playbackRate.setTargetAtTime(0.29 + 0.76 * v, now, 0.065)
  rolling.tone.frequency.setTargetAtTime(outdoors ? 3900 : 2350, now, 0.09)
  rolling.gain.gain.setTargetAtTime((outdoors ? 0.69 : 0.5) * Math.sqrt(v), now, 0.05)
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { roll(); hearDoors(null) }
})

// Filter a looping noise bed and short, scattered impacts through the master bus.
let shower,
  level = -1
export function rainfall(amount, shelter) {
  if (!ctx) return
  const volume = amount * (1 - 0.86 * shelter)
  if (level === volume) return
  level = volume
  if (!shower && !volume) return
  if (!shower) {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
    const samples = buffer.getChannelData(0)
    let burst = 0
    for (let i = 0; i < samples.length; i++) {
      if (Math.random() < 95 / ctx.sampleRate) burst = Math.random() * 0.65
      burst *= 0.989
      samples[i] = (Math.random() * 2 - 1) * (0.31 + burst)
    }
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain()
    gain.gain.value = 0
    src.buffer = buffer
    src.loop = true
    src.connect(filter).connect(gain).connect(out)
    src.start()
    shower = { filter, gain, src }
  }
  const { filter, gain, src } = shower
  filter.frequency.setTargetAtTime(5200 - 4650 * shelter, ctx.currentTime, 0.14)
  gain.gain.setTargetAtTime(volume * 0.49, ctx.currentTime, 0.13)
  if (!volume) {
    src.stop(ctx.currentTime + 0.75)
    shower = null
  }
}

// All three layers use the existing master gain. No third-party recordings.
let city
export function streetSound(p,cars,buses,wet,yaw) {
  if (!ctx) return
  if (!p || (p.z<.2 && Math.abs(p.x)<12.3)) {
    if(city) {
      for(const layer of city){
        layer.gain.gain.setTargetAtTime(0,ctx.currentTime,.06)
        layer.source.stop(ctx.currentTime+.38)
      }
      city=null
    }
    return
  }
  if(!city) {
    const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    city=[165,950,3480].map((freq,i)=>{
      const source=ctx.createBufferSource(), filter=ctx.createBiquadFilter()
      const gain=ctx.createGain(), pan=ctx.createStereoPanner()
      source.buffer=noise
      source.loop=true
      filter.type=i===2?'bandpass':'lowpass'
      filter.frequency.value=freq
      gain.gain.value=0
      source.connect(filter).connect(gain).connect(pan).connect(out)
      source.start(0,i*.72)
      return {source,gain,pan,filter}
    })
  }
  let road=0, side=0
  for(const car of cars) {
    const volume=(.1+car.speed*.17)/(1+.04*((p.x-car.x)**2+(p.z-car.z)**2))
    road+=volume
    side+=volume*Math.tanh(((car.x-p.x)*Math.cos(yaw)-(car.z-p.z)*Math.sin(yaw))/3)
  }
  const motor=buses.reduce((sum,bus)=>sum+(.4+.12*bus.speed)/(1+.026*((p.x-bus.pose.x)**2+(p.z-bus.pose.z)**2)),0)
  const distance=Math.hypot(p.x+64,p.z-87)
  const flow=Math.max(0,Math.min(1,(22-distance)/15))**2
  const now=ctx.currentTime
  const levels=[.044+motor*.38+Math.min(.22,road*.15),.009+Math.min(.2,road*(.13+.08*wet)),flow*.05]
  city.forEach(({gain},i)=>gain.gain.setTargetAtTime(levels[i],now,.13))
  city[1].pan.pan.setTargetAtTime(.7*side/(.01+road),now,.16)
  city[2].pan.pan.setTargetAtTime(.58*((-64-p.x)*Math.cos(yaw)-(87-p.z)*Math.sin(yaw))/Math.max(1,distance),now,.15)
  city[2].filter.frequency.setTargetAtTime(2870+430*Math.sin(now*2.11),now,.21)
}
