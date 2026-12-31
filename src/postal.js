import * as T from 'three'

// The postman's satchel, the bundle in his left hand and the letter he holds out at each door.
export function postal(actor) {
  const V = (...v) => new T.Vector3(...v)
  const red = new T.MeshStandardMaterial({ color: 0xb4231b, roughness: 0.82 })
  const dark = new T.MeshStandardMaterial({ color: 0x25272b, roughness: 0.8, side: T.DoubleSide })
  const paper = [0xf7f1e3, 0xe9dcc0, 0xdfe8ee].map((color) => new T.MeshStandardMaterial({ color, roughness: 0.9 }))
  const add = (parent, shape, material, x, y, z) => {
    const part = new T.Mesh(shape, material)
    part.position.set(x, y, z)
    part.castShadow = true
    parent.add(part)
    return part
  }
  const bag = new T.Group()
  bag.position.set(-0.225, 0.86, 0.03)
  bag.rotation.y = Math.PI / 2
  actor.root.add(bag)
  const body = new T.BoxGeometry(0.36, 0.27, 0.13, 6, 6, 4)
  const p = body.attributes.position
  // A soft bag bulges in the middle and sags at the bottom.
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / 0.18, y = p.getY(i) / 0.135
    p.setZ(i, p.getZ(i) * (1 + 0.35 * (1 - x * x) * (0.7 - 0.4 * y)))
    p.setY(i, p.getY(i) - (y < 0 ? 0.018 * (1 - x * x) : 0))
  }
  body.computeVertexNormals()
  add(bag, body, red, 0, 0, 0)
  add(bag, new T.BoxGeometry(0.368, 0.15, 0.012), red, 0, 0.07, -0.098).rotation.x = 0.08
  add(bag, new T.BoxGeometry(0.37, 0.018, 0.014), dark, 0, 0.003, -0.1)
  for (let i = 0; i < 6; i++) add(bag, new T.BoxGeometry(0.22, 0.13, 0.004), paper[i % 3], 0.012 * (i % 3) - 0.01, 0.13 + 0.012 * (i % 2), -0.04 + i * 0.015)
  const strap = new T.CatmullRomCurve3([V(-0.225, 0.97, -0.11), V(-0.16, 1.12, -0.165), V(0.0, 1.32, -0.15), V(0.115, 1.5, -0.03),
    V(0.09, 1.47, 0.09), V(-0.04, 1.28, 0.145), V(-0.17, 1.08, 0.15), V(-0.225, 0.97, 0.15)])
  const band = new T.Mesh(new T.TubeGeometry(strap, 40, 0.017, 5), dark)
  band.scale.set(1, 1, 1)
  actor.root.add(band)
  const bundle = new T.Group()
  actor.root.add(bundle)
  for (let i = 0; i < 7; i++) add(bundle, new T.BoxGeometry(0.115, 0.004, 0.2), paper[i % 3], 0.004 * ((i * 3) % 4), i * 0.0055, 0.005 * (i % 3))
  const letter = add(actor.root, new T.BoxGeometry(0.115, 0.004, 0.21), paper[0], 0, 0, 0)
  return (stride, pause = 0) => {
    const swing = 0.012 * Math.sin(stride * 4.6)
    bag.rotation.x = swing * 3
    actor.arm(-1, actor.world(-0.17, 1.02 + swing, -0.27), actor.dir(0.25, 1, 0), actor.dir(0.35, 0.05, -1))
    const left = actor.root.worldToLocal(actor.fist(-1, 0.42).at)
    bundle.position.set(left.x, left.y + 0.022, left.z - 0.035)
    bundle.rotation.y = -0.3
    letter.visible = pause > 0.02
    if (!letter.visible) return
    const k = T.MathUtils.smoothstep(pause, 0.05, 0.85)
    actor.arm(1, actor.world(0.17 - 0.08 * k, 1.02 + 0.1 * k, -0.24 - 0.3 * k), actor.dir(-1, 0.1, 0), actor.dir(-0.1, 0.05, -1))
    const grip = actor.fist(1, 0.62)
    letter.position.copy(actor.root.worldToLocal(grip.at)).add(V(-0.012, 0.03, -0.075))
    letter.rotation.set(0.04, 0, Math.PI / 2 - 0.15)
  }
}
