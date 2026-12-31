import * as T from 'three'
import { frontages } from './landmarks.js'
import { garments, palettes } from './garments.js'
import { looseShape } from './greengrocer.js'
import { mobile } from './mobile.js'

const pi = Math.PI
const oak = 0xad794d,
  walnut = 0x6b452c,
  cream = 0xf1e9da,
  brass = 0xc59a52,
  coal = 0x26282b,
  steel = 0xb8bcbd,
  linen = 0xf5e6d1,
  leaf = 0x4b7440
// Wall, floor and ceiling of each trade.
const looks = {
  florist: [0xdfe5d8, 0x9b8f80, 0xf4f1ea],
  outfitter: [0xe6dfd2, 0x9a6b45, 0xf4f1ea],
  bakery: [0xead9bd, 0xa88863, 0xf6eedd],
  home: [0xd6dcd9, 0xb18a63, 0xf4f1ea],
  watches: [0x31403f, 0x5a4336, 0x3c4a48],
  cafe: [0x4d655a, 0x8a5f3f, 0xe9dfca],
  greengrocer: [0xe7e2d0, 0x8d8a82, 0xf4f1ea],
  books: [0x49382c, 0x7d5535, 0xe9dfca],
  pharmacy: [0xeef3f0, 0xc9cfca, 0xfafcfa],
  bank: [0xd8c7a4, 0x8d7a62, 0xefe4c9],
  post: [0xece5d6, 0x8f8a80, 0xf6f3ea],
  lobby: [0xc9a982, 0x6e2b33, 0xf0e3c6],
  foyer: [0x7a2733, 0x5e1c2a, 0x3a2028],
  cheese: [0xefe3c6, 0x9d7c58, 0xf6eedd],
}
const names = ['florist', 'outfitter', 'bakery', 'home', 'home', 'watches', 'cafe', 'greengrocer']
export const trade = (kind) => names[kind] || kind

// Rooms behind the shop windows, furnished and lit. Nobody can walk in, so there are no collisions.
// `world.carve` opens the wall in front of a room and `cast` lists the people inside it.
export function shopRooms(kit, world) {
  const { box, orb, cyl, form, light, plane } = kit
  const make = frontages(kit)
  const cloths = garments(kit)
  const glow = light(0xfff0cf),
    cool = light(0xf4fbff),
    amber = light(0xffc878)
  const pane = new T.MeshStandardMaterial({ color: 0xdcebee, transparent: true, opacity: 0.2, roughness: 0.08, depthWrite: false })
  const mirror = new T.MeshStandardMaterial({ color: 0xb9c7ca, metalness: 0.55, roughness: 0.16 })
  const dome = new T.SphereGeometry(0.5, 20, 10, 0, pi * 2, 0, pi / 2),
    shade = new T.CylinderGeometry(0.32, 0.5, 1, 18, 1, true),
    pail = new T.CylinderGeometry(0.5, 0.39, 1, 16),
    ring = new T.TorusGeometry(0.5, 0.05, 8, 28),
    cone = new T.ConeGeometry(0.5, 1, 14)
  let seed = 91
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const pick = (list) => list[Math.floor(rnd() * list.length)]
  const cast = []

  // Pieces. Each one takes a frame whose +v side faces the customer.
  // Heights inside a room are measured from its own floor.
  function sub(F, u, v, turn = 0) {
    const angle = F.angle + turn,
      frame = make(...F.at(u, v), angle)
    for (const k of ['b', 'f', 'r', 'o', 'tilt', 'label']) {
      const plain = frame[k],
        at = k === 'f' || k === 'label' ? 2 : 1
      frame[k] = (...a) => ((a[at] += world.floor), plain(...a))
    }
    frame.angle = angle
    return frame
  }
  function goods(F, name, u, y, v, w, h, d, turn = 0) {
    const s = looseShape(name)
    if (s) for (const p of [s, ...(s.extra || [])]) F.f(p.geometry, u, y + h / 2, v, w, h, d, p.material, turn)
  }
  function pendant(F, u, v, y, top, tone = coal) {
    F.b(u, (y + top) / 2 + 0.08, v, 0.012, top - y, 0.012, coal)
    F.f(shade, u, y + 0.07, v, 0.3, 0.17, 0.3, tone)
    F.o(u, y + 0.01, v, 0.11, 0.11, 0.11, glow)
  }
  function till(F, u, y, v) {
    F.b(u, y + 0.03, v, 0.3, 0.06, 0.26, coal)
    F.b(u, y + 0.21, v - 0.04, 0.32, 0.23, 0.03, coal)
    F.b(u, y + 0.21, v - 0.058, 0.28, 0.19, 0.01, cool)
    F.b(u + 0.27, y + 0.06, v + 0.08, 0.075, 0.03, 0.13, coal)
  }
  function counter(F, w, tone, top = linen, h = 0.98) {
    F.b(0, h / 2, 0, w, h - 0.04, 0.52, tone)
    for (let i = 0; i < Math.floor(w / 0.13); i++) F.b(-w / 2 + 0.065 + i * 0.13, h / 2, 0.268, 0.09, h - 0.14, 0.016, tone)
    F.b(0, h, 0, w + 0.08, 0.045, 0.62, top)
    F.b(0, 0.05, 0.24, w - 0.04, 0.1, 0.05, coal)
  }
  // An open dresser. `fill(shelf frame, y, row)` dresses each shelf.
  function dresser(F, w, h, rows, tone, fill, d = 0.3) {
    F.b(0, h / 2, -d / 2 + 0.01, w, h, 0.025, tone)
    for (const s of [-1, 1]) F.b((s * w) / 2, h / 2, 0, 0.035, h, d, tone)
    F.b(0, h, 0, w + 0.06, 0.05, d + 0.04, tone)
    for (let r = 0; r < rows; r++) {
      const y = 0.12 + (r * (h - 0.16)) / rows
      F.b(0, y, 0, w, 0.03, d, tone)
      if (r) F.b(0, y - 0.022, d / 2 - 0.02, w - 0.06, 0.01, 0.015, glow)
      fill(F, y + 0.015, r, (h - 0.16) / rows - 0.05)
    }
  }
  function books(F, w, y, h, v = 0) {
    let u = -w / 2 + 0.03
    let tone = pick([0x7a2f2c, 0x274a5c, 0xc9b58a, 0x3f5b43, 0x8a5a2c])
    while (u < w / 2 - 0.05) {
      if (rnd() < 0.3) tone = pick([0x7a2f2c, 0x274a5c, 0xd9cdb2, 0x3f5b43, 0x9a6a34, 0x54365a, 0x20262d, 0xb4532f, 0x6d8790])
      if (rnd() < 0.05) {
        // A few face the customer, some lie flat.
        const k = 0.16
        if (u + k > w / 2 - 0.03) break
        F.b(u + k / 2, y + h * 0.4, v + 0.06, k - 0.01, h * 0.78, 0.022, tone, 0, -0.12)
        F.b(u + k / 2, y + h * 0.5, v + 0.075, k * 0.6, h * 0.14, 0.012, cream, 0, -0.12)
        u += k + 0.01
        continue
      }
      const t = (mobile ? 0.045 : 0.02) + rnd() * 0.026,
        H = h * (0.62 + 0.3 * rnd())
      F.b(u + t / 2, y + H / 2, v + 0.01 * rnd(), t * 0.94, H, 0.17, tone, rnd() < 0.05 ? -0.12 : 0)
      if (!mobile && rnd() < 0.5) F.b(u + t / 2, y + H * 0.78, v + 0.092, t * 0.8, H * 0.05, 0.006, brass)
      u += t
    }
  }
  function bouquet(F, u, y, v, tones, size = 1) {
    F.f(pail, u, y + 0.13 * size, v, 0.24 * size, 0.26 * size, 0.24 * size, pick([steel, 0x6d7779, 0xb9a88d]))
    for (let i = 0; i < (mobile ? 6 : 11); i++) {
      const a = i * 2.4,
        r = 0.13 * size * Math.sqrt((i + 0.5) / 11),
        h = y + size * (0.42 + 0.09 * rnd())
      const x = u + r * Math.cos(a),
        z = v + r * Math.sin(a)
      F.b(x, h - 0.1 * size, z, 0.012, 0.2 * size, 0.012, leaf)
      F.o(x, h - 0.05 * size, z, 0.11 * size, 0.06 * size, 0.1 * size, i % 2 ? leaf : 0x5d8a4a)
      F.o(x, h + 0.03 * size, z, 0.088 * size, 0.08 * size, 0.088 * size, tones[i % tones.length])
      if (!mobile) F.o(x, h + 0.055 * size, z, 0.04 * size, 0.045 * size, 0.04 * size, tones[(i + 1) % tones.length])
    }
  }
  function pot(F, u, y, v, k = 1) {
    F.f(pail, u, y + 0.11 * k, v, 0.24 * k, 0.22 * k, 0.24 * k, pick([0xb5653f, 0xe6e0d4, 0x44525a]))
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        l = 0.1 + 0.02 * (i % 4)
      F.o(u + l * k * Math.cos(a), y + (0.3 + 0.05 * (i % 5)) * k, v + l * k * Math.sin(a), 0.19 * k, 0.07 * k, 0.12 * k, i % 2 ? leaf : 0x35603a)
    }
  }
  function table(F, w, d, tone, h = 0.74) {
    F.b(0, h, 0, w, 0.04, d, tone)
    for (const a of [-1, 1]) for (const b of [-1, 1]) F.b(a * (w / 2 - 0.06), h / 2, b * (d / 2 - 0.06), 0.045, h, 0.045, tone)
  }
  function chair(F, tone) {
    F.b(0, 0.45, 0, 0.4, 0.045, 0.4, tone)
    for (const a of [-1, 1]) for (const b of [-1, 1]) F.b(a * 0.17, 0.22, b * 0.17, 0.03, 0.44, 0.03, walnut)
    for (const a of [-1, 1]) F.b(a * 0.17, 0.68, -0.18, 0.03, 0.46, 0.03, walnut)
    F.b(0, 0.8, -0.18, 0.36, 0.2, 0.025, tone)
  }
  function armchair(F, tone) {
    F.b(0, 0.27, 0, 0.72, 0.26, 0.7, tone)
    F.b(0, 0.62, -0.3, 0.72, 0.62, 0.16, tone)
    for (const s of [-1, 1]) F.b(s * 0.34, 0.45, 0, 0.13, 0.4, 0.68, tone)
    F.o(0.05, 0.52, -0.14, 0.38, 0.36, 0.14, linen)
  }
  function picture(F, u, y, v, w, h) {
    F.b(u, y, v, w, h, 0.03, brass)
    F.b(u, y, v + 0.012, w - 0.06, h - 0.06, 0.02, cream)
    for (let i = 0; i < 5; i++) F.o(u + (rnd() - 0.5) * w * 0.5, y + (rnd() - 0.5) * h * 0.5, v + 0.022, w * 0.24, h * 0.2, 0.008, pick([0x6d8790, 0xc8654a, 0x3f5b43, 0xe2b94f, 0x20262d]))
  }
  const staff = (F, u, v, turn, act = 'serve') => cast.at(-1).people.push({ at: F.at(u, v), turn: F.angle + turn + pi, act, staff: true })
  const guest = (F, u, v, turn, act = 'browse', to) => cast.at(-1).people.push({ at: F.at(u, v), turn: F.angle + turn + pi, act, to: to && F.at(...to) })
  // Turns: 0 looks at the street, pi looks into the shop.

  const fit = {
    florist(F, w, D) {
      const pinks = [0xe26a7c, 0xf6e4e0, 0xc43753, 0xf5b832, 0xffac8b, 0x9280c6]
      for (const s of [-1, 1]) {
        const S = sub(F, s * (w / 2 - 0.55), -D / 2 - 0.1, (-s * pi) / 2)
        for (let r = 0; r < 3; r++) {
          S.b(0, 0.14 + r * 0.26, 0.28 - r * 0.32, 2.3, 0.28 + r * 0.52, 0.32, r % 2 ? oak : 0x9c6c45)
          for (let i = 0; i < 6; i++) bouquet(S, -0.95 + i * 0.38, 0.28 + r * 0.52, 0.28 - r * 0.32, [pinks[(i + r) % 6], pinks[(i + r + 1) % 6]], 1.05)
        }
      }
      const C = sub(F, 0.15, -D + 0.95)
      counter(C, 1.7, 0x55705d)
      till(C, 0.55, 1, 0)
      bouquet(C, -0.55, 1, 0.02, [0xf6e4e0, 0xe26a7c], 0.9)
      C.r(0, 1.06, 0.05, 0.09, 0.1, 0xb98f60)
      for (let i = 0; i < 5; i++) F.r(-0.8 + i * 0.42, 1.9, -D + 0.12, 0.07, 0.5, [0xe26a7c, 0xf5b832, 0x6d8790, cream, 0x9280c6][i])
      for (let i = 0; i < 5; i++) pot(F, -1.7 + i * 0.85, 1.98, -1.1 - 0.5 * (i % 2), 0.8)
      staff(F, 0.05, -D + 0.42, 0)
      guest(F, -0.95, -1.5, -pi / 2, 'browse')
    },
    outfitter(F, w, D) {
      const kinds = [['coat', 'jumper'], ['dress', 'tee'], ['jumper', 'jeans']]
      for (const s of [-1, 1]) {
        const S = sub(F, s * (w / 2 - 0.28), -D / 2, (-s * pi) / 2)
        const [x, z] = S.at(0, 0)
        cloths.rail(x, world.floor + 1.82, z, 2.5, S.angle, kinds[s < 0 ? 0 : 1], s + 3)
        S.b(0, 2.12, -0.05, 2.6, 0.03, 0.42, oak)
        for (let i = 0; i < 7; i++) S.b(-1.05 + i * 0.35, 2.21 + 0.03 * (i % 2), 0, 0.27, 0.13 + 0.05 * (i % 3), 0.28, [0x8b6b46, cream, 0x5a3340][i % 3])
        for (let i = 0; i < 6; i++) for (const e of [-1, 1]) S.b(-1 + i * 0.4 + e * 0.05, 0.13, 0.05, 0.085, 0.09, 0.25, [0x2b2320, 0x8a5a36, 0xe9e4da][i % 3])
        S.b(0, 0.05, 0.05, 2.5, 0.06, 0.36, oak)
      }
      const M = sub(F, -0.75, -1.15)
      table(M, 1.3, 0.75, oak, 0.8)
      for (let i = 0; i < 4; i++) for (let r = 0; r < 2; r++) for (let k = 0; k < 3 + ((i + r) % 4); k++) M.b(-0.45 + i * 0.3, 0.838 + k * 0.034, (r - 0.5) * 0.36, 0.25, 0.031, 0.31, palettes.jumper[(i + r * 2) % 5], 0)
      const [fx, fz] = F.at(1.15, -0.95)
      cloths.figure('coat', fx, world.floor, fz, F.angle - 0.3, 0x8b6b46, 0x1f2a3a)
      const C = sub(F, 0.5, -D + 0.85)
      counter(C, 1.5, walnut)
      till(C, 0.4, 1, 0)
      F.b(-1.45, 1.25, -D + 0.1, 0.8, 1.9, 0.05, brass)
      F.b(-1.45, 1.25, -D + 0.13, 0.7, 1.8, 0.03, mirror)
      picture(F, 0.6, 1.8, -D + 0.08, 0.9, 0.62)
      staff(F, 0.35, -D + 0.38, 0)
      guest(F, -0.75, -1.95, 0.1, 'browse')
    },
    bakery(F, w, D) {
      const loaves = ['crusty', 'tiger', 'loaf', 'nut', 'baguette', 'twist']
      const B = sub(F, 0, -D + 0.22)
      dresser(B, w - 0.5, 2.1, 4, oak, (S, y, r) => {
        const n = r < 1 ? 9 : 12
        for (let i = 0; i < n; i++) {
          const name = loaves[(Math.floor(i / 3) + r * 2) % 6],
            long = name === 'baguette' || name === 'twist'
          const u = ((i + 0.5) / n - 0.5) * (w - 0.7)
          if (rnd() < 0.08) continue
          goods(S, name, u, y + (long ? 0.03 : 0), 0.02, long ? 0.42 : 0.27, long ? 0.08 : 0.13, long ? 0.1 : 0.2, long ? pi / 2 - 0.3 : pi / 2 + 0.1 * rnd())
        }
      }, 0.36)
      const C = sub(F, 0.45, -D + 1.35)
      counter(C, 2.9, 0x8a4b2e)
      C.b(-0.35, 1.2, 0.24, 2.1, 0.38, 0.012, pane)
      C.b(-0.35, 1.4, 0.05, 2.1, 0.012, 0.4, pane)
      for (const s of [-1, 0, 1]) C.b(-0.35 + s * 1.05, 1.2, 0.24, 0.02, 0.4, 0.02, brass)
      const sweet = ['croissant', 'eclair', 'tart', 'cupcake', 'doughnut', 'bagel']
      for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) goods(C, sweet[i], -1.25 + i * 0.35 + 0.14 * (k % 2), 1.03 + (k > 4 ? 0.06 : 0), 0.17 - 0.14 * Math.floor((k % 5) / 2), 0.12, 0.065, 0.1, k)
      goods(C, 'berrycake', -0.9, 1.42, 0, 0.27, 0.1, 0.27)
      goods(C, 'carrotcake', -0.2, 1.42, 0, 0.27, 0.1, 0.27)
      till(C, 1.08, 1, 0)
      for (let i = 0; i < 3; i++) {
        F.f(pail, -w / 2 + 0.45, 0.28, -0.85 - i * 0.55, 0.42, 0.56, 0.42, 0xb58b5a)
        for (let k = 0; k < 7; k++) goods(F, 'baguette', -w / 2 + 0.45 + 0.1 * Math.cos(k * 2.4), 0.72 + 0.03 * (k % 3), -0.85 - i * 0.55 + 0.1 * Math.sin(k * 2.4), 0.09, 0.08, 0.09)
      }
      for (const u of [-0.8, 0.45, 1.7]) pendant(F, u, -D + 1.35, 1.95, 2.55, brass)
      staff(F, -0.1, -D + 0.78, 0)
      staff(F, 1.45, -D + 0.76, 0.2, 'carry')
      guest(F, 0.7, -D + 2.05, pi, 'wait')
      guest(F, -0.35, -D + 2.2, pi + 0.3, 'wait')
    },
    home(F, w, D) {
      const jars = [0x6f8f8c, 0xe9e2d2, 0xc8654a, 0x2f5a68, 0xe2b94f, 0x44525a]
      dresser(sub(F, 0, -D + 0.2), w - 0.6, 2.1, 5, 0xc49a6c, (S, y, r, h) => {
        for (let i = 0; i < 15; i++) {
          const u = -w / 2 + 0.55 + i * ((w - 1.1) / 14),
            tone = jars[(i + r * 2) % 6],
            k = (i + r) % 5
          if (k === 0) S.f(shade, u, y + 0.12, 0, 0.22, 0.2, 0.22, amber)
          else if (k === 1) for (let j = 0; j < 5; j++) S.r(u, y + 0.01 + j * 0.018, 0, 0.23 - 0.004 * j, 0.012, j % 2 ? cream : tone)
          else if (k === 2) S.r(u, y + h * 0.32, 0, 0.12, h * 0.62, tone), S.r(u, y + h * 0.7, 0, 0.07, h * 0.16, tone)
          else if (k === 3) for (const e of [-1, 1]) S.r(u + e * 0.055, y + 0.05, 0.03 * e, 0.09, 0.1, tone)
          else S.o(u, y + 0.1, 0, 0.2, 0.2, 0.19, tone)
        }
      })
      const M = sub(F, -0.95, -1.5, 0.12)
      table(M, 1.5, 0.85, 0xb18a63)
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        M.r(a * 0.42, 0.768, b * 0.24, 0.26, 0.012, cream)
        M.r(a * 0.42, 0.78, b * 0.24, 0.19, 0.012, jars[a + b + 2])
        M.r(a * 0.42 + 0.17, 0.82, b * 0.24, 0.065, 0.11, pane)
        chair(sub(M, a * 0.42, b * 0.66, b > 0 ? pi : 0), 0x55705d)
      }
      pot(M, 0, 0.76, 0, 0.9)
      armchair(sub(F, 1.6, -1.35, -0.5), 0x9c5a3c)
      F.r(2.2, 0.7, -2.1, 0.04, 1.4, brass)
      F.f(shade, 2.2, 1.5, -2.1, 0.42, 0.28, 0.42, amber)
      for (let i = 0; i < 4; i++) F.o(0.75, 0.13 + i * 0.14, -2.3, 0.5, 0.18, 0.46, [0xc8654a, 0xe2b94f, 0x3f5b43, cream][i])
      for (const [u, k] of [[-1.4, 0.34], [-0.95, 0.44], [-0.5, 0.3]]) pendant(F, u, -1.5, 1.9 + k * 0.3, 2.55, jars[Math.round(k * 10) % 6])
      staff(F, 1.0, -D + 0.75, 0.3, 'tidy')
      guest(F, 0.45, -1.45, pi * 0.6, 'browse')
    },
    watches(F, w, D) {
      for (const [u, v, l] of [[-1.35, -1.3, 1.5], [1.35, -1.3, 1.5], [0, -D + 0.95, 2.6]]) {
        const C = sub(F, u, v)
        C.b(0, 0.42, 0, l, 0.84, 0.5, walnut)
        C.b(0, 0.86, 0, l + 0.04, 0.03, 0.54, brass)
        C.b(0, 0.885, 0, l - 0.06, 0.02, 0.46, 0x3c1f2a)
        for (const [x, z, a, b] of [[0, 0.25, l, 0.012], [0, -0.25, l, 0.012], [l / 2, 0, 0.012, 0.5], [-l / 2, 0, 0.012, 0.5]]) C.b(x, 0.99, z, a, 0.22, b, pane)
        C.b(0, 1.1, 0, l, 0.012, 0.5, pane)
        C.b(0, 1.085, 0.2, l - 0.1, 0.012, 0.02, glow)
        for (let i = 0; i < Math.floor(l / 0.15); i++) for (const b of [-1, 1]) {
          const x = -l / 2 + 0.12 + i * 0.15,
            t = [brass, steel, 0xd8b08a][(i + b + 1) % 3]
          C.b(x, 0.925, b * 0.1, 0.03, 0.09, 0.05, [0x2b2320, 0x7a4a2c, steel][i % 3], 0, 0.5)
          C.r(x, 0.955, b * 0.1 + 0.02, 0.045, 0.012, t)
          C.r(x, 0.963, b * 0.1 + 0.02, 0.035, 0.004, i % 2 ? cream : coal)
        }
      }
      for (let i = 0; i < 9; i++) {
        const u = -1.9 + (i % 5) * 0.95 + (i > 4 ? 0.47 : 0),
          y = i > 4 ? 1.35 : 1.95,
          r = 0.32 + 0.1 * (i % 3)
        F.f(ring, u, y, -D + 0.1, r, r, 0.5, [brass, walnut, steel][i % 3])
        F.b(u, y, -D + 0.06, r * 0.7, r * 0.7, 0.03, cream, pi / 4)
        F.b(u, y, -D + 0.07, r * 0.7, r * 0.7, 0.03, cream)
        const a = 0.7 + 0.03 * i
        F.b(u - Math.sin(a) * 0.06 * r * 3, y + Math.cos(a) * 0.06 * r * 3, -D + 0.1, 0.018, r * 0.36, 0.01, coal, a)
        F.b(u + 0.05 * r, y - 0.02, -D + 0.1, r * 0.26, 0.018, 0.01, coal)
      }
      for (const s of [-1, 1]) {
        // Long-case clocks by the side walls.
        F.b(s * (w / 2 - 0.3), 0.95, -2.1, 0.36, 1.9, 0.26, walnut)
        F.f(ring, s * (w / 2 - 0.3), 1.64, -1.955, 0.27, 0.27, 0.3, brass)
        F.b(s * (w / 2 - 0.3), 1.64, -1.965, 0.19, 0.19, 0.015, cream)
        F.b(s * (w / 2 - 0.3), 0.85, -1.965, 0.2, 0.8, 0.012, coal)
        F.r(s * (w / 2 - 0.3), 0.7, -1.95, 0.09, 0.09, brass)
        pendant(F, s * 1.35, -1.3, 1.85, 2.55, brass)
      }
      staff(F, 0, -D + 0.42, 0)
      guest(F, 0.55, -D + 1.65, pi, 'browse')
    },
    cafe(F, w, D) {
      const C = sub(F, 0.4, -D + 1.15)
      counter(C, 3.1, 0x35564a, 0xd9c3a2, 1.02)
      // Espresso machine, grinder and cups.
      C.b(-0.6, 1.24, -0.02, 0.78, 0.38, 0.44, steel)
      C.b(-0.6, 1.36, 0.215, 0.7, 0.12, 0.02, 0x9e2f2a)
      for (const s of [-1, 1]) {
        C.b(-0.6 + s * 0.17, 1.2, -0.27, 0.09, 0.05, 0.12, coal)
        C.b(-0.6 + s * 0.17, 1.17, -0.36, 0.03, 0.03, 0.14, coal)
      }
      for (let i = 0; i < 10; i++) C.r(-0.88 + (i % 5) * 0.14, 1.47, -0.08 + Math.floor(i / 5) * 0.14, 0.09, 0.08, cream)
      C.b(-1.2, 1.2, 0, 0.17, 0.3, 0.22, coal)
      C.f(cone, -1.2, 1.45, 0, 0.2, 0.2, 0.2, pane, 0)
      C.b(0.35, 1.2, 0.2, 0.95, 0.32, 0.012, pane)
      for (let i = 0; i < 9; i++) goods(C, ['croissant', 'cupcake', 'tart'][i % 3], 0 + (i % 5) * 0.17, 1.05 + 0.1 * Math.floor(i / 5) * 0, 0.08 - 0.15 * Math.floor(i / 5), 0.13, 0.07, 0.1, i)
      till(C, 1.2, 1.04, 0)
      const B = sub(F, 0.4, -D + 0.16)
      for (let r = 0; r < 3; r++) {
        B.b(0, 1.32 + r * 0.36, 0, 3.2, 0.035, 0.24, walnut)
        for (let i = 0; i < 17; i++) {
          const u = -1.5 + i * 0.19
          if (r === 0) for (let k = 0; k < 2; k++) B.r(u, 1.37 + k * 0.07, 0, 0.1, 0.065, k % 2 ? cream : 0x6f8f8c)
          else if (r === 1) B.b(u, 1.8, 0, 0.13, 0.2, 0.09, [0x2b2320, 0xb5653f, 0x35564a][(i >> 1) % 3])
          else B.r(u, 2.14, 0, 0.075, 0.23, [0x7a4a2c, 0xc98a3c, 0x3f5b43, 0x7a2733][i % 4])
        }
      }
      for (const u of [-1.55, 0.35]) {
        const M = sub(F, u, -0.95)
        M.r(0, 0.73, 0, 0.62, 0.035, walnut)
        M.r(0, 0.37, 0, 0.06, 0.72, coal)
        M.r(0, 0.02, 0, 0.38, 0.03, coal)
        for (const s of [-1, 1]) {
          M.r(s * 0.17, 0.79, 0.03, 0.08, 0.07, cream)
          M.r(s * 0.17, 0.758, 0.03, 0.15, 0.012, cream)
          chair(sub(M, s * 0.6, 0, (-s * pi) / 2), 0x9c6c45)
        }
        pendant(F, u, -0.95, 1.85, 2.55, 0x35564a)
      }
      F.b(-w / 2 + 0.05, 1.6, -1.8, 0.03, 0.8, 1.1, coal)
      for (let i = 0; i < 6; i++) F.b(-w / 2 + 0.07, 1.88 - i * 0.11, -1.75, 0.012, 0.025, 0.4 + 0.3 * rnd(), cream)
      pot(F, -w / 2 + 0.4, 0, -2.8, 1.9)
      staff(F, -0.2, -D + 0.62, 0, 'brew')
      staff(F, 1.45, -D + 0.62, 0)
      guest(F, 1.5, -D + 1.85, pi, 'wait')
      guest(F, -0.95, -0.95, pi / 2, 'sit')
      guest(F, -2.15, -0.95, -pi / 2, 'sit')
    },
    greengrocer(F, w, D) {
      const crops = ['apple', 'orange', 'lemon', 'green', 'pepper', 'tomato', 'carrot', 'cucumber', 'aubergine', 'broccoli', 'onion', 'potato', 'peach', 'avocado', 'kiwi', 'lime']
      const size = { carrot: [0.19, 0.036, 0.036], cucumber: [0.3, 0.05, 0.05], aubergine: [0.2, 0.085, 0.085], broccoli: [0.15, 0.13, 0.15] }
      let k = 0
      const bank = (S, l) => {
        for (let r = 0; r < 3; r++)
          for (let i = 0; i < Math.round(l / 0.55); i++) {
            const u = -l / 2 + 0.275 + i * 0.55,
              y = 0.42 + r * 0.27,
              v = 0.36 - r * 0.38,
              name = crops[k++ % 16]
            S.b(u, y / 2, v, 0.53, y, 0.37, r % 2 ? 0x9c6c45 : oak)
            S.b(u, y + 0.03, v + 0.18, 0.53, 0.09, 0.015, 0xc79c66)
            const [a, b, c] = size[name] || [0.08, 0.075, 0.08]
            const nx = Math.max(2, Math.floor(0.5 / a)),
              nz = Math.max(2, Math.floor(0.34 / c))
            for (let x = 0; x < nx; x++) for (let z = 0; z < nz; z++) for (let t = 0; t < (mobile ? 1 : 2); t++) {
              if (t && rnd() < 0.35) continue
              goods(S, name, u + ((x + 0.5) / nx - 0.5) * 0.48 + 0.012 * rnd() + t * 0.02, y + t * b * 0.7, v + ((z + 0.5) / nz - 0.5) * 0.33 + t * 0.02, a, b, c, rnd() * (a > 0.1 ? 0.2 : 6))
            }
          }
      }
      bank(sub(F, 0, -D + 0.75), 4.4)
      bank(sub(F, -w / 2 + 0.75, -1.35, pi / 2), 1.65)
      const C = sub(F, 1.5, -1.45, -0.5)
      counter(C, 1.2, 0x55705d)
      till(C, 0.3, 1, 0)
      C.b(-0.3, 1.05, 0.02, 0.3, 0.08, 0.26, steel)
      C.r(-0.3, 1.13, 0.02, 0.3, 0.03, steel)
      for (let i = 0; i < 4; i++) goods(C, 'lemon', -0.36 + 0.06 * i, 1.14, 0.02 + 0.05 * (i % 2), 0.08, 0.06, 0.06, i)
      F.b(0, 2.05, -D + 0.08, 2.6, 0.55, 0.03, coal)
      for (let i = 0; i < 12; i++) F.b(-0.95 + (i % 3) * 0.92, 2.2 - Math.floor(i / 3) * 0.1, -D + 0.1, 0.5 + 0.2 * rnd(), 0.03, 0.012, cream)
      for (const u of [-1, 1]) pendant(F, u, -1.7, 1.95, 2.55, 0x35564a)
      staff(F, 1.25, -1.95, -0.4)
      guest(F, -0.35, -1.45, pi, 'browse')
    },
    books(F, w, D) {
      const wall = (S, l, rows = 6) => dresser(S, l, 2.2, rows, walnut, (Q, y, r, h) => books(Q, l - 0.05, y, h, 0.02), 0.27)
      const n = Math.max(2, Math.round(w / 1.9))
      for (let i = 0; i < n; i++) wall(sub(F, ((i + 0.5) / n - 0.5) * (w - 0.1), -D + 0.17), (w - 0.1) / n - 0.02)
      for (const s of [-1, 1]) wall(sub(F, s * (w / 2 - 0.17), -D / 2 - 0.2, (-s * pi) / 2), 2.1)
      // Tables of new titles, stacked by hand.
      const tables = Math.max(1, Math.round(w / 3.4))
      for (let t = 0; t < tables; t++) {
        const M = sub(F, ((t + 0.5) / tables - 0.5) * (w - 1.2), -1.35, 0.06 * (t % 2 ? 1 : -1))
        table(M, 1.55, 0.8, oak, 0.72)
        for (let i = 0; i < 6; i++) for (let r = 0; r < 3; r++) {
          const c = pick([0x7a2f2c, 0x274a5c, 0xe2b94f, 0x3f5b43, 0xb4532f, 0x54365a, 0x6d8790, cream])
          const k = 1 + Math.floor(rnd() * 5)
          for (let j = 0; j < k; j++) M.b(-0.62 + i * 0.25 + 0.006 * rnd(), 0.755 + j * 0.028, -0.26 + r * 0.26, 0.17, 0.026, 0.23, c)
          M.b(-0.62 + i * 0.25, 0.742 + k * 0.028, -0.29 + r * 0.26, 0.12, 0.004, 0.05, cream)
        }
        pendant(F, ((t + 0.5) / tables - 0.5) * (w - 1.2), -1.35, 1.9, 2.6, 0x35564a)
      }
      // New titles stand in the window, covers to the street.
      if (w > 8) for (const s of [-1, 1]) {
        const l = w / 2 - 1.3,
          W = sub(F, s * (1.2 + l / 2), -0.3)
        W.b(0, 0.24, 0, l, 0.48, 0.42, walnut)
        W.b(0, 0.6, -0.12, l, 0.24, 0.18, oak)
        for (let r = 0; r < 2; r++) for (let u = -l / 2 + 0.16; u < l / 2 - 0.1; u += 0.27 + 0.05 * rnd()) {
          if (rnd() < 0.12) continue
          const c = pick([0x7a2f2c, 0x274a5c, 0xe2b94f, 0x3f5b43, 0xb4532f, 0x54365a, 0x6d8790, 0xe8dcc2, 0x20262d]),
            y = r ? 0.86 : 0.61,
            v = r ? -0.12 : 0.09
          W.b(u, y, v, 0.18, 0.26, 0.03, c, 0, -0.2)
          W.b(u, y + 0.055, v + 0.007, 0.13, 0.045, 0.026, cream, 0, -0.2)
          W.b(u, y - 0.045, v + 0.024, 0.1, 0.08, 0.012, pick([0xc8654a, 0xe2b94f, 0x9fc3d4, 0x3f5b43]), 0, -0.2)
        }
      }
      // Rolling ladder, reading chair and the desk.
      const L = sub(F, w * 0.17, -D + 0.52)
      for (const s of [-1, 1]) L.b(s * 0.2, 1.1, 0, 0.035, 2.2, 0.05, oak, 0, -0.14)
      for (let i = 0; i < 7; i++) L.b(0, 0.25 + i * 0.3, 0.12 - i * 0.042, 0.38, 0.03, 0.05, oak)
      armchair(sub(F, -w / 2 + 0.95, -D + 0.95, 0.6), 0x35564a)
      const C = sub(F, w / 2 - 1.25, -D + 1.05, -0.35)
      counter(C, 1.3, walnut)
      till(C, 0.3, 1, 0)
      for (let k = 0; k < 5; k++) C.b(-0.35, 1.03 + k * 0.03, 0.02, 0.2, 0.028, 0.26, pick([0x7a2f2c, 0x274a5c, 0xe2b94f]), 0)
      staff(F, w / 2 - 1.35, -D + 0.55, -0.25)
      guest(F, -w * 0.16, -D + 0.75, pi, 'read')
      guest(F, w * 0.06, -2.05, 0, 'browse')
    },
    pharmacy(F, w, D) {
      const care = ['r118', 'r119', 'r120', 'r121', 'r122', 'r123', 'r124', 'r125', 'r126', 'r127', 'r115', 'r116', 'r113']
      const shelves = (S, l, from) => dresser(S, l, 2.05, 5, 0xf4f6f4, (Q, y, r) => {
        for (let i = 0, u = -l / 2 + 0.09; u < l / 2 - 0.07; i++) {
          const g = Math.floor(i / 3) + r * 3 + from
          if (g % 3 === 2) {
            Q.b(u, y + 0.06, 0.03, 0.095, 0.12 + 0.03 * (g % 2), 0.09, [0x2f7d74, 0xc8504a, 0x3f6f9c, 0xe8b93e][g % 4])
            Q.b(u, y + 0.07, 0.077, 0.08, 0.045, 0.006, 0xffffff)
            u += 0.102
          } else {
            goods(Q, care[g % care.length], u, y, 0.05, 0.075, 0.2, 0.05)
            u += 0.09
          }
        }
      }, 0.28)
      shelves(sub(F, 0, -D + 0.18), w - 0.6, 0)
      for (const s of [-1, 1]) shelves(sub(F, s * (w / 2 - 0.18), -1.35, (-s * pi) / 2), 1.9, 5 + s)
      const C = sub(F, 0.2, -D + 1.1)
      counter(C, 2.5, 0xe4ebe7, 0xffffff)
      C.b(0, 0.6, 0.285, 1.3, 0.34, 0.012, 0x236458)
      C.b(0, 0.6, 0.295, 0.09, 0.26, 0.012, 0xffffff)
      C.b(0, 0.6, 0.295, 0.26, 0.09, 0.012, 0xffffff)
      till(C, 0.85, 1, 0)
      for (let i = 0; i < 6; i++) C.b(-0.95 + i * 0.13, 1.09, 0.12, 0.1, 0.15, 0.06, [0x2f7d74, 0xc8504a, 0xe8b93e][i % 3])
      staff(F, 0.1, -D + 0.58, 0)
      guest(F, 0.5, -D + 1.8, pi, 'wait')
      guest(F, -1.45, -1.3, pi / 2 + pi, 'browse')
    },
    bank(F, w, D) {
      for (let i = 0; i < 3; i++) {
        const C = sub(F, (i - 1) * 2.05, -D + 1)
        C.b(0, 0.55, 0, 2, 1.1, 0.6, 0x5a3a26)
        C.b(0, 0.55, 0.31, 1.7, 0.8, 0.02, walnut)
        C.b(0, 1.12, 0.03, 2.06, 0.05, 0.72, 0xe6dcc6)
        C.b(0, 1.72, 0.05, 1.9, 1.1, 0.015, pane)
        for (const s of [-1, 1]) C.b(s, 1.75, 0.05, 0.07, 1.25, 0.09, brass)
        C.b(0, 2.38, 0.05, 2.06, 0.09, 0.12, brass)
        C.r(0, 2.62, 0.05, 0.02, 0.3, brass)
        C.b(0, 2.72, 0.05, 0.36, 0.22, 0.05, 0x1c3a34)
        C.b(0, 2.72, 0.08, 0.05, 0.13, 0.01, 0xf3dfa6)
        C.b(0.5, 1.3, -0.15, 0.4, 0.28, 0.03, coal)
        if (i !== 1) staff(F, (i - 1) * 2.05, -D + 0.45, 0)
      }
      for (const u of [-3.1, 0, 3.1]) {
        F.r(u, 3.2, -1.2, 0.03, 1.4, brass)
        for (let k = 0; k < 8; k++) {
          const a = (k * pi) / 4
          F.b(u + 0.24 * Math.cos(a), 2.4, -1.2 + 0.24 * Math.sin(a), 0.03, 0.03, 0.03, brass)
          F.o(u + 0.36 * Math.cos(a), 2.5, -1.2 + 0.36 * Math.sin(a), 0.13, 0.15, 0.13, glow)
        }
      }
      for (const u of [-1.2, -0.4, 0.4, 1.2]) {
        F.r(u, 0.48, -0.95, 0.04, 0.96, brass)
        F.r(u, 0.02, -0.95, 0.28, 0.03, brass)
        if (u < 1) F.b(u + 0.4, 0.86, -0.95, 0.78, 0.04, 0.012, 0x7a2b2a)
      }
      for (const s of [-1, 1]) {
        const M = sub(F, s * 4.4, -1.5, -s * 0.5)
        table(M, 1.4, 0.7, walnut)
        M.b(-0.3, 0.94, -0.1, 0.42, 0.28, 0.03, coal)
        chair(sub(M, 0, 0.75, pi), 0x7a2b2a)
        pot(F, s * 5.35, 0, -2.45, 2)
      }
      guest(F, 0.3, -1.4, pi, 'wait')
      guest(F, -2, -1.3, pi, 'wait')
      guest(F, 2.9, -0.55, pi / 2, 'stroll', [-3, -0.55])
    },
    post(F, w, D) {
      const C = sub(F, 0.2, -D + 1.15)
      C.b(0, 0.5, 0, 4.2, 1, 0.6, 0xa3241c)
      C.b(0, 1.02, 0.03, 4.3, 0.05, 0.7, cream)
      C.b(0, 1.55, 0.08, 4.1, 0.95, 0.014, pane)
      for (let i = 0; i < 4; i++) {
        C.b(-1.5 + i, 2.12, 0.1, 0.92, 0.2, 0.05, [0xa3241c, 0x1d4f7c, 0x2f6b4a, 0x5a3340][i])
        C.b(-1.5 + i, 2.12, 0.13, 0.5, 0.05, 0.01, cream)
        C.b(-1.35 + i, 1.2, -0.12, 0.34, 0.24, 0.03, coal)
        C.b(-1.75 + i, 1.09, -0.02, 0.26, 0.08, 0.24, steel)
      }
      dresser(sub(F, 0.2, -D + 0.2), 4.2, 2.1, 4, 0x8d9294, (S, y, r, h) => {
        for (let u = -2; u < 1.9; ) {
          const a = 0.2 + 0.22 * rnd(),
            b = h * (0.35 + 0.55 * rnd())
          if (u + a > 2.05) break
          S.b(u + a / 2, y + b / 2, 0, a - 0.02, b, 0.28, pick([0xb98955, 0xa87642, 0xcaa06c, 0xf1ede4]))
          S.b(u + a / 2, y + b / 2, 0.143, 0.045, b, 0.004, 0xd8bf96)
          S.b(u + a * 0.7, y + b * 0.6, 0.146, 0.08, 0.05, 0.004, 0xffffff)
          u += a
        }
      }, 0.34)
      const R = sub(F, -w / 2 + 0.45, -1.3, pi / 2)
      R.b(0, 0.9, -0.08, 1, 1.8, 0.04, 0xa3241c)
      for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) R.b(-0.4 + i * 0.16, 0.42 + r * 0.29, 0, 0.13, 0.19, 0.012, pick([0x6d8790, 0xe2b94f, 0xc8654a, cream, 0x3f5b43, 0x9fc3d4]), 0, -0.2)
      F.b(w / 2 - 0.5, 0.4, -1.5, 0.6, 0.8, 0.5, 0x8d9294)
      F.b(w / 2 - 0.5, 0.95, -1.5, 0.3, 0.26, 0.3, 0xb98955)
      staff(F, -0.8, -D + 0.62, 0)
      staff(F, 1.3, -D + 0.62, 0)
      guest(F, -0.7, -D + 1.9, pi, 'wait')
      guest(F, 1.1, -1.05, pi, 'wait')
    },
    lobby(F, w, D) {
      const C = sub(F, 0, -D + 1.1)
      counter(C, Math.min(3.2, w - 1), walnut, 0x2a2422, 1.1)
      const l = Math.min(3, w - 1)
      F.b(0, 1.75, -D + 0.1, l, 1.1, 0.06, walnut)
      for (let r = 0; r < 4; r++) for (let i = 0; i < Math.floor(l / 0.22); i++) {
        F.b(-l / 2 + 0.13 + i * 0.22, 1.36 + r * 0.25, -D + 0.14, 0.19, 0.21, 0.04, 0x4a2f1e)
        if ((i * 3 + r) % 4) F.b(-l / 2 + 0.13 + i * 0.22, 1.37 + r * 0.25, -D + 0.17, 0.03, 0.1, 0.012, brass)
      }
      C.o(0.7, 1.16, 0.1, 0.11, 0.09, 0.11, brass)
      bouquet(C, -0.8, 1.12, 0, [0xf6e4e0, 0xb5475f], 1.2)
      const top = w > 5 ? 3.0 : 2.45
      for (const u of w > 5 ? [-2.6, 2.6] : [0]) {
        F.r(u, top + 0.2, -1.7, 0.025, 0.7, brass)
        for (let r = 0; r < 2; r++) for (let k = 0; k < 10 - r * 4; k++) {
          const a = (k * 2 * pi) / (10 - r * 4),
            q = 0.36 - r * 0.16
          F.o(u + q * Math.cos(a), top - 0.18 + r * 0.17, -1.7 + q * Math.sin(a), 0.08, 0.11, 0.08, glow)
          F.b(u + q * Math.cos(a), top - 0.27 + r * 0.17, -1.7 + q * Math.sin(a), 0.03, 0.08, 0.03, pane)
        }
      }
      for (const s of w > 5 ? [-1, 1] : [1]) {
        const u = w > 5 ? s * 3.6 : 0.45
        if (w > 5) {
          armchair(sub(F, u - 0.65, -1.5, 0.7), 0x35564a)
          armchair(sub(F, u + 0.65, -1.5, -0.7), 0x7a3340)
          F.r(u, 0.46, -1.2, 0.5, 0.035, walnut)
          F.r(u, 0.23, -1.2, 0.05, 0.46, brass)
          bouquet(F, u, 0.48, -1.2, [0xc43753, 0xf6e4e0], 0.7)
          for (const e of [-1, 1]) picture(F, u + e * 0.7, 1.85, -D + 0.08, 0.7, 0.9)
          pot(F, s * (w / 2 - 0.4), 0, -D + 0.6, 2.3)
        } else pot(F, w / 2 - 0.35, 0, -0.7, 1.7)
        // Suitcases waiting for the porter.
        F.b(s * 1.45, 0.3, -1.25, 0.42, 0.56, 0.2, 0x7a4a2c)
        F.b(s * 1.5, 0.2, -1.0, 0.46, 0.36, 0.17, 0x274a5c)
      }
      staff(F, 0.15, -D + 0.55, 0)
      if (w > 5) {
        guest(F, -0.2, -D + 1.85, pi, 'wait')
        staff(F, 1.9, -1.3, 0.3, 'stand')
        guest(F, -1.6, -1.1, pi / 2, 'stroll', [1, -1.0])
      }
    },
    foyer(F, w, D) {
      const C = sub(F, 0, -D + 1.15)
      C.b(0, 0.52, 0, 4.4, 1.04, 0.62, 0x8f2f35)
      for (let i = 0; i < 17; i++) C.b(-2.1 + i * 0.262, 0.52, 0.315, 0.13, 0.9, 0.02, i % 2 ? brass : 0x8f2f35)
      C.b(0, 1.06, 0.03, 4.5, 0.05, 0.72, cream)
      C.b(0, 2.35, -0.55, 4.4, 0.5, 0.08, amber)
      for (let i = 0; i < 4; i++) {
        C.b(-1.65 + i * 1.1, 2.35, -0.5, 0.95, 0.4, 0.03, 0x3a2028)
        C.b(-1.65 + i * 1.1, 2.42, -0.48, 0.6, 0.08, 0.012, 0xffe7b0)
        C.b(-1.65 + i * 1.1, 2.27, -0.48, 0.42, 0.05, 0.012, cream)
      }
      // Popcorn machines, cups and sweets.
      for (const u of [-1.4, 0.9]) {
        C.b(u, 1.42, -0.02, 0.62, 0.66, 0.4, pane)
        C.b(u, 1.8, -0.02, 0.68, 0.14, 0.46, 0xc42f35)
        C.b(u, 1.13, -0.02, 0.68, 0.08, 0.46, 0xc42f35)
        C.b(u, 1.71, -0.02, 0.5, 0.02, 0.3, glow)
        for (let i = 0; i < (mobile ? 24 : 70); i++) C.o(u + (rnd() - 0.5) * 0.54, 1.2 + 0.2 * rnd() * (1 - Math.abs(i % 7 - 3) / 6), (rnd() - 0.5) * 0.34, 0.05, 0.045, 0.05, i % 3 ? 0xfff0bd : 0xf3cf74)
      }
      for (let i = 0; i < 9; i++) C.f(shade, -0.55 + (i % 5) * 0.12, 1.15 + 0.03 * Math.floor(i / 5), 0.1 * Math.floor(i / 5), 0.13, 0.17, -0.13, i % 2 ? 0xc42f35 : cream)
      till(C, 1.85, 1.08, 0)
      for (const s of [-1, 1]) {
        const P = sub(F, s * (w / 2 - 0.06), -1.9, (-s * pi) / 2)
        for (const u of [-0.7, 0.7]) picture(P, u, 1.8, 0.02, 0.95, 1.35)
        for (const v of [-1.2, -2.0]) F.r(s * 0.75, 0.5, v, 0.04, 1, brass), F.o(s * 0.75, 1.02, v, 0.09, 0.09, 0.09, brass)
        F.b(s * 0.75, 0.84, -1.6, 0.04, 0.05, 0.8, 0xa3323d)
      }
      for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) F.o((i - 2) * 1.25, 3.18, -0.7 - j * 0.9, 0.15, 0.08, 0.15, glow)
      staff(F, -0.35, -D + 0.6, 0)
      staff(F, 1.6, -D + 0.6, 0)
      guest(F, 0, -D + 1.95, pi, 'wait')
      guest(F, 0.35, -1.5, pi + 0.2, 'wait')
      guest(F, -2.4, -1.2, -pi / 2, 'stroll', [2.4, -1.0])
    },
    cheese(F, w, D) {
      const C = sub(F, 0, -D + 1.05)
      counter(C, w - 0.3, 0x5b3246)
      const kinds = ['cheddar', 'stilton', 'brie', 'salami']
      for (let i = 0; i < 12; i++) goods(C, kinds[i % 4], -w / 2 + 0.35 + (i % 6) * ((w - 0.7) / 5), 1.02, 0.14 - 0.2 * Math.floor(i / 6), 0.18, 0.09, 0.13, i)
      C.b(0, 1.22, 0.27, w - 0.35, 0.4, 0.012, pane)
      dresser(sub(F, 0, -D + 0.18), w - 0.2, 2.1, 4, oak, (S, y, r) => {
        for (let i = 0; i < Math.floor(w / 0.32); i++) S.r(-w / 2 + 0.3 + i * 0.32, y + 0.065, 0, 0.27, 0.13, [0xe6a93a, 0xefdca8, 0xd8c9a0, 0xa8481f][(i + r) % 4])
      }, 0.32)
      pendant(F, 0, -D + 1.05, 1.9, 2.55, brass)
      staff(F, 0.1, -D + 0.55, 0)
    },
  }

  // One room. `front` is where its floor starts, a hand's width behind the glass.
  return {
    cast,
    room(kind, { X, Z, angle, w = 5.36, depth = 3.3, height = 2.62, openings, front = 0.095, glass, open = 0 }) {
      kind = trade(kind)
      const base = make(X, Z, angle)
      base.angle = angle
      const y0 = world.floor
      const ax = Math.abs(Math.cos(angle)) > 0.5
      const carve = (u, W, bottom, top, v0, v1) => {
        const [x, z] = base.at(u, (v0 + v1) / 2)
        const d = v1 - v0
        world.carve([x - (ax ? W : d) / 2, bottom, z - (ax ? d : W) / 2, x + (ax ? W : d) / 2, top, z + (ax ? d : W) / 2])
      }
      const inside = openings ? -0.22 : front
      carve(0, w, y0 - 0.02, y0 + height, inside - depth - 0.05, inside)
      // A corner shop has glass on its side as well.
      if (open) carve(open * (w / 2 + 0.17), 0.44, 0.15, 2.9, inside - depth + 0.03, inside + 0.1)
      for (const [u, W, bottom, top, arch] of openings || []) {
        const steps = arch ? 9 : 1
        for (let i = 0; i < steps; i++) {
          const a = ((i + 0.5) / steps - 0.5) * W
          const rise = arch ? Math.sqrt(Math.max(0, (W / 2) ** 2 - a * a)) : 0
          carve(u + a, W / steps + 0.002, bottom, top + rise, inside - 0.02, 0.12)
        }
      }
      world.inside(() => {
        const G = sub(base, 0, inside)
        const [wall, floor, ceiling] = looks[kind]
        G.b(0, height / 2, -depth, w + 0.1, height + 0.1, 0.06, wall)
        for (const s of [-1, 1]) if (s !== open) G.b(s * (w / 2 + 0.01), height / 2, -depth / 2, 0.05, height + 0.1, depth, wall)
        G.b(0, -0.012, -depth / 2, w, 0.03, depth, floor)
        G.b(0, height + 0.01, -depth / 2, w, 0.05, depth, ceiling)
        G.b(0, 0.07, -depth + 0.045, w, 0.14, 0.03, floor)
        const boards = kind === 'cafe' || kind === 'books' || kind === 'home' || kind === 'outfitter' || kind === 'bakery'
        if (!mobile) for (let i = 1; i < w / 0.3; i++) G.b(-w / 2 + i * 0.3, 0.0045, -depth / 2, boards ? 0.008 : 0.012, 0.003, depth, boards ? walnut : 0xbdb7aa)
        if (!boards && !mobile) for (let i = 1; i < depth / 0.3; i++) G.b(0, 0.0045, -i * 0.3, w, 0.003, 0.012, 0xbdb7aa)
        // Track lights along the ceiling.
        for (const v of [-0.7, -depth + 0.9]) {
          G.b(0, height - 0.04, v, w - 0.5, 0.03, 0.04, coal)
          for (let i = 0; i < Math.round(w / 0.9); i++) {
            const u = ((i + 0.5) / Math.round(w / 0.9) - 0.5) * (w - 0.6)
            G.b(u, height - 0.11, v, 0.07, 0.1, 0.07, coal)
            G.b(u, height - 0.165, v, 0.055, 0.012, 0.055, glow)
          }
        }
        const [cx, cz] = G.at(0, -depth / 2)
        cast.push({ x: cx, z: cz, nx: Math.sin(angle), nz: Math.cos(angle), people: [] })
        fit[kind](G, w, depth)
      })
      if (glass) for (const [u, y, W, H] of glass) base.f(plane, u, y, 0.1, W, H, 1, world.glass)
    },
  }
}
