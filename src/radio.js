import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mixer } from './sound.js'

// A leather-cased table radio. Its stations are played live by small synthesised bands, so it
// needs no recordings and no network. The last position opens the BBC's own player in a new tab,
// because the BBC does not license its streams to other applications.
const live = 'https://www.bbc.co.uk/sounds'
const hz = (note) => 440 * 2 ** ((note - 69) / 12)

const chord = (root, kind) =>
  ({ maj7: [0, 4, 7, 11, 14], m7: [0, 3, 7, 10, 14], dom: [0, 4, 7, 10, 14], m9: [0, 3, 7, 10, 14], six: [0, 4, 7, 9, 14], half: [0, 3, 6, 10, 15] })[kind].map((n) => root + n)

const stations = [
  {
    name: 'Jazz',
    beat: 60 / 116,
    swing: 0.64,
    bars: [[50, 'm7'], [55, 'dom'], [48, 'maj7'], [57, 'm7'], [50, 'm7'], [55, 'dom'], [52, 'm7'], [57, 'dom']],
    play(band, bar, at, beat) {
      const now = chord(...bar.now),
        next = bar.next[0]
      const walk = [now[0], now[bar.n % 2 ? 1 : 2], now[2 + (bar.n % 2)], next + (band.random() < 0.5 ? -1 : 1)]
      walk.forEach((n, i) => band.bass(n - 12, at + i * beat, beat * 0.92))
      for (const [i, v] of [[0, 0.5], [1, 0.8], [1.64, 0.35], [2, 0.5], [3, 0.8], [3.64, 0.35]]) band.brush(at + i * beat, v)
      for (const i of band.random() < 0.5 ? [0.64, 2.64] : [1.64, 3]) for (const n of now.slice(1, 5)) band.keys(n + 12, at + i * beat, 0.32, 0.03)
      band.phrase(now, at, beat, 0.62, 0.64)
    },
  },
  {
    name: 'Classical',
    beat: 60 / 66,
    bars: [[53, 'maj7'], [50, 'm7'], [55, 'm7'], [48, 'dom'], [57, 'm7'], [50, 'm9'], [46, 'maj7'], [48, 'dom']],
    play(band, bar, at, beat) {
      const now = chord(...bar.now)
      band.piano(now[0] - 12, at, 3.4, 0.11)
      const wave = [0, 2, 3, 4, 3, 2, 1, 2]
      wave.forEach((k, i) => band.piano(now[k] + (k > 2 ? 0 : 0), at + i * beat * 0.5 + band.random() * 0.012, 1.7, 0.045 + (i ? 0 : 0.02)))
      band.phrase(now, at, beat, 0.4, 0.5, true)
    },
  },
  {
    name: 'Late night',
    beat: 60 / 82,
    bars: [[45, 'm9'], [50, 'm7'], [53, 'maj7'], [52, 'm7']],
    play(band, bar, at, beat) {
      const now = chord(...bar.now)
      for (const n of now) band.pad(n + 12, at, beat * 4.1)
      for (const [i, n] of [[0, 0], [1.5, 0], [2.5, 2], [3.25, 0]]) band.bass(now[n] - 12, at + i * beat, beat * 0.6)
      for (let i = 0; i < 8; i++) band.brush(at + i * 0.5 * beat, i % 2 ? 0.22 : 0.4)
      for (const i of [0, 2.5]) band.kick(at + i * beat)
      for (const i of [1, 3]) band.brush(at + i * beat, 1.3)
      if (bar.n % 2) band.phrase(now, at, beat, 0.45, 0.5)
    },
  },
]

function band(ctx, to) {
  let last = 76,
    noise
  const wave = (parts) => ctx.createPeriodicWave(new Float32Array(parts.length), Float32Array.from(parts))
  const hammer = wave([0, 1, 0.46, 0.28, 0.16, 0.09, 0.07, 0.03]),
    tine = wave([0, 1, 0.12, 0.03, 0.1])
  const voice = (shape, note, at, length, volume, attack = 0.005, cut = 3200) => {
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      f = ctx.createBiquadFilter()
    if (shape instanceof PeriodicWave) o.setPeriodicWave(shape)
    else o.type = shape
    o.frequency.value = hz(note)
    f.type = 'lowpass'
    f.frequency.setValueAtTime(cut, at)
    f.frequency.exponentialRampToValueAtTime(Math.max(300, cut * 0.35), at + length)
    g.gain.setValueAtTime(0.0001, at)
    g.gain.linearRampToValueAtTime(volume, at + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, at + length)
    o.connect(f).connect(g).connect(to)
    o.start(at)
    o.stop(at + length + 0.02)
  }
  const self = {
    random: Math.random,
    piano: (n, at, length, v) => voice(hammer, n, at, length, v, 0.004, 2600),
    keys: (n, at, length, v) => voice(tine, n, at, length, v, 0.008, 2400),
    bass: (n, at, length) => voice('triangle', n, at, length, 0.2, 0.012, 700),
    kick(at) {
      const o = ctx.createOscillator(),
        g = ctx.createGain()
      o.frequency.setValueAtTime(120, at)
      o.frequency.exponentialRampToValueAtTime(48, at + 0.09)
      g.gain.setValueAtTime(0.3, at)
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.2)
      o.connect(g).connect(to)
      o.start(at)
      o.stop(at + 0.22)
    },
    pad(n, at, length) {
      const o = ctx.createOscillator(),
        g = ctx.createGain()
      o.type = 'triangle'
      o.frequency.value = hz(n)
      o.detune.value = (Math.random() - 0.5) * 12
      g.gain.setValueAtTime(0, at)
      g.gain.linearRampToValueAtTime(0.022, at + length * 0.3)
      g.gain.linearRampToValueAtTime(0, at + length)
      o.connect(g).connect(to)
      o.start(at)
      o.stop(at + length)
    },
    brush(at, v) {
      if (!noise) {
        noise = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate)
        const a = noise.getChannelData(0)
        for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
      }
      const s = ctx.createBufferSource(),
        g = ctx.createGain(),
        f = ctx.createBiquadFilter()
      s.buffer = noise
      f.type = 'highpass'
      f.frequency.value = 3800
      g.gain.setValueAtTime(0.05 * v, at)
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.13)
      s.connect(f).connect(g).connect(to)
      s.start(at)
    },
    // A tune that wanders between the notes of the chord and leaves room to breathe.
    phrase(notes, at, beat, density, offbeat, slow) {
      const around = notes.flatMap((n) => [n + 12, n + 24]).filter((n) => n > 66 && n < 88)
      for (let i = 0; i < 4; i++)
        for (const off of slow ? [0] : [0, offbeat]) {
          if (Math.random() > density) continue
          const near = around.map((n) => [Math.abs(n - last) + Math.random() * 5 + (n === last ? 3 : 0), n]).sort((a, b) => a[0] - b[0])
          last = near[0][1]
          self.piano(last, at + (i + off) * beat, slow ? 2.2 : 0.7, slow ? 0.085 : 0.075)
        }
    },
  }
  return self
}

export function radio(scene, x, y, z, brass) {
  const set = new T.Group()
  set.position.set(x, y, z)
  set.rotation.y = 0.12
  scene.add(set)
  const add = (geometry, material, px = 0, py = 0, pz = 0) => {
    const m = new T.Mesh(geometry, material)
    m.position.set(px, py, pz)
    m.castShadow = m.receiveShadow = true
    set.add(m)
    return m
  }
  const leather = new T.MeshStandardMaterial({ color: 0x8c3b2a, roughness: 0.56 })
  const cream = new T.MeshStandardMaterial({ color: 0xefe5cf, roughness: 0.45 })
  const dark = new T.MeshStandardMaterial({ color: 0x2b2522, roughness: 0.6 })
  const knob = new T.MeshStandardMaterial({ color: 0xd9b46c, metalness: 0.8, roughness: 0.3 })
  add(new RoundedBoxGeometry(0.31, 0.19, 0.115, 5, 0.022), leather, 0, 0.105)
  add(new RoundedBoxGeometry(0.282, 0.162, 0.008, 3, 0.004), cream, 0, 0.105, 0.0565)
  for (const s of [-1, 1]) for (const d of [-1, 1]) add(new T.CylinderGeometry(0.009, 0.007, 0.012, 14), dark, s * 0.12, 0.006, d * 0.035)
  // Woven grille.
  const cloth = document.createElement('canvas')
  cloth.width = cloth.height = 128
  const g = cloth.getContext('2d')
  g.fillStyle = '#b99a6b'
  g.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 32; i++)
    for (let j = 0; j < 32; j++) {
      g.fillStyle = (i + j) % 2 ? '#4a382455' : '#f3dfb055'
      g.fillRect(i * 4, j * 4, 3, 3)
    }
  const weave = new T.CanvasTexture(cloth)
  weave.colorSpace = T.SRGBColorSpace
  add(new RoundedBoxGeometry(0.156, 0.136, 0.004, 3, 0.002), new T.MeshStandardMaterial({ map: weave, roughness: 0.95 }), -0.054, 0.105, 0.0605)
  // Tuning scale with a lamp behind it.
  const face = document.createElement('canvas')
  face.width = 256
  face.height = 192
  const c = face.getContext('2d'),
    dial = new T.CanvasTexture(face)
  dial.colorSpace = T.SRGBColorSpace
  const scale = add(new T.PlaneGeometry(0.096, 0.07), new T.MeshBasicMaterial({ map: dial }), 0.083, 0.135, 0.0612)
  scale.castShadow = false
  const knobs = [0.055, 0.111].map((u) => {
    const k = add(new T.CylinderGeometry(0.0165, 0.018, 0.016, 32).rotateX(Math.PI / 2), knob, u, 0.063, 0.068)
    const mark = new T.Mesh(new T.BoxGeometry(0.002, 0.011, 0.001), dark)
    mark.position.set(0, 0.008, 0.0085)
    k.add(mark)
    return k
  })
  // Carrying handle on two brass mounts, and a telescopic aerial.
  const strap = new T.CatmullRomCurve3([[-0.115, 0.196, 0], [-0.1, 0.222, 0], [0, 0.234, 0], [0.1, 0.222, 0], [0.115, 0.196, 0]].map((v) => new T.Vector3(...v)))
  add(new T.TubeGeometry(strap, 30, 0.0075, 10), leather)
  for (const s of [-1, 1]) add(new T.CylinderGeometry(0.011, 0.011, 0.01, 20), brass, s * 0.115, 0.203)
  const mast = add(new T.CylinderGeometry(0.0013, 0.0021, 0.27, 8).translate(0, 0.135, 0), knob, 0.135, 0.198, -0.035)
  mast.rotation.z = -0.42

  let on = -1,
    shown = '',
    needle = 0.1,
    gain,
    group,
    next = 0,
    bar = 0
  function paint() {
    const key = on + ':' + needle.toFixed(2)
    if (key === shown) return
    shown = key
    c.fillStyle = on < 0 ? '#6f6450' : '#ffdf9c'
    c.fillRect(0, 0, 256, 192)
    c.fillStyle = '#3a2a1c'
    c.textAlign = 'center'
    c.font = '700 26px Inter, sans-serif'
    c.fillText(on < 0 ? 'OFF' : stations[on].name.toUpperCase(), 128, 46)
    for (let i = 0; i <= 20; i++) c.fillRect(20 + i * 10.8, i % 5 ? 104 : 92, 2, i % 5 ? 16 : 28)
    c.font = '600 19px Inter, sans-serif'
    ;['88', '92', '97', '102', '108'].forEach((t, i) => c.fillText(t, 24 + i * 52, 150))
    c.fillStyle = '#c0321f'
    c.fillRect(18 + needle * 218, 74, 4, 56)
    dial.needsUpdate = true
  }
  paint()
  function silence() {
    if (!gain) return
    gain.gain.setTargetAtTime(0, gain.context.currentTime, 0.06)
    const old = gain
    setTimeout(() => old.disconnect(), 500)
    gain = group = null
  }
  function update(dt, player) {
    const want = on < 0 ? 0.04 : 0.2 + on * 0.3
    needle += (want - needle) * (1 - Math.exp(-dt * 5))
    knobs[1].rotation.z = -needle * 5
    knobs[0].rotation.z = on < 0 ? 1.8 : -0.4
    paint()
    const desk = mixer()
    if (on < 0 || !desk) return
    const { ctx, out, audible } = desk
    if (!gain) {
      // A small loudspeaker in a leather box.
      gain = ctx.createGain()
      gain.gain.value = 0
      const low = ctx.createBiquadFilter(),
        high = ctx.createBiquadFilter()
      low.type = 'highpass'
      low.frequency.value = 130
      high.type = 'lowpass'
      high.frequency.value = 5200
      gain.connect(low).connect(high).connect(out)
      group = band(ctx, gain)
      next = ctx.currentTime + 0.15
      bar = 0
    }
    const far = Math.hypot(player.x - x, (player.y - 1.61) * 1.6, player.z - z)
    gain.gain.setTargetAtTime(audible ? 0.62 / (1 + far * far * 0.16) : 0, ctx.currentTime, 0.12)
    const { bars, beat, play } = stations[on]
    if (next < ctx.currentTime - 0.5) next = ctx.currentTime + 0.1
    while (next < ctx.currentTime + 0.6) {
      play(group, { n: bar, now: bars[bar % bars.length], next: bars[(bar + 1) % bars.length] }, next, beat)
      next += beat * 4
      bar++
    }
  }
  return {
    update,
    silence,
    label: () => (on < 0 ? 'Switch on' : on < stations.length - 1 ? 'Tune to ' + stations[on + 1].name : 'Open BBC Sounds'),
    press() {
      silence()
      if (on === stations.length - 1) {
        on = -1
        window.open(live, '_blank', 'noopener')
      } else on++
    },
  }
}
