import * as T from 'three'
import { badge } from './branding.js'
import { Kit, box, disc, finishes, loopPoints, wall } from './forms.js'

const V = (...a) => new T.Vector3(...a)
// Where a hand closes around both raised handles.
export const BASKET_GRIP = [0, 0.148, 0]

// Moulded slots, cut from the wall with an alpha test.
function slots() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 1024
  const p = c.getContext('2d')
  p.fillStyle = '#fff'
  p.fillRect(0, 0, 128, 1024)
  p.globalCompositeOperation = 'destination-out'
  for (const [y, h] of [
    [205, 215],
    [485, 215],
    [765, 150],
  ]) {
    p.beginPath()
    p.roundRect(33, y, 62, h, 31)
    p.fill()
  }
  const map = new T.CanvasTexture(c)
  map.wrapS = T.RepeatWrapping
  map.anisotropy = 8
  map.repeat.x = 1 / 0.0215
  return map
}
let template
export function basket() {
  if (template) return template.clone()
  const { orange, deep, charcoal, steel } = finishes()
  template = new T.Group()
  const lattice = orange.clone()
  lattice.map = slots()
  lattice.alphaTest = 0.5
  lattice.side = T.DoubleSide
  const inner = deep.clone()
  inner.map = lattice.map
  inner.alphaTest = 0.5
  inner.side = T.DoubleSide
  const low = -0.2,
    top = -0.004
  for (const [inset, material] of [
    [0, lattice],
    [0.0055, inner],
  ]) {
    const mesh = new T.Mesh(
      wall(
        loopPoints(0.372 - inset, 0.236 - inset, 0.034, low),
        loopPoints(0.446 - inset, 0.292 - inset, 0.04, top),
      ),
      material,
    )
    mesh.castShadow = !inset
    mesh.receiveShadow = true
    template.add(mesh)
  }
  const kit = new Kit()
  // Rolled rim, waist rib, foot ring and a ribbed floor.
  kit.pipe(orange, loopPoints(0.452, 0.298, 0.043, 0), 0.0085, { closed: true, radius: 0.004, sides: 10 })
  kit.pipe(orange, loopPoints(0.457, 0.303, 0.044, -0.013), 0.0052, { closed: true, radius: 0.004, sides: 8 })
  kit.pipe(orange, loopPoints(0.413, 0.267, 0.037, -0.0955), 0.0036, { closed: true, radius: 0.004, sides: 6 })
  kit.pipe(orange, loopPoints(0.374, 0.238, 0.034, low), 0.007, { closed: true, radius: 0.004, sides: 8 })
  kit.block(orange, 0, low, 0, 0.36, 0.006, 0.226, 0.003)
  for (let i = -4; i <= 4; i++) kit.block(deep, i * 0.04, low + 0.004, 0, 0.005, 0.005, 0.222, 0.002)
  for (let i = -2; i <= 2; i++) kit.block(deep, 0, low + 0.004, i * 0.044, 0.352, 0.005, 0.005, 0.002)
  // Solid name panel on each long side.
  for (const s of [-1, 1]) {
    kit.block(orange, 0, -0.093, s * 0.1345, 0.232, 0.069, 0.006, 0.003, [-s * 0.142, 0, 0])
    // Hinge lugs for the two handles.
    kit.block(orange, s * 0.226, -0.004, 0, 0.012, 0.03, 0.062, 0.005)
    for (const z of [-0.013, 0.013])
      kit.add(disc(0.0075, 0.005, 16), steel, [s * 0.2345, 0.001, z], [0, 0, Math.PI / 2])
  }
  kit.finish(template)
  badge(template, 0, -0.093, 0.1382, 0.216, -0.142)
  for (const s of [-1, 1]) {
    const handle = new T.Group()
    handle.name = s < 0 ? 'back handle' : 'front handle'
    handle.position.z = s * 0.013
    const arm = new Kit()
    arm.pipe(
      charcoal,
      [
        V(-0.229, 0, 0),
        V(-0.221, 0.096, 0),
        V(-0.15, 0.148, -s * 0.004),
        V(0.15, 0.148, -s * 0.004),
        V(0.221, 0.096, 0),
        V(0.229, 0, 0),
      ],
      0.0062,
      { radius: 0.05, sides: 10 },
    )
    arm.add(box(0.136, 0.021, 0.016, 0.0075, 3), charcoal, [0, 0.148, -s * 0.004])
    arm.finish(handle)
    template.add(handle)
  }
  return template.clone()
}
// 0 keeps the handles upright for carrying. 1 rests them on the rim.
export function foldHandles(group, k) {
  for (const o of group.children)
    if (o.name === 'front handle') o.rotation.x = 1.62 * k
    else if (o.name === 'back handle') o.rotation.x = -1.62 * k
}
