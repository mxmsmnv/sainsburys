import * as T from 'three'
import { mobile } from './mobile.js'

const pi = Math.PI

// Cloth is an outline given depth, a little fuller in the middle than at the hems.
export function cloth(points, thick, waist = 0) {
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
  const g = new T.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: mobile ? 1 : 2, steps: 1 })
  g.translate(0, 0, -thick / 2)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i)
    p.setZ(i, p.getZ(i) * (1 + waist * Math.exp(-((x / 0.2) ** 2))) + 0.006 * Math.sin(x * 38 + y * 9))
  }
  g.computeVertexNormals()
  return g
}
const mirror = (half) => [...half, ...half.map(([x, y]) => [-x, y]).reverse()]
const cuts = {
  tee: [[0.07, 0], [0.19, -0.035], [0.33, -0.2], [0.25, -0.26], [0.205, -0.19], [0.215, -0.66]],
  jumper: [[0.075, 0], [0.2, -0.04], [0.3, -0.36], [0.31, -0.6], [0.245, -0.61], [0.205, -0.27], [0.22, -0.64]],
  coat: [[0.09, 0.02], [0.22, -0.04], [0.31, -0.4], [0.32, -0.66], [0.25, -0.67], [0.225, -0.3], [0.26, -0.98]],
  dress: [[0.08, 0], [0.165, -0.03], [0.19, -0.17], [0.14, -0.38], [0.29, -1.02]],
}
const trousers = [[-0.17, 0], [0.17, 0], [0.2, -0.32], [0.17, -0.98], [0.05, -0.98], [0.012, -0.36], [-0.012, -0.36], [-0.05, -0.98], [-0.17, -0.98], [-0.2, -0.32]]
export const palettes = {
  tee: [0xf2efe6, 0x2e3d55, 0xc8654a, 0x7d9b86, 0xe2b94f],
  jumper: [0xb9a88d, 0x5a3340, 0x3f5b4a, 0xe5dccb, 0x35425c],
  coat: [0x8b6b46, 0x2b2f36, 0x4c5a46],
  dress: [0x6f2f45, 0x2f5a68, 0xd98f7a, 0x39413a],
  jeans: [0x31455f, 0x1f2a3a, 0x6f88a3],
}

let shapes
function patterns() {
  if (shapes) return shapes
  const thin = mobile ? 0.012 : 0.02
  const hung = Object.fromEntries(Object.entries(cuts).map(([k, half]) => [k, cloth(mirror(half), k === 'coat' ? 0.045 : thin)]))
  hung.jeans = cloth(trousers, 0.03)
  // Clothes on a figure are turned to follow the body: shoulders, waist and hem.
  const turned = (points) => new T.LatheGeometry(points.map(([x, y]) => new T.Vector2(x, y)).reverse(), mobile ? 14 : 24)
  const worn = {
    jumper: turned([[0.06, 0.03], [0.075, 0], [0.15, -0.035], [0.2, -0.1], [0.2, -0.24], [0.185, -0.42], [0.195, -0.6], [0.18, -0.62]]),
    coat: turned([[0.07, 0.06], [0.09, 0.02], [0.16, -0.03], [0.215, -0.1], [0.215, -0.24], [0.195, -0.42], [0.225, -0.7], [0.25, -0.95], [0.235, -0.96]]),
    dress: turned([[0.075, -0.05], [0.12, -0.07], [0.165, -0.12], [0.17, -0.22], [0.13, -0.4], [0.18, -0.62], [0.255, -1], [0.24, -1.01]]),
  }
  return (shapes = {
    hung,
    worn,
    hook: new T.TorusGeometry(0.022, 0.003, 5, 12, pi * 1.4),
    bar: new T.CylinderGeometry(0.5, 0.5, 1, 8).rotateZ(pi / 2),
    leg: new T.CylinderGeometry(0.095, 0.065, 1, 14),
    sleeve: new T.CylinderGeometry(0.075, 0.048, 1, 12).translate(0, -0.5, 0),
    shoulder: new T.SphereGeometry(0.5, 14, 10),
    head: new T.SphereGeometry(0.5, 20, 16),
  })
}

export function garments({ box, orb, cyl, form }) {
  const { hung, worn, hook, bar, leg, sleeve, shoulder, head } = patterns()
  const steel = 0xb8bcbd,
    skin = 0xe8e2d8
  function hang(kind, x, y, z, rot, tone) {
    form(hung[kind], x, y - 0.05, z, 1, 1, 1, tone, rot)
    form(hook, x, y - 0.012, z, 1, 1, 1, steel, rot)
    box(x, y - 0.045, z, 0.36, 0.014, 0.012, 0xcaa77c, rot)
  }
  // A run of hangers along the rail's own direction.
  function rail(x, y, z, length, rot, kinds, seed) {
    const c = Math.cos(rot),
      s = Math.sin(rot)
    form(bar, x, y, z, length, 0.028, 0.028, steel, rot)
    const n = Math.floor(length / (mobile ? 0.13 : 0.075))
    for (let i = 0; i < n; i++) {
      const group = Math.floor((i / n) * kinds.length),
        kind = kinds[group],
        tones = palettes[kind]
      const u = ((i + 0.5) / n - 0.5) * (length - 0.08)
      if ((i * 7 + seed) % 17 === 0) continue
      hang(kind, x + c * u, y, z - s * u, rot + pi / 2 + 0.12 * Math.sin(i * 5 + seed), tones[(group + seed + Math.floor(i / 6)) % tones.length])
    }
  }
  // A dressed form. The floor it stands on is at `base`.
  function figure(top, x, base, z, turn, tone, low) {
    const co = Math.cos(turn),
      si = Math.sin(turn)
    cyl(x, base + 0.005, z, 0.34, 0.02, steel)
    for (const e of [-1, 1]) {
      const lx = x + e * 0.09 * co,
        lz = z - e * 0.09 * si
      if (low) form(leg, lx, base + 0.48, lz, 1, 0.84, 1, low, turn)
      else cyl(lx, base + 0.26, lz, 0.085, 0.5, skin)
      box(lx + 0.04 * si, base + 0.045, lz + 0.04 * co, 0.085, 0.07, 0.23, 0x2b2320, turn)
      const ax = x + e * 0.185 * co,
        az = z - e * 0.185 * si,
        bare = top === 'dress'
      form(shoulder, ax, base + 1.365, az, bare ? 0.09 : 0.15, bare ? 0.1 : 0.14, bare ? 0.09 : 0.13, bare ? skin : tone, turn)
      form(sleeve, ax, base + 1.37, az, bare ? 0.55 : 1, 0.6, bare ? 0.55 : 1, bare ? skin : tone, turn, e * 0.17)
      orb(ax + e * 0.105 * co, base + 0.74, az - e * 0.105 * si, 0.065, 0.13, 0.055, skin)
    }
    form(worn[top], x, base + 1.44, z, 1, 1, 0.66, tone, turn)
    if (top === 'coat') for (let k = 0; k < 4; k++) orb(x + 0.03 * co + 0.145 * si, base + 1.22 - k * 0.13, z - 0.03 * si + 0.145 * co, 0.022, 0.022, 0.022, 0x3a2516)
    cyl(x, base + 1.48, z, 0.095, 0.14, skin)
    form(head, x, base + 1.65, z, 0.165, 0.235, 0.2, skin, turn)
  }
  return { hang, rail, figure }
}
