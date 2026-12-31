import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const V = (...v) => new T.Vector3(...v),
  black = 0x21262b,
  steel = 0xc4cbd1
// The bike points down -Z. Combine the spokes, rims and frame into rigid parts.
function frameParts(root, paint) {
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
  return { add, bar, part, ring }
}

export function bicycle(root, paint) {
  const { add, bar, part, ring } = frameParts(root, paint)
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

export function scooter(root, paint, riding = false) {
  const { add, bar, part, ring } = frameParts(root, paint)
  const block = (x, y, z, w, h, d, color) => add(new T.BoxGeometry(w, h, d).translate(x, y, z), color)
  for (const z of [-0.425, 0.425]) {
    ring(0.091, 0.026, black)
    bar([-0.031, 0, 0], [0.031, 0, 0], 0.071, steel)
    bar([-0.038, 0, 0], [0.038, 0, 0], 0.054, black)
    bar([-0.045, 0, 0], [0.045, 0, 0], 0.024, paint)
    part().position.set(0, 0.118, z)
    for (const s of [-1, 1]) bar([s * 0.047, 0.118, z], [s * 0.047, 0.135, z * 0.65], 0.017, black)
  }
  block(0, 0.12, 0, 0.156, 0.07, 0.65, paint)
  block(0, 0.16, 0, 0.15, 0.016, 0.63, black)
  for (const x of [-0.049, 0, 0.049]) block(x, 0.17, 0, 0.005, 0.004, 0.57, 0x575b60)
  if (!riding) bar([-0.06, 0.12, 0.17], [-0.148, 0.006, 0.215], 0.009, black)
  for (const s of [-1, 1]) bar([s * 0.047, 0.118, -0.425], [0, 0.306, -0.42], 0.016, black)
  bar([0, 0.119, -0.28], [0, 0.306, -0.42], 0.038)
  bar([0, 0.28, -0.42], [0, 1.145, -0.288], 0.032)
  bar([0, 0.305, -0.416], [0, 0.409, -0.4], 0.04, black)
  bar([0, 0.96, -0.316], [0, 1.15, -0.288], 0.036, black)
  bar([-0.246, 1.15, -0.288], [0.246, 1.15, -0.288], 0.017, black)
  for (const s of [-1, 1]) {
    bar([s * 0.133, 1.15, -0.288], [s * 0.25, 1.15, -0.288], 0.023, black)
    bar([s * 0.123, 1.15, -0.288], [s * 0.133, 1.15, -0.288], 0.024)
  }
  block(0, 1.151, -0.288, 0.082, 0.052, 0.116, black)
  block(0, 1.18, -0.278, 0.058, 0.005, 0.068, 0x537e89)
  bar([0, 1.093, -0.319], [0, 1.093, -0.354], 0.027, 0xfff3cf)
  add(
    new T.TorusGeometry(0.135, 0.015, 6, 18, Math.PI * 0.84)
      .rotateZ(0.26)
      .rotateY(Math.PI / 2)
      .translate(0, 0.118, 0.425),
    black,
  )
  block(0, 0.202, 0.536, 0.043, 0.021, 0.019, 0xee4234)
  part()
}

// Bake stationary wheels and pedals into one draw for the whole east rack.
export function parkedCycles(scene, stands, solid, contact) {
  const geometries = []
  const colors = [0xd35228, 0x35be93, 0x1d6388, 0xffb328]
  colors.forEach((color, i) => {
    const bike = i % 2 === 0
    const root = new T.Group()
    const x = stands[i] - 0.155,
      z = [2.62, 2.76, 2.83, 2.64][i]
    root.position.set(x, 0.003, z)
    root.rotation.y = (i < 2 ? Math.PI : 0) + (bike ? 0.025 : -0.055)
    if (bike) bicycle(root, color)(0.74)
    else scooter(root, color)
    if (bike) {
      const { bar, add, part } = frameParts(root, color)
      // Cable loop through the top tube and stand.
      add(new T.TorusGeometry(0.123, 0.011, 6, 24).translate(i === 0 ? -0.078 : 0.078, 0.871, -0.22), black)
      bar([0, 0.78, -0.21], [0, 0.795, -0.21], 0.024, steel)
      bar([0, 0.82, 0.061], [0, 0.856, 0.061], 0.024, 0xd33629)
      part()
    }
    root.updateMatrixWorld()
    for (const mesh of root.children) geometries.push(mesh.geometry.clone().applyMatrix4(mesh.matrixWorld))
    solid(x, z + (bike ? (i === 0 ? 0.15 : -0.15) : 0), 0.31, bike ? 1.76 : 1.14, bike ? 1.08 : 1.19)
    contact(x, 0.012, z, 0.62, bike ? 2.16 : 1.48)
  })
  const mesh = new T.Mesh(
    mergeGeometries(geometries),
    new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.27, roughness: 0.47 }),
  )
  mesh.name = 'Entrance cycle parking'
  mesh.receiveShadow = true
  mesh.castShadow = true
  scene.add(mesh)
}
