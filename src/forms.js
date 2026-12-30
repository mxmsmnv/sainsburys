import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Shared shapes and finishes for the shop equipment that is seen up close.
const V = (...a) => new T.Vector3(...a),
  pi = Math.PI

// A small painted room gives metal and glossy plastic something to reflect.
let room
function reflections() {
  if (room) return room
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 256
  const p = c.getContext('2d'),
    base = p.createLinearGradient(0, 0, 0, 256)
  for (const [at, tone] of [
    [0, '#dfe4e6'],
    [0.36, '#a9adb0'],
    [0.5, '#6d6c6b'],
    [0.54, '#8f8a84'],
    [1, '#b9b2a8'],
  ])
    base.addColorStop(at, tone)
  p.fillStyle = base
  p.fillRect(0, 0, 512, 256)
  p.fillStyle = '#ffffff'
  for (let i = 0; i < 8; i++) p.fillRect(i * 64 + 14, 18 + (i % 2) * 22, 34, 15)
  p.fillStyle = '#3f4043'
  for (let i = 0; i < 16; i++) p.fillRect(i * 32 + 4, 100 + (i % 3) * 5, 21, 34)
  room = new T.CanvasTexture(c)
  room.mapping = T.EquirectangularReflectionMapping
  room.colorSpace = T.SRGBColorSpace
  return room
}
export const finish = (color, roughness = 0.6, metalness = 0, shine = 0.5) =>
  new T.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    envMap: reflections(),
    envMapIntensity: shine,
  })
let set
export function finishes() {
  return (set ||= {
    chrome: finish(0xd3d8db, 0.24, 0.86, 1.05),
    steel: finish(0xb4b9bc, 0.36, 0.72, 0.9),
    orange: finish(0xf06a0a, 0.38, 0, 0.4),
    deep: finish(0xc94f04, 0.5, 0, 0.3),
    charcoal: finish(0x26292c, 0.48, 0, 0.45),
    black: finish(0x111316, 0.3, 0, 0.6),
    grey: finish(0x5d6367, 0.55, 0, 0.4),
    pale: finish(0xe4e5e3, 0.42, 0, 0.4),
    rubber: finish(0x34373a, 0.85, 0, 0.2),
    red: finish(0xc0301f, 0.45, 0, 0.4),
  })
}
export const box = (w, h, d, r = 0.004, segments = 2) =>
  new RoundedBoxGeometry(w, h, d, segments, Math.min(r, w / 2.01, h / 2.01, d / 2.01))
export const disc = (r, h, segments = 24, top = r) => new T.CylinderGeometry(top, r, h, segments)

// A polyline with rounded corners, for bent tube and thick wire.
export function bend(points, radius = 0.04, closed = false) {
  const path = new T.CurvePath(),
    n = points.length
  let last
  const line = (a, b) => {
    if (a.distanceTo(b) > 1e-5) path.add(new T.LineCurve3(a, b))
  }
  const first = closed ? 0 : 1,
    end = closed ? n : n - 1
  let start = closed ? null : points[0]
  last = start
  for (let i = first; i < end; i++) {
    const p = points[i],
      a = points[(i + n - 1) % n],
      b = points[(i + 1) % n]
    const cut = Math.min(radius, p.distanceTo(a) * 0.48, p.distanceTo(b) * 0.48)
    const into = p.clone().add(a.clone().sub(p).setLength(cut)),
      out = p.clone().add(b.clone().sub(p).setLength(cut))
    if (last) line(last, into)
    else start = into
    path.add(new T.QuadraticBezierCurve3(into, p.clone(), out))
    last = out
  }
  line(last, closed ? start : points[n - 1])
  return path
}
export function pipe(points, r, { radius = 0.04, closed = false, sides = 10 } = {}) {
  const curve = bend(points, radius, closed),
    at = []
  // Sample corners densely and straight runs once.
  for (const c of curve.curves) {
    const k = c.isLineCurve3 ? 1 : 5
    for (let i = 0; i < k; i++) at.push(c.getPoint(i / k))
  }
  if (!closed) at.push(points.at(-1).clone())
  return tubeAlong(at, r, closed, sides)
}
function tubeAlong(at, r, closed, sides) {
  const n = at.length,
    pos = [],
    index = []
  let normal
  for (let i = 0; i <= n - (closed ? 0 : 1); i++) {
    const p = at[i % n],
      a = closed ? at[(i + n - 1) % n] : at[Math.max(0, i - 1)],
      b = closed ? at[(i + 1) % n] : at[Math.min(n - 1, i + 1)]
    const t = p.clone().sub(a).normalize().add(b.clone().sub(p).normalize())
    if (t.lengthSq() < 1e-8) t.copy(b).sub(a)
    t.normalize()
    if (!normal) normal = Math.abs(t.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0)
    normal.addScaledVector(t, -normal.dot(t)).normalize()
    const side = normal.clone().cross(t)
    for (let j = 0; j <= sides; j++) {
      const q = (j / sides) * pi * 2
      const v = p
        .clone()
        .addScaledVector(normal, Math.cos(q) * r)
        .addScaledVector(side, Math.sin(q) * r)
      pos.push(v.x, v.y, v.z)
      if (i && j) {
        const d = i * (sides + 1) + j,
          c = d - sides - 1
        index.push(c - 1, d - 1, c, c, d - 1, d)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

// Collect parts and draw one mesh for each finish.
export class Kit {
  parts = new Map()
  add(geometry, material, place = [0, 0, 0], turn = [0, 0, 0]) {
    const g = geometry.clone()
    for (const name of Object.keys(g.attributes))
      if (name !== 'position' && name !== 'normal') g.deleteAttribute(name)
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()])
    g.applyMatrix4(
      new T.Matrix4().compose(
        V(...place),
        new T.Quaternion().setFromEuler(new T.Euler(...turn)),
        V(1, 1, 1),
      ),
    )
    if (!this.parts.has(material)) this.parts.set(material, [])
    this.parts.get(material).push(g)
    return this
  }
  block(material, x, y, z, w, h, d, r = 0.004, turn) {
    return this.add(box(w, h, d, r), material, [x, y, z], turn)
  }
  rod(material, a, b, r, sides = 10) {
    const g = new T.CylinderGeometry(r, r, a.distanceTo(b), sides)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()))
    return this.add(g, material, a.clone().lerp(b, 0.5).toArray())
  }
  pipe(material, points, r, options) {
    return this.add(pipe(points, r, options), material)
  }
  finish(parent) {
    for (const [material, list] of this.parts) {
      const mesh = new T.Mesh(mergeGeometries(list), material)
      mesh.castShadow = mesh.receiveShadow = true
      parent.add(mesh)
      list.forEach((g) => g.dispose())
    }
    this.parts.clear()
    return parent
  }
}

// Points around a rounded rectangle in the XZ plane, starting at the front centre.
export function loopPoints(w, d, r, y = 0, corner = 6) {
  const out = [],
    x = w / 2 - r,
    z = d / 2 - r
  for (const [cx, cz, a] of [
    [x, z, 0],
    [x, -z, -pi / 2],
    [-x, -z, -pi],
    [-x, z, -1.5 * pi],
  ])
    for (let i = 0; i <= corner; i++) {
      const q = pi / 2 + a - (i / corner) * (pi / 2)
      out.push(V(cx + r * Math.cos(q), y, cz + r * Math.sin(q)))
    }
  return out
}
// A tapered wall between two rounded rectangles, with UVs in metres.
export function wall(low, high) {
  const pos = [],
    uv = [],
    index = [],
    n = low.length
  let run = 0
  for (let i = 0; i <= n; i++) {
    const a = low[i % n],
      b = high[i % n]
    if (i) run += b.distanceTo(high[i - 1])
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z)
    uv.push(run, 0, run, 1)
    if (i) {
      const c = i * 2
      index.push(c - 2, c, c - 1, c - 1, c, c + 1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
