import { keep } from './release.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mixer } from './sound.js'
import music from '../assets/nocturne.mp3'

// A leather-cased table radio. It plays a recorded Chopin nocturne, which is in the public domain.
// The last position opens the BBC's own player in a new tab, because the BBC does not license its
// streams to other applications.
const live = 'https://www.bbc.co.uk/sounds'
const stations = [{ name: 'Classical' }]
let player
// Streamed from the packed file: a decoded nocturne would take fifty megabytes.
function nocturne() {
  if (!player) {
    player = new Audio(URL.createObjectURL(new Blob([music], { type: 'audio/mpeg' })))
    player.loop = true
  }
  return player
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
    dial = keep(new T.CanvasTexture(face))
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
    feed,
    away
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
    gain?.gain.setTargetAtTime(0, gain.context.currentTime, 0.06)
    player?.pause()
  }
  function update(dt, listener) {
    const want = on < 0 ? 0.04 : 0.45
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
      feed = ctx.createMediaElementSource(nocturne())
      feed.connect(gain)
    }
    const far = Math.hypot(listener.x - x, (listener.y - 1.61) * 1.6, listener.z - z)
    // Nothing calls update once the player has left the flat.
    clearTimeout(away)
    away = setTimeout(silence, 400)
    gain.gain.setTargetAtTime(audible ? 0.62 / (1 + far * far * 0.16) : 0, ctx.currentTime, 0.12)
    if (player.paused === audible) audible ? player.play().catch(() => {}) : player.pause()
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
