import { mixer } from './sound.js'
import { climate, weather } from './seasons.js'

// The background of each place: fans and voices in the shop, birds and leaves outside, fountains,
// café tables, the church bell and the television. Everything is synthesised once and then looped.
const cafes = [[69.5, 88], [115, 103], [48, 88.5]]
const fountains = [[-64, 87], [109.6, 98]]
const church = [45.5, 66]
const beds = {}
let mix = null

function noise(ctx, seconds, shape) {
  const n = Math.round(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(1, n, ctx.sampleRate)
  shape(buffer.getChannelData(0), ctx.sampleRate)
  return buffer
}
// Voices across a room: a buzzing throat, two moving vowels and pauses between the words.
function voices(count, seconds) {
  return (a, rate) => {
    for (let v = 0; v < count; v++) {
      const pitch = v % 2 ? 105 + 30 * Math.random() : 185 + 45 * Math.random()
      let at = Math.random() * 0.8, phase = 0
      let [y1, y2, z1, z2] = [0, 0, 0, 0]
      while (at < seconds - 0.4) {
        const words = 3 + Math.floor(Math.random() * 9)
        for (let w = 0; w < words && at < seconds - 0.3; w++) {
          const length = 0.09 + 0.14 * Math.random()
          const f1 = 290 + 470 * Math.random(), f2 = 850 + 1250 * Math.random()
          const lift = pitch * (1.12 - (0.22 * w) / words + 0.08 * Math.random())
          const level = (0.35 + 0.65 * Math.random()) / count
          const r1 = Math.exp((-Math.PI * 90) / rate), r2 = Math.exp((-Math.PI * 130) / rate)
          const c1 = 2 * r1 * Math.cos((2 * Math.PI * f1) / rate), c2 = 2 * r2 * Math.cos((2 * Math.PI * f2) / rate)
          const start = Math.floor(at * rate), n = Math.floor(length * rate)
          for (let i = 0; i < n && start + i < a.length; i++) {
            phase += lift / rate
            if (phase > 1) phase -= 1
            const s = (1 - 2 * phase) * 0.8 + (Math.random() - 0.5) * 0.3
            const y = s * (1 - r1) + c1 * y1 - r1 * r1 * y2
            y2 = y1
            y1 = y
            const z = s * (1 - r2) + c2 * z1 - r2 * r2 * z2
            z2 = z1
            z1 = z
            a[start + i] += (y + 0.6 * z) * level * Math.sin((Math.PI * i) / n) ** 0.7 * 3
          }
          at += length + (Math.random() < 0.3 ? 0.07 : 0.012)
        }
        at += 0.35 + Math.random() * 1.7
      }
    }
  }
}
const hall = (a, rate) => {
  // Whole numbers of cycles in ten seconds, so the loop has no click.
  let low = 0, soft = 0
  for (let i = 0; i < a.length; i++) {
    const t = i / rate, white = Math.random() * 2 - 1
    low += 0.012 * (white - low)
    soft += 0.09 * (white - soft)
    a[i] = low * 1.5 + soft * 0.16 + 0.035 * Math.sin(628.3185307 * t) * (1 + 0.3 * Math.sin(1.256637 * t)) + 0.016 * Math.sin(942.4777961 * t) + 0.007 * Math.sin(1884.9555922 * t)
  }
}
const leaves = (a) => {
  let low = 0, slow = 0
  for (let i = 0; i < a.length; i++) {
    const white = Math.random() * 2 - 1
    low += 0.3 * (white - low)
    slow += 0.00006 * (Math.random() * 2 - 1 - slow)
    a[i] = (white - low) * 0.4 * (0.45 + 0.55 * Math.sin((2 * Math.PI * i * 3) / a.length) ** 2 + slow * 20)
  }
}
const splash = (a, rate) => {
  let low = 0
  for (let i = 0; i < a.length; i++) {
    const white = Math.random() * 2 - 1
    low += 0.42 * (white - low)
    a[i] = low * 0.22
  }
  // Separate drops ring for a moment under the steady rush.
  for (let k = 0; k < 900; k++) {
    const start = Math.floor(Math.random() * a.length), f = 700 + 2600 * Math.random() ** 2, n = Math.floor(rate * 0.035), level = 0.03 + 0.12 * Math.random() ** 3
    for (let i = 0; i < n; i++) a[(start + i) % a.length] += level * Math.sin((2 * Math.PI * f * (1 + (0.35 * i) / n) * i) / rate) * Math.exp((-6 * i) / n)
  }
}
const recipes = {
  hall: [10, hall, 'lowpass', 1500],
  shoppers: [14, voices(7, 14), 'lowpass', 1250],
  tables: [11, voices(4, 11), 'lowpass', 2300],
  leaves: [9, leaves, 'highpass', 1500],
  water: [5, splash, 'lowpass', 6200],
  set: [9, voices(1, 9), 'bandpass', 1100],
  crowd: [7, voices(24, 7), 'lowpass', 1700],
}
// Start a loop when it is first heard and stop it once it has faded away.
function bed(name, volume, side = 0) {
  const { ctx, out, audible } = mix
  volume = audible ? Math.max(0, volume) : 0
  let b = beds[name]
  if (!b) {
    if (volume < 0.0005) return
    const [seconds, shape, type, cut] = recipes[name]
    b = beds[name] = { buffer: noise(ctx, seconds, shape), type, cut }
  }
  const now = ctx.currentTime
  if (!b.source) {
    if (volume < 0.0005) return
    b.source = ctx.createBufferSource()
    b.source.buffer = b.buffer
    b.source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = b.type
    filter.frequency.value = b.cut
    b.gain = ctx.createGain()
    b.gain.gain.value = 0
    b.pan = ctx.createStereoPanner()
    b.source.connect(filter).connect(b.gain).connect(b.pan).connect(out)
    b.source.start(0, Math.random() * b.buffer.duration)
  }
  b.gain.gain.setTargetAtTime(volume, now, 0.35)
  b.pan.pan.setTargetAtTime(side, now, 0.2)
  if (volume < 0.0005) {
    if ((b.silent ??= now) < now - 2.5) {
      b.source.stop()
      b.source = b.silent = null
    }
  } else b.silent = null
}
function whistle(from, to, at, length, volume, side, warble = 0) {
  const { ctx, out } = mix
  const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner()
  o.frequency.setValueAtTime(from, at)
  o.frequency.exponentialRampToValueAtTime(to, at + length)
  if (warble) {
    const l = ctx.createOscillator(), d = ctx.createGain()
    l.frequency.value = warble
    d.gain.value = from * 0.06
    l.connect(d).connect(o.frequency)
    l.start(at)
    l.stop(at + length)
  }
  p.pan.value = side
  g.gain.setValueAtTime(0, at)
  g.gain.linearRampToValueAtTime(volume, at + length * 0.25)
  g.gain.linearRampToValueAtTime(0, at + length)
  o.connect(g).connect(p).connect(out)
  o.start(at)
  o.stop(at + length + 0.02)
}
const songs = [
  // Blackbird: a few low flute notes and a thin twitter at the end.
  (at, v, s) => {
    for (let i = 0; i < 4; i++) {
      const f = 1700 + 900 * Math.random()
      whistle(f, f * (0.86 + 0.3 * Math.random()), at + i * 0.21, 0.17, v, s)
    }
    for (let i = 0; i < 4; i++) whistle(4700, 5600, at + 0.92 + i * 0.055, 0.045, v * 0.35, s)
  },
  // Great tit: two notes, over and over.
  (at, v, s) => {
    for (let i = 0; i < 5; i++) {
      whistle(4350, 4300, at + i * 0.36, 0.13, v * 0.55, s)
      whistle(3350, 3300, at + i * 0.36 + 0.16, 0.14, v * 0.6, s)
    }
  },
  // Sparrows under the eaves.
  (at, v, s) => {
    for (let i = 0; i < 6; i++) whistle(3300 + 500 * Math.random(), 2700, at + i * 0.19 + Math.random() * 0.08, 0.07, v * 0.6, s, 70)
  },
  // Wood pigeon.
  (at, v, s) => {
    for (const [t, l, f] of [[0, 0.24, 470], [0.34, 0.5, 520], [0.95, 0.42, 480], [1.55, 0.2, 465], [1.85, 0.24, 460]]) whistle(f, f * 0.94, at + t, l, v * 1.1, s, 24)
  },
]
// A bronze bell: the hum, prime, tierce, quint and nominal each ring for a different time.
function bell(at, volume, side) {
  const { ctx, out } = mix
  const p = ctx.createStereoPanner()
  p.pan.value = side
  p.connect(out)
  for (const [ratio, level, ring] of [[0.5, 0.5, 6], [1, 0.8, 4], [1.19, 0.55, 3.2], [1.5, 0.3, 2.2], [2, 0.7, 2.6], [2.51, 0.24, 1.4], [3.01, 0.2, 1], [4.17, 0.12, 0.6]]) {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.frequency.value = 312 * ratio
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(volume * level, at + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, at + ring)
    o.connect(g).connect(p)
    o.start(at)
    o.stop(at + ring)
  }
}
const near = (list, p) => list.reduce((best, [x, z]) => {
  const d = Math.hypot(p.x - x, p.z - z)
  return d < best[0] ? [d, x, z] : best
}, [Infinity, 0, 0])
let due = 0, hour = null

// place: 'shop', 'street', 'flat' or null. p and yaw belong to the listener. minutes is the game clock.
export function ambience(place, p, yaw, minutes) {
  mix = mixer()
  if (!mix) return
  const { ctx, audible } = mix, now = ctx.currentTime
  const street = place === 'street', shop = place === 'shop'
  const side = ([, x, z]) => Math.max(-0.7, Math.min(0.7, ((x - p.x) * Math.cos(yaw) - (z - p.z) * Math.sin(yaw)) / 9))
  const day = climate.value.x, season = climate.value.w, wet = weather.value.x
  const open = minutes >= 420 && minutes < 1380
  bed('hall', shop ? 0.34 : 0)
  bed('shoppers', shop && open ? 0.2 : 0)
  const table = street ? near(cafes, p) : [Infinity, 0, 0]
  bed('tables', day > 0.14 && wet < 0.5 && season !== 3 ? 0.3 / (1 + (table[0] / 4) ** 2) - 0.012 : 0, street ? side(table) : 0)
  const jet = street ? near(fountains, p) : [Infinity, 0, 0]
  bed('water', season === 3 ? 0 : 0.5 / (1 + (jet[0] / 4.5) ** 2) - 0.02, street ? side(jet) : 0)
  bed('leaves', street ? (season === 3 ? 0.02 : 0.05) * (1 + (season === 2 ? 0.6 : 0) + weather.value.z * 0.8) : 0)
  // Birds sing by day, most of all in spring, and shelter from rain.
  const chorus = street && audible && day > 0.25 && wet < 0.4 ? [1, 0.7, 0.4, 0.14][season] : 0
  if (due < now - 5) due = now + 1
  if (now > due) {
    due = now + (2.2 + 6 * Math.random()) / Math.max(0.25, chorus)
    if (chorus) songs[season === 3 ? 2 : Math.floor(Math.random() * songs.length)](now + 0.05, (0.012 + 0.018 * Math.random()) * Math.sqrt(chorus), Math.random() * 1.4 - 0.7)
  }
  const h = Math.floor(minutes / 60)
  if (hour !== null && h === (hour + 1) % 24 && street && audible && h > 7 && h < 22) {
    const d = Math.hypot(p.x - church[0], p.z - church[1])
    for (let i = 0; i < (h % 12 || 12); i++) bell(now + 0.2 + i * 1.9, 0.09 / (1 + (d / 40) ** 2), side([d, ...church]))
  }
  hour = h
}
// The programme through a small set: news reader, crowd, sizzling pan or running river.
export function programme(channel, distance) {
  mix = mixer()
  if (!mix) return
  const v = channel === null ? 0 : 0.5 / (1 + (distance / 2.2) ** 2)
  bed('set', channel === 0 ? v * 0.5 : channel === 2 ? v * 0.36 : 0)
  bed('crowd', channel === 1 ? v * 0.42 : 0)
  if (channel !== null) bed('water', channel === 3 ? v * 0.4 : channel === 2 ? v * 0.09 : 0)
}
