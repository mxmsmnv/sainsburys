import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const V = (...v) => new T.Vector3(...v),
  black = 0x21262b,
  steel = 0xc4cbd1
// The bike points down -Z. Combine the spokes, rims and frame into rigid parts.
export function bicycle(root, paint) {
  const material = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.28, roughness: 0.49 })
  let parts = []
  function add(g, color) {
    const c = new T.Color(color),
      attr = new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)
    for (let i = 0; i < attr.count; i++) attr.setXYZ(i, c.r, c.g, c.b)
    g.setAttribute('color', attr)
    parts.push(g)
  }
  function bar(a, b, r, col = paint) {
    const d = V(...b).sub(V(...a)),
      m = V(...a).lerp(V(...b), 0.5)
    add(
      new T.CylinderGeometry(r, r, d.length(), 9)
        .applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()))
        .translate(...m),
      col,
    )
  }
  function part() {
    const mesh = new T.Mesh(mergeGeometries(parts), material)
    root.add(mesh)
    parts = []
    return mesh
  }
  function ring(radius, width, col) {
    add(new T.TorusGeometry(radius, width, 7, 36).rotateY(Math.PI / 2), col)
  }
  ring(0.315, 0.024, black)
  ring(0.287, 0.009, steel)
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10
    bar([i % 2 ? 0.025 : -0.025, 0, 0], [0, 0.29 * Math.cos(a), 0.29 * Math.sin(a)], 0.0022, steel)
  }
  bar([-0.075, 0, 0], [0.075, 0, 0], 0.024, black)
  const front = part(),
    rear = front.clone()
  root.add(rear)
  front.position.set(0, 0.34, -0.68)
  rear.position.set(0, 0.34, 0.38)
  const seat = [0, 0.83, 0],
    hub = [0, 0.33, -0.14],
    stem = [0, 0.84, -0.51]
  bar(seat, hub, 0.024)
  bar(seat, stem, 0.021)
  bar(hub, [0, 0.7, -0.54], 0.025)
  bar([0, 0.7, -0.54], [0, 1.05, -0.47], 0.021, black)
  bar([-0.24, 1.05, -0.47], [0.24, 1.05, -0.47], 0.014, steel)
  bar(seat, [0, 0.908, 0.02], 0.016, black)
  add(new T.SphereGeometry(1, 14, 8).scale(0.087, 0.037, 0.135).translate(0, 0.908, 0.02), black)
  for (const s of [-1, 1]) {
    const axle = [s * 0.06, 0.34, 0.38]
    bar(axle, seat, 0.012)
    bar(axle, hub, 0.014)
    bar([s * 0.055, 0.34, -0.68], [0, 0.72, -0.53], 0.016)
    bar([s * 0.12, 1.05, -0.47], [s * 0.25, 1.05, -0.47], 0.022, black)
  }
  bar([0.061, 0.34, 0.38], [0.061, 0.25, -0.14], 0.007, black)
  bar([0.063, 0.385, 0.38], [0.063, 0.416, -0.14], 0.006, black)
  add(new T.TorusGeometry(0.083, 0.012, 7, 24).rotateY(Math.PI / 2).translate(0.062, 0.33, -0.14), black)
  part()
  const pedals = [-1, 1].map((s) => {
    bar([s * 0.076, 0, 0], [s * 0.076, s * 0.155, 0], 0.012, steel)
    bar([s * 0.061, s * 0.155, 0], [s * 0.154, s * 0.155, 0], 0.019, black)
    const crank = part()
    crank.position.set(0, 0.33, -0.14)
    return crank
  })
  return (distance) => {
    front.rotation.x = rear.rotation.x = -distance / 0.34
    const angle = -distance / 0.81
    for (const m of pedals) m.rotation.x = angle
    return angle
  }
}
