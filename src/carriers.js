import * as T from 'three'

const V = (...a) => new T.Vector3(...a),
  pi = Math.PI
const base = new T.MeshStandardMaterial({ color: 0xd65b14, side: T.DoubleSide }),
  strap = new T.MeshStandardMaterial({ color: 0xf78624, side: T.DoubleSide })
function print() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const p = c.getContext('2d'),
    grad = p.createLinearGradient(0, 0, 0, 512)
  grad.addColorStop(0, '#ff9027')
  grad.addColorStop(0.6, '#ff7413')
  grad.addColorStop(1, '#db5605')
  p.fillStyle = grad
  p.fillRect(0, 0, 1024, 512)
  for (let i = 0; i < 1024; i += 5) {
    p.fillStyle = 'rgba(133,50,2,' + (0.034 + 0.028 * Math.sin(i * 0.07)) + ')'
    p.fillRect(i, 0, 3, 512)
  }
  p.fillStyle = '#fff5de'
  p.textAlign = 'center'
  p.font = 'bold 150px Arial'
  p.fillText('Sainsbury’s', 512, 263, 933)
  p.font = 'bold 53px Arial'
  p.fillText('Bag for life', 512, 370)
  for (let x of [154, 865])
    for (let i = 0; i < 9; i++) {
      p.fillStyle = '#ffcc8c'
      p.fillRect(x, 12 + i * 8, 4, 5)
    }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.82 })
}
const fabric = print()
function mesh(parent, g, m, x = 0, y = 0, z = 0) {
  let a = new T.Mesh(g, m)
  parent.add(a)
  a.position.set(x, y, z)
  return a
}
function loop(sign) {
  let pts = [
    [-0.097, 0.182, 0],
    [-0.091, 0.257, 0.4],
    [-0.064, 0.312, 0.88],
    [0, 0.322, 1],
    [0.064, 0.312, 0.88],
    [0.091, 0.257, 0.4],
    [0.097, 0.182, 0],
  ]
  let curve = new T.CatmullRomCurve3(pts.map(([x, y, z]) => V(x, y, sign * (0.14 - 0.124 * z))))
  return new T.TubeGeometry(curve, 30, 0.009, 8, false)
}
export function carrier(parent) {
  let group = new T.Group()
  parent.add(group)
  for (let s of [-1, 1]) {
    let g = new T.PlaneGeometry(0.414, 0.202, 36, 8),
      a = g.attributes.position
    for (let i = 0; i < a.count; i++) {
      let x = a.getX(i),
        y = a.getY(i),
        edge = Math.sin(((x + 0.207) * pi) / 0.414)
      a.setZ(i, edge * (0.003 * Math.sin(66 * x + 4 * y) + 0.005 * Math.cos(34 * x - 8 * y)))
      a.setY(i, y + edge * 0.004 * Math.cos(47 * x) * (0.102 + y) * 5)
    }
    g.computeVertexNormals()
    mesh(group, g, s === 1 ? fabric : base, 0, 0.101, s * 0.14).rotation.y = s === 1 ? 0 : pi
    let side = new T.PlaneGeometry(0.28, 0.202, 8, 3),
      v = side.attributes.position
    for (let i = 0; i < v.count; i++) v.setZ(i, -0.011 * (1 - Math.abs(v.getX(i)) / 0.14))
    side.computeVertexNormals()
    mesh(group, side, base, 0.207 * s, 0.101).rotation.y = (s * pi) / 2
    mesh(group, loop(s), strap)
    mesh(group, new T.BoxGeometry(0.416, 0.007, 0.007), strap, 0, 0.202, s * 0.14)
  }
  mesh(group, new T.BoxGeometry(0.414, 0.01, 0.28), base, 0, 0.005)
  group.userData.goods = []
  return group
}
export function bagSlot(i, fruit) {
  return V(((i % 3) - 1) * 0.125, fruit ? 0.065 : 0.109, i < 3 ? -0.064 : 0.065)
}
export function carryPose(rig, bags, cam, phase, lift = 0) {
  rig.bin.visible = false
  let narrow = cam.aspect < 1,
    span = Math.min(0.36, cam.aspect * 0.265)
  for (let i = 0; i < bags.length; i++) {
    let s = i % 2 ? 1 : -1,
      b = bags[i]
    let layer = Math.floor(i / 2),
      swing = Math.sin(phase + s * 0.42),
      bounce = Math.sin(phase * 2) * 0.008
    b.visible = i < 4
    b.position.set(
      s * (span + 0.012 * swing) + s * 0.05 * layer,
      -0.448 + 0.016 * swing + bounce + (narrow ? -0.072 : 0) + lift * 0.113,
      -0.826 + 0.034 * swing - 0.255 * layer,
    )
    b.rotation.set(0.075 + 0.046 * swing + 0.14 * lift, -s * 0.17, 0.03 * swing)
    b.scale.setScalar(narrow ? 0.81 : 1)
    if (i < 2) {
      const grip = V(0, 0.323, 0).multiplyScalar(b.scale.x).applyQuaternion(b.quaternion).add(b.position)
      if (s < 0) rig.left(grip.add(V(-0.09, 0.034, 0.025)), V(-0.66, -0.56, 0.12), 1, 1, -0.045)
      else rig.gripRight(grip.add(V(0.09, 0.034, 0.025)), V(0.66, -0.56, 0.12))
    }
  }
  if (bags.length === 1) rig.right(V(0.36, -0.52, -0.34), V(0.49, -0.62, 0.04), 0.52, 1)
}
export function removeBags(bags) {
  for (let b of bags) {
    b.removeFromParent()
    for (let a of b.children) if (a.isMesh) a.geometry.dispose()
  }
  bags.length = 0
}
