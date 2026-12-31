import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { wordmark } from './branding.js'

const V = (...a) => new T.Vector3(...a),
  pi = Math.PI
// Width, height and depth of a filled bag. The straps meet at the top of the grip.
const W = 0.39,
  H = 0.268,
  D = 0.216
export const BAG = { width: W, height: H, depth: D, grip: [0, 0.398, 0] }
const cloth = (color, map = null) =>
  new T.MeshStandardMaterial({ color, map, roughness: 0.86, side: T.FrontSide })

// Woven polypropylene: the front art, hem stitching and a plain strip for the gussets.
function print() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 704
  const p = c.getContext('2d')
  p.fillStyle = '#ef6c0c'
  p.fillRect(0, 0, 1024, 704)
  for (let y = 0; y < 704; y += 4)
    for (let x = (y / 4) % 2 ? 0 : 4; x < 1024; x += 8) {
      p.fillStyle = 'rgba(120,42,0,.07)'
      p.fillRect(x, y, 4, 4)
    }
  wordmark(p, 172, 205, 680, '#fffaf2')
  p.fillStyle = '#fffaf2'
  p.textAlign = 'center'
  p.font = '800 50px Inter, sans-serif'
  p.fillText('Bag for life', 512, 472)
  p.font = '600 25px Inter, sans-serif'
  p.fillText('Reuse me. Replace me free when I wear out.', 512, 522)
  // Folded hem and edge seams.
  p.fillStyle = 'rgba(120,42,0,.2)'
  p.fillRect(0, 56, 1024, 3)
  p.fillStyle = '#ffc795'
  for (let x = 6; x < 1024; x += 17) for (const y of [14, 49]) p.fillRect(x, y, 10, 2.5)
  for (let y = 66; y < 700; y += 17) for (const x of [9, 1012]) p.fillRect(x, y, 2.5, 10)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}
// One displacement for every panel keeps the corner seams closed.
function relax(x, y, z) {
  const v = y / H,
    a = Math.cos((x / W) * pi),
    b = Math.cos((z / D) * pi)
  const face = Math.abs(z) > D / 2 - 0.001,
    side = Math.abs(x) > W / 2 - 0.001
  const crumple =
    0.0026 * Math.sin(x * 71 + y * 33) + 0.0022 * Math.sin(y * 64 - x * 29 + z * 40) + 0.0016 * Math.sin(x * 23 - y * 95)
  let px = x * (1 - 0.018 * v),
    py = y,
    pz = z * (1 - 0.07 * v * v)
  if (face) pz += Math.sign(z) * a * (0.011 * Math.sin(pi * Math.min(1, v * 1.15)) + crumple * (0.4 + v))
  if (side) px += Math.sign(x) * b * (0.007 * Math.sin(pi * v) - 0.03 * v * v + crumple)
  if (v > 0.6) py -= 0.0045 * (v - 0.6) * 2.5 * (face ? a : b)
  return [px, py, pz]
}
function shell() {
  const pos = [],
    uv = [],
    index = []
  function panel(nx, ny, place, tex) {
    const start = pos.length / 3
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        pos.push(...relax(...place(i / nx, j / ny)))
        uv.push(...tex(i / nx, j / ny))
        if (i && j) {
          const d = start + j * (nx + 1) + i,
            c = d - nx - 1
          index.push(c - 1, c, d - 1, d - 1, c, d)
        }
      }
  }
  const art = (u, v) => [u, v],
    plain = (u, v) => [0.02 + u * 0.1, v]
  panel(30, 18, (u, v) => [(u - 0.5) * W, v * H, D / 2], art)
  panel(30, 18, (u, v) => [(0.5 - u) * W, v * H, -D / 2], art)
  panel(14, 18, (u, v) => [W / 2, v * H, (0.5 - u) * D], plain)
  panel(14, 18, (u, v) => [-W / 2, v * H, (u - 0.5) * D], plain)
  panel(4, 4, (u, v) => [(u - 0.5) * W, 0, (v - 0.5) * D], () => [0.05, 0.4])
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
// Flat webbing, narrower where the two straps bunch together in the hand.
function webbing(points, width, thickness = 0.0032) {
  const curve = new T.CatmullRomCurve3(points, false, 'centripetal'),
    n = 40,
    pos = [],
    index = []
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      p = curve.getPointAt(t),
      along = curve.getTangentAt(t),
      out = V(0, 0, 1).addScaledVector(along, -along.z).normalize(),
      flat = along.clone().cross(out)
    const pinch = Math.exp(-(((t - 0.5) / 0.13) ** 2)),
      w = (width / 2) * (1 - 0.42 * pinch),
      h = (thickness / 2) * (1 + 1.4 * pinch)
    for (let k = 0; k <= 12; k++) {
      const a = (k / 12) * pi * 2,
        c = Math.cos(a),
        s = Math.sin(a)
      const v = p
        .clone()
        .addScaledVector(flat, Math.sign(c) * Math.abs(c) ** 0.35 * w)
        .addScaledVector(out, Math.sign(s) * Math.abs(s) ** 0.6 * h)
      pos.push(v.x, v.y, v.z)
      if (i && k) {
        const d = i * 13 + k,
          q = d - 13
        index.push(q - 1, q, d - 1, d - 1, q, d)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
let kit
function pieces() {
  if (kit) return kit
  const outer = cloth(0xffffff, print()),
    inner = cloth(0xb8500c),
    strap = cloth(0xf9852a),
    thread = cloth(0xffd0a2)
  inner.side = T.BackSide
  strap.side = T.DoubleSide
  const rim = H - 0.004
  // Loop geometry pivots on the hem, so that the straps can drop outside the bag.
  const loop = webbing(
    [
      V(-0.078, 0, 0),
      V(-0.074, 0.05, -0.022),
      V(-0.052, 0.104, -0.07),
      V(0, 0.398 - rim, -0.094),
      V(0.052, 0.104, -0.07),
      V(0.074, 0.05, -0.022),
      V(0.078, 0, 0),
    ],
    0.026,
  )
  const patch = new T.BoxGeometry(0.027, 0.074, 0.0032),
    stitches = []
  for (const y of [-0.03, 0.03])
    stitches.push(new T.BoxGeometry(0.019, 0.0012, 0.0008).translate(0, y, 0.002))
  for (const s of [-1, 1]) {
    stitches.push(new T.BoxGeometry(0.0012, 0.06, 0.0008).translate(s * 0.0095, 0, 0.002))
    stitches.push(new T.BoxGeometry(0.0012, 0.062, 0.0008).rotateZ(s * 0.3).translate(0, 0, 0.002))
  }
  return (kit = { shell: shell(), outer, inner, strap, thread, loop, patch, stitch: mergeGeometries(stitches), rim })
}
function mesh(parent, g, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(g, m)
  o.position.set(x, y, z)
  parent.add(o)
  return o
}
export function carrier(parent) {
  const { shell, outer, inner, strap, thread, loop, patch, stitch, rim } = pieces()
  const group = new T.Group()
  parent.add(group)
  mesh(group, shell, outer).castShadow = true
  mesh(group, shell, inner)
  const straps = []
  for (const s of [-1, 1]) {
    const side = new T.Group()
    side.rotation.y = s === 1 ? 0 : pi
    group.add(side)
    const edge = (D / 2) * 0.93 + 0.004
    for (const x of [-0.078, 0.078]) {
      mesh(side, patch, strap, x, rim - 0.034, edge + 0.0068)
      mesh(side, stitch, thread, x, rim - 0.034, edge + 0.0068)
    }
    const hinge = mesh(side, loop, strap, 0, rim, edge + 0.0045)
    straps.push(hinge)
  }
  group.userData.goods = []
  group.userData.straps = straps
  return group
}
// 0 raises the straps to the hand. 1 lets them hang over the front and back.
export function dropStraps(bag, k) {
  for (const strap of bag.userData.straps) strap.rotation.x = 2.55 * k
}
export function bagSlot(i, fruit) {
  return V(((i % 3) - 1) * 0.125, fruit ? 0.065 : 0.109, i < 3 ? -0.064 : 0.065)
}
export function carryPose({ bin, hands }, bags, cam, phase, lift = 0) {
  bin.visible = false
  const narrow = cam.aspect < 1,
    spread = Math.min(0.3, 0.1 + cam.aspect * 0.19)
  for (const side of ['left', 'right']) {
    const s = side === 'left' ? -1 : 1,
      first = side === 'left' ? 0 : 1
    if (bags.length <= first) {
      hands.set(side)
      continue
    }
    const swing = Math.sin(phase + s * 0.42),
      bounce = Math.sin(phase * 2) * 0.006
    // The straps meet inside the fist, so every bag on this side hangs from one point.
    const grip = hands.body(
      s * (spread + 0.008 * swing),
      -0.335 + 0.012 * swing + bounce + lift * 0.1 - (narrow ? 0.05 : 0),
      -0.5 + 0.03 * swing - 0.05 * lift,
    )
    for (let i = first; i < bags.length; i += 2) {
      const layer = (i - first) / 2,
        b = bags[i]
      b.visible = i < 4
      b.scale.setScalar(narrow ? 0.81 : 1)
      b.quaternion
        .copy(hands.facing)
        .multiply(
          new T.Quaternion().setFromEuler(
            new T.Euler(0.05 * swing + 0.1 * lift - 0.36 * layer, -s * 0.16, 0.025 * swing, 'YXZ'),
          ),
        )
      b.position.copy(grip).sub(V(...BAG.grip).multiplyScalar(b.scale.x).applyQuaternion(b.quaternion))
    }
    hands.set(side, {
      at: grip,
      axis: V(-s, 0, 0).applyQuaternion(bags[first].quaternion),
      palm: hands.way(-s * 0.12, -0.97, -0.12),
      radius: bags.length > first + 2 ? 0.016 : 0.011,
      tilt: 0.1,
      carry: 1,
    })
  }
}
export function removeBags(bags) {
  // Bag geometry is shared between bags.
  for (const b of bags) b.removeFromParent()
  bags.length = 0
}
