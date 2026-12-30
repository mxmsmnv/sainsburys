import * as T from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { finish } from './motors.js'

// Generated cabin materials and the geometry helpers used to upholster them.
const V = (...a) => new T.Vector3(...a)
const clamp = T.MathUtils.clamp
function sequence(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}
function surface(size, paint, color = false) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  paint(canvas.getContext('2d'), size)
  const map = new T.CanvasTexture(canvas)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 8
  if (color) map.colorSpace = T.SRGBColorSpace
  return map
}
// Draw across every edge so the tile repeats without a seam.
function wrapped(size, draw) {
  for (const x of [-size, 0, size]) for (const y of [-size, 0, size]) draw(x, y)
}
function leatherGrain(p, size) {
  const random = sequence(41)
  p.fillStyle = '#a4a4a4'
  p.fillRect(0, 0, size, size)
  p.lineCap = 'round'
  for (let i = 0; i < 1500; i++) {
    const x = random() * size,
      y = random() * size,
      a = random() * 6.28,
      l = 5 + random() * 12,
      k = random() * 6 - 3
    p.strokeStyle = random() < 0.62 ? 'rgba(48,48,48,.34)' : 'rgba(225,225,225,.28)'
    p.lineWidth = 1 + random() * 1.4
    wrapped(size, (u, v) => {
      p.beginPath()
      p.moveTo(x + u, y + v)
      p.quadraticCurveTo(
        x + u + l * 0.5 * Math.cos(a) - k * Math.sin(a),
        y + v + l * 0.5 * Math.sin(a) + k * Math.cos(a),
        x + u + l * Math.cos(a),
        y + v + l * Math.sin(a),
      )
      p.stroke()
    })
  }
}
function perforations(p, size, ground, hole) {
  p.fillStyle = ground
  p.fillRect(0, 0, size, size)
  p.fillStyle = hole
  const step = size / 16
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 16; i++) {
      p.beginPath()
      p.arc((i + (j % 2 ? 0.75 : 0.25)) * step, (j + 0.5) * step, step * 0.15, 0, 7)
      p.fill()
    }
}
function walnut(p, size) {
  const random = sequence(97)
  p.fillStyle = '#4b2f20'
  p.fillRect(0, 0, size, size)
  for (let i = 0; i < 230; i++) {
    const y = random() * size,
      wave = 3 + random() * 9,
      dark = random() < 0.6
    p.strokeStyle = dark ? 'rgba(24,12,7,.24)' : 'rgba(150,99,62,.17)'
    p.lineWidth = 0.6 + random() * 3
    for (const v of [-size, 0, size]) {
      p.beginPath()
      for (let x = 0; x <= size; x += 16)
        p.lineTo(x, y + v + wave * Math.sin((x / size) * 6.2832 + y * 0.013))
      p.stroke()
    }
  }
}
function pile(p, size) {
  const random = sequence(13),
    data = p.createImageData(size, size)
  for (let i = 0; i < data.data.length; i += 4) {
    const v = 95 + random() * 125
    data.data.set([v, v, v, 255], i)
  }
  p.putImageData(data, 0, 0)
}

let palette
export function fabrics() {
  if (palette) return palette
  const grain = surface(512, leatherGrain),
    holes = surface(512, (p, n) => perforations(p, n, '#c8c8c8', '#0b0b0b')),
    dots = surface(512, (p, n) => perforations(p, n, '#ffffff', '#3b2a22'), true),
    carpet = surface(256, pile)
  const soft = (color, options = {}) =>
    new T.MeshStandardMaterial({ color, roughness: 0.62, bumpMap: grain, bumpScale: 0.9, ...options })
  palette = {
    cognac: soft(0x6b3b26),
    insert: soft(0x6d3e29, { map: dots, bumpMap: holes, bumpScale: 1.1, roughness: 0.68 }),
    hide: soft(0x24262a, { roughness: 0.7 }),
    grip: soft(0x17181b, { roughness: 0.56 }),
    piping: soft(0x9c6a47, { roughness: 0.55 }),
    thread: new T.MeshStandardMaterial({ color: 0xb58a68, roughness: 0.8 }),
    carpet: new T.MeshStandardMaterial({
      color: 0x191a1d,
      roughness: 1,
      bumpMap: carpet,
      bumpScale: 2.2,
    }),
    mat: new T.MeshStandardMaterial({ color: 0x222327, roughness: 1, bumpMap: carpet, bumpScale: 2.6 }),
    liner: new T.MeshStandardMaterial({
      color: 0x8f8a82,
      roughness: 1,
      bumpMap: carpet,
      bumpScale: 0.5,
    }),
    visor: new T.MeshStandardMaterial({ color: 0x9b958c, roughness: 0.95 }),
    lamp: new T.MeshStandardMaterial({ color: 0xf3efe4, roughness: 0.5 }),
    door: soft(0x4a3026, { side: T.DoubleSide }),
    wood: Object.assign(finish(0xffffff, 0.02, 0.27, 0.35), { map: surface(512, walnut, true) }),
    gloss: finish(0x08090b, 0.1, 0.16, 0.4),
    satin: finish(0x979da3, 0.8, 0.32, 0.5),
    plastic: new T.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.78 }),
    rubber: new T.MeshStandardMaterial({ color: 0x0e0f10, roughness: 0.94 }),
    glow: new T.MeshBasicMaterial({ color: 0x4fb2f5 }),
    white: new T.MeshBasicMaterial({ color: 0xe9f2f7 }),
    red: new T.MeshStandardMaterial({ color: 0xa81420, roughness: 0.4 }),
  }
  return palette
}

// Box projection gives every panel the same grain size, whatever its shape.
export function project(geometry, tile = 0.13) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry
  const { position, normal } = flat.attributes,
    uv = new Float32Array(position.count * 2),
    n = V()
  for (let i = 0; i < position.count; i += 3) {
    n.set(0, 0, 0)
    for (let k = 0; k < 3; k++) n.add(V().fromBufferAttribute(normal, i + k))
    const x = Math.abs(n.x),
      y = Math.abs(n.y),
      z = Math.abs(n.z)
    const [a, b] = y >= x && y >= z ? ['X', 'Z'] : x >= z ? ['Z', 'Y'] : ['X', 'Y']
    for (let k = 0; k < 3; k++)
      uv.set([position['get' + a](i + k) / tile, position['get' + b](i + k) / tile], (i + k) * 2)
  }
  const out = new T.BufferGeometry()
  out.setAttribute('position', position)
  out.setAttribute('normal', normal)
  out.setAttribute('uv', new T.BufferAttribute(uv, 2))
  return out
}

// A finely divided rounded block. `shape` moves each point using its -1 to 1 block coordinates.
export function padding(w, h, d, r, segments, shape = () => {}) {
  const half = V(w / 2, h / 2, d / 2)
  const place = (n) => {
    const p = n.clone().multiply(half)
    const core = V(
      clamp(p.x, r - half.x, half.x - r),
      clamp(p.y, r - half.y, half.y - r),
      clamp(p.z, r - half.z, half.z - r),
    )
    const out = p.sub(core)
    if (out.lengthSq() > 1e-12) out.setLength(r)
    out.add(core)
    shape(out, n)
    return out
  }
  let geometry = new T.BoxGeometry(2, 2, 2, ...segments)
  geometry.deleteAttribute('uv')
  geometry.deleteAttribute('normal')
  geometry = mergeVertices(geometry, 1e-5)
  const position = geometry.attributes.position,
    n = V()
  // Pack more rows into the rounded borders.
  const ease = (t) => Math.sign(t) * (1 - (1 - Math.abs(t)) ** 1.55)
  for (let i = 0; i < position.count; i++) {
    n.fromBufferAttribute(position, i)
    n.set(ease(n.x), ease(n.y), ease(n.z))
    position.setXYZ(i, ...place(n))
  }
  geometry.computeVertexNormals()
  return { geometry, at: (x, y, z) => place(V(x, y, z)) }
}

// Sweep a side profile across the car. `bend(x)` returns extra [y, z] at each station.
export function sweep(profile, from, to, bend = () => [0, 0], stations = 48, detail = 5) {
  const curve = new T.CatmullRomCurve3(profile.map(([y, z]) => V(0, y, z))),
    rows = curve.getPoints((profile.length - 1) * detail),
    points = [],
    index = []
  for (let i = 0; i <= stations; i++) {
    const x = T.MathUtils.lerp(from, to, i / stations)
    for (const row of rows) {
      const [y, z] = bend(x, row)
      points.push(x, row.y + y, row.z + z)
    }
  }
  const n = rows.length
  for (let i = 0; i < stations; i++)
    for (let j = 0; j < n - 1; j++) {
      const a = i * n + j,
        b = a + n
      index.push(a, a + 1, b, b, a + 1, b + 1)
    }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

export function outline(w, d, r) {
  const s = new T.Shape(),
    x = w / 2,
    y = d / 2
  s.moveTo(-x + r, -y)
  s.lineTo(x - r, -y)
  s.quadraticCurveTo(x, -y, x, -y + r)
  s.lineTo(x, y - r)
  s.quadraticCurveTo(x, y, x - r, y)
  s.lineTo(-x + r, y)
  s.quadraticCurveTo(-x, y, -x, y - r)
  s.lineTo(-x, -y + r)
  s.quadraticCurveTo(-x, -y, -x + r, -y)
  return s
}
export const plate = (shape, depth, bevel = 0.002) =>
  new T.ExtrudeGeometry(shape, {
    depth: Math.max(0.0001, depth - 2 * bevel),
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 20,
  }).translate(0, 0, bevel)

// Collects panels and joins them by material when the cabin is complete.
export class Trimmer {
  parts = new Map()
  add(geometry, material, place = [0, 0, 0], turn = [0, 0, 0]) {
    const ready = geometry.clone()
    ready.applyMatrix4(
      new T.Matrix4().compose(
        V(...place),
        new T.Quaternion().setFromEuler(new T.Euler(...turn)),
        V(1, 1, 1),
      ),
    )
    if (!this.parts.has(material)) this.parts.set(material, [])
    this.parts.get(material).push(project(ready, material === fabrics().wood ? 0.42 : 0.13))
  }
  tube(points, radius, material, place, turn, closed = false) {
    const curve = new T.CatmullRomCurve3(points, closed)
    this.add(new T.TubeGeometry(curve, points.length * 4, radius, 7, closed), material, place, turn)
  }
  stitches(points, place, turn, pitch = 0.0125) {
    const curve = new T.CatmullRomCurve3(points),
      count = Math.floor(curve.getLength() / pitch),
      dashes = []
    for (let i = 0; i < count; i++) {
      const dash = new T.CapsuleGeometry(0.0009, pitch * 0.5, 2, 5)
      const t = (i + 0.5) / count
      dash.applyQuaternion(
        new T.Quaternion().setFromUnitVectors(V(0, 1, 0), curve.getTangentAt(t).normalize()),
      )
      dash.translate(...curve.getPointAt(t))
      dashes.push(dash)
    }
    this.add(mergeGeometries(dashes), fabrics().thread, place, turn)
  }
  finish(parent) {
    for (const [material, geometries] of this.parts) {
      const mesh = new T.Mesh(mergeGeometries(geometries), material)
      mesh.receiveShadow = true
      mesh.userData.fleet = true
      parent.add(mesh)
      for (const g of geometries) g.dispose()
    }
    this.parts.clear()
  }
}
