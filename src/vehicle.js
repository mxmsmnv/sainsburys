import { keep } from './release.js'
import { finish, installX5, mergeParts } from './motors.js'
import { interior } from './cabin.js'
import { roundel } from './panel.js'
import * as T from 'three'
import { box } from './forms.js'
export const V = (...a) => new T.Vector3(...a),
  pi = Math.PI
function rounded(parent, x, y, z, w, h, d, m, r = 0.004) {
  const o = new T.Mesh(box(w, h, d, r), m)
  o.position.set(x, y, z)
  parent.add(o)
  return o
}
const mat = (color, metalness = 0.08, roughness = 0.42) =>
    new T.MeshStandardMaterial({ color, metalness, roughness }),
  lit = (color) => new T.MeshBasicMaterial({ color })
const ink = mat(0x191d23),
  liner = mat(0x383b41),
  black = mat(0x101315),
  chrome = finish(0xb8c3ca, 0.72, 0.22, 0.64),
  rail = mat(0x636d75),
  red = lit(0xfb2839),
  led = lit(0xf5fdff)
function part(parent, g, m, x, y, z) {
  let o = new T.Mesh(g, m)
  o.position.set(x, y, z)
  parent.add(o)
  return o
}
function group(parent, x, y, z) {
  let o = new T.Group()
  o.position.set(x, y, z)
  parent.add(o)
  return o
}
function skin(parent, x, y, z, w, h, d, m, r = 0.025) {
  return rounded(parent, x, y, z, w, h, d, m, r)
}
function print(parent, x, y, z, w, h, str, bg, fg, px = 86) {
  let c = document.createElement('canvas')
  c.width = 560
  c.height = Math.round((560 * h) / w)
  let p = c.getContext('2d'),
    map = keep(new T.CanvasTexture(c))
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  part(parent, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }), x, y, z)
  function draw(s) {
    p.fillStyle = bg
    p.fillRect(0, 0, c.width, c.height)
    p.font = 'bold ' + px + 'px Inter, sans-serif'
    p.textAlign = 'center'
    p.textBaseline = 'middle'
    p.fillStyle = fg
    p.fillText(s, 280, c.height * 0.53, 528)
    map.needsUpdate = true
  }
  draw(str)
  return draw
}
export function car(scene) {
  let root = group(scene, -5.4, 0, 16)
  root.rotation.y = pi
  const B = (...a) => skin(root, ...a)
  const door = group(root, 0.969, 1.08, -0.961),
    hatch = group(root, 0, 1.69, 1.713)
  const wheels = installX5(root, door, hatch)
  // Trim and the working right-hand-drive controls occupy the imported shell.
  B(0, 0.525, 0.24, 1.71, 0.045, 2.87, ink)
  B(0, 0.675, 1.74, 1.46, 0.054, 1.22, liner)
  B(0, 0.814, 1.195, 1.55, 0.59, 0.09, ink)
  for (let s of [-1, 1]) B(s * 0.714, 0.794, 1.736, 0.16, 0.244, 0.91, liner, 0.06)
  print(hatch, 0, -0.676, 0.65, 0.548, 0.118, 'LM26 SBY', '#ffbd23', '#171719', 116)
  roundel(hatch, 0, -0.527, 0.66, 0.091)
  print(hatch, -0.465, -0.68, 0.657, 0.154, 0.058, 'X5', '#0a0d11', '#ededed', 157)
  let front = group(root, 0, 0.649, -2.451)
  front.rotation.y = pi
  print(front, 0, 0, 0, 0.533, 0.111, 'LM26 SBY', '#f9faf7', '#141619', 116)
  roundel(root, 0, 0.997, -2.302, 0.092, true).rotation.x = 0.78
  // The moving shadow follows the chassis without baking it into the parking space.
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 512
  const context = canvas.getContext('2d')
  context.fillStyle = '#090a0e'
  context.filter = 'blur(19px)'
  context.fillRect(49, 65, 158, 382)
  context.filter = 'blur(6px)'
  for (const hub of wheels) {
    context.fillRect(116 + hub.position.x * 80, 234 + hub.position.z * 86, 24, 42)
    const side = Math.sign(hub.position.x)
    roundel(hub, side * 0.173, 0, 0, 0.067).rotation.y = (side * pi) / 2
  }
  const shadow = part(
    root,
    new T.PlaneGeometry(3.2, 5.96),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
      opacity: 0.77,
    }),
    0,
    0.013,
    0,
  )
  shadow.rotation.x = -pi / 2
  const { speed, starter, mirror, wheel } = interior(root, door)
  const rear = new T.PerspectiveCamera(27, 512 / 140, 0.1, 90)
  function reflect(renderer) {
    rear.position.copy(root.localToWorld(V(0, 1.42, 2.47)))
    rear.lookAt(root.localToWorld(V(0, 0.93, 9)))
    const previous = renderer.getRenderTarget()
    renderer.setRenderTarget(mirror)
    renderer.render(scene, rear)
    renderer.setRenderTarget(previous)
  }
  mergeParts(root)
  return { root, door, hatch, wheel, speed, wheels, starter, reflect }
}
