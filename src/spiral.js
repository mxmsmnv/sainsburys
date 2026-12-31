import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// The spiral staircase between the two floors of the flat. Angles run from east towards south.
export const STOREY = 3.3
export const STAIR = { x: -1.25, z: 0.75, r: 0.82, well: 0.9 }
const steps = 16,
  turn = Math.PI * 2.5,
  rise = STOREY / steps,
  each = turn / steps
// Where the railing upstairs is left open.
const gap = [0.84, 1.64]

// Eye position on the stairs. k is 0 on the ground floor and 1 upstairs.
export function climb(k, out = {}) {
  const a = 0.12 + k * (turn - 0.32),
    r = 0.52
  out.x = STAIR.x + r * Math.cos(a)
  out.z = STAIR.z + r * Math.sin(a)
  out.y = 1.61 + STOREY * k
  out.yaw = Math.PI - a
  return out
}
export const FOOT = { x: STAIR.x + 1.32, z: STAIR.z },
  HEAD = { x: STAIR.x + 0.24, z: STAIR.z + 1.34 }

// A floor or ceiling with the round stair opening cut out of it. Faces up.
export function pierced(w, d) {
  const outline = new T.Shape([
    new T.Vector2(-w / 2, -d / 2),
    new T.Vector2(w / 2, -d / 2),
    new T.Vector2(w / 2, d / 2),
    new T.Vector2(-w / 2, d / 2),
  ])
  outline.holes.push(new T.Path().absarc(STAIR.x, -STAIR.z, STAIR.well, 0, Math.PI * 2, true))
  const g = new T.ShapeGeometry(outline, 48),
    p = g.attributes.position,
    uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / d + 0.5)
  return g.rotateX(-Math.PI / 2)
}

export function spiral({ put, box, cyl, oval, scene, walnut, brass, plaster, iron }) {
  const { x, z, r, well } = STAIR
  const wedge = new T.Shape()
  wedge.absarc(0, 0, r, -0.03, each + 0.03, false)
  wedge.absarc(0, 0, 0.05, each + 0.03, -0.03, true)
  const tread = new T.ExtrudeGeometry(wedge, {
    depth: 0.034,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 10,
  }).rotateX(Math.PI / 2)
  // A steel bracket under each tread, tapering outwards.
  const arm = new T.CylinderGeometry(0.009, 0.026, r - 0.1, 10).rotateZ(-Math.PI / 2).translate((r + 0.02) / 2, 0, 0)
  const rod = new T.CylinderGeometry(0.0085, 0.0085, 1, 10)
  for (let i = 0; i < steps; i++) {
    const a = i * each,
      y = (i + 1) * rise
    put(tread, x, y - 0.004, z, 1, 1, 1, walnut, -a)
    put(arm, x, y - 0.062, z, 1, 1, 1, iron, -a - each / 2)
    if (i > 13) continue
    for (const f of [0.25, 0.75]) {
      const b = a + each * f,
        top = (i + 0.5 + f) * rise + 0.9
      put(rod, x + (r - 0.035) * Math.cos(b), (y + top) / 2, z + (r - 0.035) * Math.sin(b), 1, top - y, 1, iron)
    }
  }
  cyl(x, (STOREY + 1) / 2, z, 0.1, STOREY + 1, iron)
  cyl(x, 0.02, z, 0.24, 0.04, iron)
  oval(x, STOREY + 1.03, z, 0.13, 0.13, 0.13, brass)
  const rail = (points, thick, mat, sides = 12) => {
    const curve = new T.CatmullRomCurve3(points)
    const m = new T.Mesh(new T.TubeGeometry(curve, points.length * 3, thick, sides), mat)
    m.castShadow = m.receiveShadow = true
    scene.add(m)
  }
  const helix = []
  for (let i = 0; i <= 56; i++) {
    const a = (i / 56) * each * 14.3
    helix.push(new T.Vector3(x + (r - 0.035) * Math.cos(a), (a / each + 0.5) * rise + 0.915, z + (r - 0.035) * Math.sin(a)))
  }
  rail(helix, 0.021, walnut)
  // Plastered lining of the opening and the guard rail upstairs.
  const lining = new T.Mesh(new T.CylinderGeometry(well, well, 0.23, 64, 1, true), plaster.clone())
  lining.material.side = T.BackSide
  lining.position.set(x, STOREY - 0.108, z)
  scene.add(lining)
  const ring = (h, thick, mat) => {
    const points = []
    for (let i = 0; i <= 60; i++) {
      const a = gap[1] + (i / 60) * (Math.PI * 2 - gap[1] + gap[0])
      points.push(new T.Vector3(x + (well + 0.05) * Math.cos(a), STOREY + h, z + (well + 0.05) * Math.sin(a)))
    }
    rail(points, thick, mat)
  }
  ring(1, 0.023, walnut)
  ring(0.09, 0.009, iron)
  ring(0.9, 0.008, iron)
  const span = Math.PI * 2 - gap[1] + gap[0],
    count = 46
  for (let i = 0; i <= count; i++) {
    const a = gap[1] + (i / count) * span,
      end = i === 0 || i === count
    const px = x + (well + 0.05) * Math.cos(a),
      pz = z + (well + 0.05) * Math.sin(a)
    if (end) {
      cyl(px, STOREY + 0.53, pz, 0.05, 1.06, walnut)
      oval(px, STOREY + 1.09, pz, 0.075, 0.075, 0.075, brass)
    } else put(rod, px, STOREY + 0.5, pz, 1, 0.98, 1, iron)
  }
}

// Joins simple parts that share one finish.
export const joined = (...parts) => mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)))
