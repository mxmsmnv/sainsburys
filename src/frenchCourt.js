import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { archway, frontages } from './landmarks.js'
import { court } from './courtBounds.js'

// Cour des Lilas: a walled French courtyard reached through an archway beside the cinema.
const pi = Math.PI
const cream = 0xf4eee0, dressed = 0xe8dfca, warm = 0xe1c49d, zinc = 0x39434e, iron = 0x26302f
const shutter = 0x7d98a3, terracotta = 0xb4613f, sage = 0x7f9b84

function setts() {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const p = c.getContext('2d')
  p.fillStyle = '#8d8474'
  p.fillRect(0, 0, 1024, 1024)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  // Overlapping fans of small granite blocks.
  const R = 256
  for (let row = 9; row >= -2; row--)
    for (let i = -1; i < 5; i++) {
      seed = 101 + ((row + 8) % 8) * 37 + ((i + 4) % 4) * 911 // The pattern repeats without a seam
      const cx = i * R + (row & 1 ? R / 2 : 0), cy = row * R * 0.5 + R / 2
      p.save()
      p.beginPath()
      p.arc(cx, cy, R / 2 + 1, 0, 2 * pi)
      p.clip()
      p.fillStyle = '#8d8474'
      p.fillRect(cx - R, cy - R, 2 * R, 2 * R)
      for (let r = R / 2 - 8; r > 5; r -= 17) {
        const n = Math.max(5, Math.round((2 * pi * r) / 20))
        for (let k = 0; k < n; k++) {
          const a = (k / n) * 2 * pi + r
          const l = 58 + rnd() * 16
          p.fillStyle = `hsl(${34 + rnd() * 10} ${10 + rnd() * 9}% ${l}%)`
          p.save()
          p.translate(cx + r * Math.cos(a), cy + r * Math.sin(a))
          p.rotate(a)
          p.beginPath()
          p.roundRect(-7, -8.4, 14, 16.8, 4)
          p.fill()
          p.fillStyle = '#ffffff22'
          p.fillRect(-5, -6, 9, 4)
          p.restore()
        }
      }
      p.restore()
    }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 8
  return new T.MeshLambertMaterial({ map })
}

const tube = (points, r, n = 24) => new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))), n, r, 7)
// Bistro chair: bent steel frame with a slatted seat and back.
function chair() {
  const parts = []
  for (const s of [-1, 1]) {
    parts.push(tube([[s * 0.19, 0, -0.2], [s * 0.185, 0.24, -0.02], [s * 0.18, 0.45, 0.17], [s * 0.18, 0.66, 0.2], [s * 0.175, 0.86, 0.235]], 0.0105))
    parts.push(tube([[s * 0.19, 0, 0.21], [s * 0.185, 0.23, 0.03], [s * 0.185, 0.45, -0.19]], 0.0105, 14))
  }
  for (let i = 0; i < 7; i++) parts.push(new T.BoxGeometry(0.38, 0.012, 0.038).translate(0, 0.462, -0.175 + i * 0.056))
  for (const y of [0.68, 0.76, 0.84]) parts.push(new T.BoxGeometry(0.36, 0.045, 0.011).rotateX(0.12).translate(0, y, 0.215 + (y - 0.68) * 0.16))
  return mergeGeometries(parts.map((g) => g.toNonIndexed()))
}
function table() {
  const parts = [new T.CylinderGeometry(0.33, 0.33, 0.018, 40).translate(0, 0.735, 0), new T.TorusGeometry(0.33, 0.012, 8, 40).rotateX(pi / 2).translate(0, 0.735, 0), new T.CylinderGeometry(0.018, 0.018, 0.68, 12).translate(0, 0.39, 0)]
  for (let i = 0; i < 3; i++) parts.push(tube([[0, 0.3, 0], [0.09, 0.2, 0], [0.2, 0.09, 0], [0.27, 0.01, 0]], 0.012, 12).rotateY((i * 2 * pi) / 3))
  return mergeGeometries(parts.map((g) => g.toNonIndexed()))
}
// A length of balcony rail with a scroll in each panel.
function railing(w) {
  const parts = [new T.BoxGeometry(w, 0.035, 0.045).translate(0, 0.92, 0), new T.BoxGeometry(w, 0.02, 0.03).translate(0, 0.08, 0), new T.BoxGeometry(w, 0.016, 0.025).translate(0, 0.74, 0)]
  const n = Math.round(w / 0.13)
  for (let i = 0; i <= n; i++) parts.push(new T.BoxGeometry(0.015, 0.9, 0.015).translate((i / n - 0.5) * w, 0.47, 0))
  for (let i = 0; i < n; i++) parts.push(new T.TorusGeometry(0.052, 0.006, 5, 14).translate(((i + 0.5) / n - 0.5) * w, 0.83, 0))
  return mergeGeometries(parts.map((g) => g.toNonIndexed()))
}
function louvre() {
  const parts = []
  for (const s of [-1, 1]) {
    parts.push(new T.BoxGeometry(0.06, 1, 0.04).translate(s * 0.22, 0, 0))
    parts.push(new T.BoxGeometry(0.5, 0.03, 0.04).translate(0, s * 0.485, 0))
  }
  parts.push(new T.BoxGeometry(0.5, 0.03, 0.04))
  for (let i = 0; i < 22; i++) parts.push(new T.BoxGeometry(0.4, 0.034, 0.012).rotateX(0.6).translate(0, -0.45 + i * 0.043, 0))
  return mergeGeometries(parts.map((g) => g.toNonIndexed()))
}
// A shallow folded leaf; hundreds of them make up the ivy and wisteria.
function leaf() {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -0.5, 0.35, 0.12, 0, 1, 0.05, 0.5, 0.35, 0.12, 0, 0.42, 0], 3))
  g.setIndex([0, 4, 1, 1, 4, 2, 0, 3, 4, 4, 3, 2])
  g.computeVertexNormals()
  return g
}

export function frenchCourt(kit) {
  const { scene, box, cyl, orb, sign, form, plane, light, solid, contact, texture, panes, windows, plant, shrub, water } = kit
  const make = frontages(kit)
  const lamp = light(0xffe0a6)
  const X = court.x, Z = court.z, W = court.w, D = court.d
  let seed = 41
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

  const floor = setts()
  const ground = (x, z, w, d) => {
    const g = new T.PlaneGeometry(w, d).rotateX(-pi / 2)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / 4, (uv.getY(i) * d) / 4)
    const m = new T.Mesh(g, floor)
    m.position.set(x, 0.112, z)
    m.receiveShadow = true
    scene.add(m)
  }
  ground(X, Z, W, D)
  ground(96.8, court.gate, 6.2, 2.8)
  box(X, -0.02, Z, W + 8, 0.24, D + 8, 0xcac4b9)

  const rail = railing(1.5), blind = louvre(), door = archway(1.5, 2.75, 0.14, 0.17), shopArch = archway(1.9, 2.75, 0.14, 0.15)

  // A façade `n` bays wide. `ground` names what stands in each bay at street level.
  function facade(F, n, bays, wall, gate = null) {
    const w = n * 2.86, step = w / n
    if (gate == null) {
      F.b(0, 4.9, -0.6, w, 9.8, 1.2, wall)
      F.b(0, 0.36, 0.03, w, 0.72, 0.12, dressed)
    } else {
      F.b(0, 6.75, -0.6, w, 6.1, 1.2, wall)
      F.f(vault.frame, gate, 0.1, -1.05, 1, 1, 0.2, dressed)
      for (const [a, b] of [[-w / 2, gate - 1.72], [gate + 1.72, w / 2]]) {
        F.b((a + b) / 2, 1.85, -0.6, b - a, 3.7, 1.2, wall)
        F.b((a + b) / 2, 0.36, 0.03, b - a, 0.72, 0.12, dressed)
      }
    }
    for (const [y, t] of [[3.55, 0.17], [6.75, 0.13]]) F.b(0, y, 0.07, w, t, 0.2, cream)
    for (const [y, d] of [[9.42, 0.2], [9.58, 0.36], [9.73, 0.52]]) F.b(0, y, d / 2, w, 0.16, d, cream)
    // Zinc mansard with round-headed dormers.
    F.tilt(0, 10.75, -0.62, w, 2.25, 0.22, zinc, -0.32)
    F.b(0, 11.86, -1.4, w, 0.1, 1.1, zinc)
    for (let i = 0; i < n * 5; i++) F.tilt(-w / 2 + (i + 0.5) * (step / 5), 10.75, -0.49, 0.03, 2.25, 0.05, 0x4a555c, -0.32)
    for (const s of [-1, 1]) for (let i = 0; i < 20; i++) F.b(s * (w / 2 - 0.16), 0.5 + i * 0.47, 0.05, i % 2 ? 0.32 : 0.46, 0.43, 0.13, dressed)
    for (let i = 0; i < n; i++) {
      const u = -w / 2 + (i + 0.5) * step
      for (const [y, h] of [[5.05, 2.4], [8.05, 1.85]]) {
        F.b(u, y, 0.03, 1.36, h + 0.2, 0.12, cream)
        F.f(plane, u, y, 0.1, 1.08, h, 1, panes)
        F.b(u, y, 0.11, 0.06, h, 0.05, cream)
        for (const q of [-0.22, 0.12, 0.36]) F.b(u, y + h * q, 0.11, 1.08, 0.035, 0.04, cream)
        F.b(u, y + h / 2 + 0.17, 0.12, 1.5, 0.14, 0.24, cream)
        for (const s of [-1, 1]) F.f(blind, u + s * 0.97, y, 0.1, 1.06, h, 1, shutter)
        if (y < 6) {
          F.b(u, y - h / 2 - 0.1, 0.3, 1.75, 0.13, 0.62, cream)
          F.f(rail, u, y - h / 2 - 0.05, 0.55, 1.12, 1, 1, iron)
          for (const s of [-1, 1]) F.f(rail, u + s * 0.83, y - h / 2 - 0.05, 0.32, 0.3, 1, 1, iron, pi / 2)
        } else {
          F.b(u, y - h / 2 - 0.13, 0.14, 1.3, 0.1, 0.32, cream)
          if (i % 2 === 0) {
            F.b(u, y - h / 2 + 0.06, 0.24, 1.1, 0.22, 0.24, terracotta)
            for (let k = 0; k < 9; k++) {
              F.o(u - 0.46 + k * 0.115, y - h / 2 + 0.26 + rnd() * 0.05, 0.25, 0.2, 0.2, 0.22, k % 2 ? 0x4d6d3a : 0x5c7d45)
              F.o(u - 0.47 + k * 0.117, y - h / 2 + 0.34 + rnd() * 0.05, 0.31, 0.09, 0.08, 0.09, [0xc6384a, 0xe26a7c, 0xc6384a][k % 3])
            }
          }
        }
      }
      if (i % 2 === (n > 6 ? 1 : 0)) {
        F.b(u, 10.85, -0.35, 1.2, 1.7, 0.9, cream)
        F.f(plane, u, 10.85, 0.11, 0.82, 1.3, 1, panes)
        F.b(u, 10.85, 0.12, 0.05, 1.3, 0.04, cream)
        F.f(dome, u, 11.68, -0.35, 0.68, 0.36, 0.98, zinc)
      }
      const kind = bays[i]
      if (kind === 'cafe' || kind === 'shop') {
        F.f(shopArch.frame, u, 0.42, 0.03, 1, 1, 1, kind === 'cafe' ? 0x31574b : 0x5b3246)
        F.f(plane, u, 1.55, 0.14, 1.9, 2.2, 1, windows.displayGlass)
        for (const s of [-1, 1]) F.b(u + s * 0.33, 1.72, 0.12, 0.045, 2.5, 0.05, kind === 'cafe' ? 0x31574b : 0x5b3246)
        F.b(u, 2.2, 0.12, 1.9, 0.05, 0.05, kind === 'cafe' ? 0x31574b : 0x5b3246)
      } else if (kind === 'door') {
        F.f(door.pane, u, 0.11, 0.05, 1, 1, 1, 0x2f5a63)
        F.f(door.frame, u, 0.11, 0.03, 1, 1, 1, cream)
        for (const s of [-1, 1]) for (const [y, h] of [[0.62, 0.7], [1.55, 0.9]]) {
          F.b(u + s * 0.36, y, 0.08, 0.52, h, 0.04, 0x3c6b75)
          F.b(u + s * 0.36, y, 0.1, 0.4, h - 0.12, 0.02, 0x2f5a63)
        }
        F.b(u, 1.4, 0.09, 0.025, 2.5, 0.03, 0x1f3d44)
        F.o(u + 0.09, 1.2, 0.15, 0.06, 0.06, 0.06, 0xc79a4b)
        F.b(u, 0.14, 0.32, 1.9, 0.09, 0.6, dressed)
        for (const s of [-1, 1]) {
          F.b(u + s * 1.12, 2.35, 0.16, 0.05, 0.05, 0.28, iron)
          F.b(u + s * 1.12, 2.2, 0.3, 0.17, 0.27, 0.17, lamp)
          F.b(u + s * 1.12, 2.37, 0.3, 0.22, 0.05, 0.22, iron)
          F.b(u + s * 1.12, 2.05, 0.3, 0.2, 0.04, 0.2, iron)
        }
      } else if (kind === 'window') {
        F.b(u, 1.95, 0.03, 1.4, 2.1, 0.12, cream)
        F.f(plane, u, 1.95, 0.1, 1.1, 1.85, 1, panes)
        F.b(u, 1.95, 0.11, 0.06, 1.85, 0.05, cream)
        for (const q of [-0.3, 0.3]) F.b(u, 1.95 + q, 0.11, 1.1, 0.035, 0.04, cream)
        for (const s of [-1, 1]) F.f(blind, u + s * 0.97, 1.95, 0.1, 1.06, 1.9, 1, shutter)
        F.b(u, 0.9, 0.12, 1.4, 0.1, 0.3, cream)
      }
    }
  }
  const vault = archway(2.5, 3.5, 5.8, 0.5)
  const dome = new T.CylinderGeometry(1, 1, 1, 24, 1, false, -pi / 2, pi).rotateX(-pi / 2)

  const east = make(X + W / 2, Z, -pi / 2), north = make(X, Z - D / 2, 0), south = make(X, Z + D / 2, pi), west = make(X - W / 2, Z, pi / 2)
  facade(east, 7, ['window', 'shop', 'shop', 'door', 'cafe', 'cafe', 'cafe'], warm)
  facade(north, 7, ['window', 'window', 'door', 'window', 'window', 'door', 'window'], cream)
  facade(south, 7, ['window', 'door', 'window', 'window', 'shop', 'shop', 'window'], dressed)
  // The gatehouse side. Its archway lines up with the passage from the street.
  const g = court.z - court.gate // local position of the gate on the west wall
  facade(west, 7, ['window', 'window', 'window', '', 'window', 'window', 'window'].map((k, i) => (Math.abs(-W / 2 + (i + 0.5) * 2.857 - g) < 2.9 ? '' : k)), cream, g)
  // Furnished rooms behind the arched shopfronts, one for each business.
  const behind = (F, kind, bays) => {
    const mid = (bays[0] + bays.at(-1)) / 2,
      step = 2.86,
      [x, z] = F.at((mid - 3) * step, 0)
    windows.room(kind, {
      X: x, Z: z, angle: F === east ? -pi / 2 : pi, w: bays.length * step - 0.2, depth: 3, height: 2.98,
      openings: bays.map((i) => [(i - mid) * step, 1.9, 0.44, 2.2, true]),
    })
  }
  behind(east, 'books', [1, 2])
  behind(east, 'cafe', [4, 5, 6])
  behind(south, 'cheese', [4, 5])
  east.label('CAFÉ  DES  LILAS', 5.72, 3.2, 0.2, 5.4, 0.42, '#274a40', '#f6e3b0', 'bold', 0.72)
  east.label('LIBRAIRIE', -4.3, 3.2, 0.2, 4.2, 0.42, '#4d2a3b', '#f6e3b0', 'bold', 0.72)
  south.label('FROMAGERIE', 5.7, 3.2, 0.2, 4.2, 0.42, '#4d2a3b', '#f6e3b0', 'bold', 0.72)
  for (let i = -9; i <= 9; i++) {
    const m = i % 2 ? 0xf2e6cb : 0x31574b
    east.tilt(5.72 + i * 0.42, 2.86, 0.85, 0.42, 0.03, 1.55, m, 0.3)
    east.b(5.72 + i * 0.42, 2.53, 1.6, 0.42, 0.2, 0.02, m)
  }

  // Street front of the gatehouse, in the gap beside the cinema.
  const front = make(court.street, court.gate, -pi / 2)
  const passage = 5.8
  front.f(vault.frame, 0, 0.1, -passage + 0.02, 1, 1, 1, dressed)
  for (const s of [-1, 1]) front.b(s * 2.62, 2.2, -passage / 2, 1.76, 4.4, passage, warm)
  front.b(0, 6.6, -2, 7, 5.0, 4, warm)
  front.b(0, 4.05, -passage / 2, 7, 0.6, passage, warm)
  front.b(0, 4.45, 0.1, 7, 0.16, 0.34, cream)
  for (const y of [9.1, 9.25]) front.b(0, y, 0.15, 7.1, 0.16, y > 9.2 ? 0.55 : 0.35, cream)
  front.tilt(0, 10.1, -0.55, 7, 1.7, 0.2, zinc, -0.34)
  for (const u of [-2.1, 0, 2.1]) {
    front.b(u, 6.5, 0.04, 1.3, 2.5, 0.12, cream)
    front.f(plane, u, 6.5, 0.11, 1.04, 2.3, 1, panes)
    for (const s of [-1, 1]) front.f(blind, u + s * 0.8, 6.5, 0.1, 0.62, 2.3, 1, shutter)
    front.f(rail, u, 5.25, 0.22, 0.85, 0.8, 1, iron)
  }
  for (let i = -5; i <= 5; i++) {
    const a = (i * pi) / 12
    front.b(1.47 * Math.sin(a), 2.35 + 1.47 * Math.cos(a), 0.08, 0.35, 0.42, 0.26, i % 2 ? dressed : cream, -a)
  }
  front.b(0, 4.75, 0.16, 3.9, 0.42, 0.1, 0x274a40)
  front.label('COUR  DES  LILAS', 0, 4.75, 0.22, 3.7, 0.36, null, '#f6e3b0', 'bold', 0.72)
  for (const s of [-1, 1]) {
    // Iron gates folded back against the passage walls.
    front.f(rail, s * 1.19, 0.12, -0.85, 0.78, 2.4, 1, iron, pi / 2)
    front.b(s * 1.75, 2.5, 0.28, 0.05, 0.05, 0.5, iron)
    front.b(s * 1.75, 2.28, 0.5, 0.2, 0.32, 0.2, lamp)
    front.b(s * 1.75, 2.47, 0.5, 0.26, 0.06, 0.26, iron)
    solid(court.street - 0.42, court.gate + s * 1.75, 0.6, 0.6, 1.4)
  }
  front.b(0, 3.3, -2.9, 0.03, 0.5, 0.03, iron)
  front.b(0, 2.98, -2.9, 0.24, 0.34, 0.24, lamp)

  // Centre: a scaled-down fountain in a ring of lavender.
  water(scene, [X, Z, 0.19], 0.435)
  const basin = new T.LatheGeometry([[2.58, 0], [2.58, 0.36], [2.55, 0.4], [2.62, 0.45], [2.94, 0.45], [3, 0.41], [2.93, 0.36], [2.9, 0.1], [3.02, 0.07], [3.02, 0]].map(([a, b]) => new T.Vector2(a, b)), 72)
  form(basin, X, 0.11, Z, 1, 1, 1, dressed)
  for (let i = -6; i <= 6; i++) solid(X, Z + i * 0.46, 2 * Math.sqrt(3.02 ** 2 - (i * 0.46) ** 2), 0.46, 0.5)

  const bloom = new T.ConeGeometry(0.5, 1, 6)
  function lavender(x, z, r = 0.27, pot = true) {
    const y = pot ? 0.52 : 0.16
    if (pot) {
      form(planter, x, 0.112, z, r * 1.15, 0.42, r * 1.15, terracotta)
      contact(x, 0.115, z, r * 4, r * 4)
    }
    orb(x, y + 0.05, z, r * 1.8, 0.3, r * 1.8, 0x7d8f6b)
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, k = r * 0.95 * Math.sqrt((i + 0.5) / 26), h = 0.24 + 0.1 * rnd()
      const u = x + k * Math.cos(a), v = z + k * Math.sin(a)
      form(bloom, u + Math.cos(a) * k * 0.3, y + 0.2 + h * 0.5 - k * 0.25, v + Math.sin(a) * k * 0.3, 0.042, h, 0.042, [0x7f69b5, 0x9280c6, 0x6d58a3][i % 3], 0, -Math.cos(a) * k, Math.sin(a) * k)
    }
  }
  const planter = new T.LatheGeometry([[0, 0], [0.72, 0], [0.98, 0.84], [1.1, 0.86], [1.1, 1], [0.92, 1], [0.88, 0.9], [0, 0.88]].map(([a, b]) => new T.Vector2(a, b)), 28)
  for (const s of [-1, 1]) lavender(court.street - 0.42, court.gate + s * 1.8, 0.3)
  for (const [x, z] of [[X - 9.2, court.gate + 2.4], [X - 9.2, court.gate - 2.4], [X - 3, Z - 9.1], [X + 3.4, Z - 9.1], [X + 8.9, Z - 3.4], [X - 5.9, Z + 9.1], [X - 1.2, Z + 9.1]]) {
    lavender(x, z)
    solid(x, z, 0.5, 0.5, 0.9)
  }
  // Four quarter beds clipped in box and filled with lavender.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    if (sx > 0 && sz > 0) continue // Café terrace
    const x = X + sx * 5.6, z = Z + sz * 5.4
    if (sx < 0 && sz < 0) continue // Way in from the gate
    box(x, 0.2, z, 3, 0.2, 3, dressed)
    box(x, 0.29, z, 2.74, 0.06, 2.74, 0x6b4f3a)
    solid(x, z, 3, 3, 0.6)
    plant(scene, x, z, 'lime', 0.62, 0.28)
    contact(x, 0.115, z, 5, 5)
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
      shrub(scene, 'box', x - 1.2 + i * 0.48, 0.24, z + s * 1.2, 0.5, 0.62)
      if (i && i < 5) shrub(scene, 'box', x + s * 1.2, 0.24, z - 1.2 + i * 0.48, 0.5, 0.62)
    }
    for (const u of [-0.62, 0.62]) for (const v of [-0.62, 0.62]) lavender(x + u, z + v, 0.3, false)
  }

  // Café terrace.
  const seat = chair(), top = table()
  const spots = [[6.9, 3.2], [7.3, 5.6], [7, 8.1], [4.5, 4.4], [4.4, 7]]
  spots.forEach(([dx, dz], i) => {
    const x = X + dx, z = Z + dz
    form(top, x, 0.112, z, 1, 1, 1, i % 2 ? cream : sage)
    contact(x, 0.116, z, 1.7, 1.7)
    solid(x, z, 0.6, 0.6, 0.8)
    const turn = 0.5 + i * 1.1
    for (const s of [0, 1]) {
      const a = turn + s * pi
      form(seat, x + 0.56 * Math.sin(a), 0.112, z + 0.56 * Math.cos(a), 1, 1, 1, i % 2 ? cream : sage, a)
      solid(x + 0.56 * Math.sin(a), z + 0.56 * Math.cos(a), 0.4, 0.4, 0.8)
      const p = 0.17
      cyl(x + p * Math.sin(a), 0.863, z + p * Math.cos(a), 0.14, 0.012, 0xffffff)
      cyl(x + p * Math.sin(a), 0.896, z + p * Math.cos(a), 0.075, 0.055, 0xffffff)
      cyl(x + p * Math.sin(a), 0.92, z + p * Math.cos(a), 0.064, 0.008, 0x4a2c1d)
    }
    cyl(x, 0.9, z, 0.055, 0.1, 0xd7e3e2)
    for (let k = 0; k < 5; k++) orb(x + 0.03 * Math.cos(k * 1.3), 0.99 + 0.015 * (k % 2), z + 0.03 * Math.sin(k * 1.3), 0.045, 0.045, 0.045, [0x9280c6, 0xf1dce6, 0xb7a4dd][k % 3])
  })

  // Ivy and wisteria climb in irregular tongues.
  const blade = leaf()
  const place = new T.Object3D(), tint = new T.Color()
  function climber(F, turn, u0, u1, reach, count, colours, size = 0.17, from = 0.2) {
    const mesh = new T.InstancedMesh(blade, new T.MeshLambertMaterial({ side: T.DoubleSide }), count)
    for (let i = 0; i < count; i++) {
      let u, y, top
      do {
        u = u0 + rnd() * (u1 - u0)
        const k = (u - u0) / (u1 - u0)
        top = from + reach * Math.sin(pi * Math.min(1, 0.12 + k * 0.9)) ** 0.6 * (0.72 + 0.28 * Math.sin(u * 5.1) * Math.sin(u * 2.3 + 1))
        y = from + rnd() * reach
        // Trim the growth back from every window.
        const bay = Math.abs(((u + W / 2) / 2.857) % 1 - 0.5) * 2.857
        if (bay < 0.66 && [[0.9, 3], [3.85, 6.3], [7.1, 9]].some(([a, b]) => y > a && y < b)) top = -1
      } while (y > top)
      const [x, z] = F.at(u, 0.17 + rnd() * 0.12)
      place.position.set(x, y, z)
      place.rotation.set(0, turn + (rnd() - 0.5) * 1.3, 0)
      place.rotateX(-0.35 - rnd() * 0.9)
      place.rotateZ(pi + (rnd() - 0.5) * 1.5)
      place.scale.setScalar(size * (0.7 + rnd() * 0.7))
      place.updateMatrix()
      mesh.setMatrixAt(i, place.matrix)
      mesh.setColorAt(i, tint.setHex(colours[Math.floor(rnd() * colours.length)]).multiplyScalar(0.8 + rnd() * 0.4))
    }
    mesh.receiveShadow = true
    mesh.computeBoundingSphere()
    scene.add(mesh)
  }
  const green = [0x3f6133, 0x4d7240, 0x35542d, 0x5f8349]
  climber(north, 0, -10, -5.8, 8.6, 3000, green)
  climber(north, 0, 2.6, 5.6, 6.2, 1700, green)
  climber(west, pi / 2, -9.8, -4.4, 7.4, 2800, green)
  climber(south, pi, 7.6, 10, 9, 1700, green)
  climber(west, pi / 2, 1.2, 7.8, 1.5, 900, [0x5f8349, 0x72965a, 0x4d7240], 0.13, 3.3)
  climber(west, pi / 2, 1.4, 7.6, 1.15, 1100, [0xa893d8, 0xc0aee6, 0x8f78c6], 0.09, 3.05)

  // Festoon lights from wall to wall.
  for (const [a, b] of [[[X - 9.9, Z - 8], [X + 9.9, Z + 5]], [[X - 9.9, Z + 7], [X + 9.9, Z - 5]]])
    for (let i = 0; i <= 34; i++) {
      const k = i / 34, y = 6.7 - 1.5 * 4 * k * (1 - k)
      const x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k
      orb(x, y, z, 0.09, 0.11, 0.09, lamp)
      box(x, y + 0.08, z, 0.6, 0.012, 0.012, iron, -Math.atan2(b[1] - a[1], b[0] - a[0]))
    }
  for (const [x, z] of [[X - 8.9, Z + 1.2], [X + 1, Z - 8.7]]) {
    kit.furniture.bench(x, 0.115, z, x < X - 5 ? 1 : 1, 1.7)
    solid(x, z, 1.8, 0.7, 0.9)
  }
  for (const [x, z, s] of [[X - 4.2, Z - 5.6, 1], [X + 8.8, Z + 1.3, -1]]) {
    kit.furniture.lamp(x, z, s)
    solid(x, z, 0.25, 0.25, 5)
  }
}
