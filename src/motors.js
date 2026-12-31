import { lengths } from './traffic.js'
import * as T from 'three'
import { unzip } from './unzip.js'
import { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import packed from '../assets/fleet/cars.glb.gz'
import busData from '../assets/fleet/routemaster.glb.gz'
import kensington from '../assets/fleet/kensington.glb.gz'
import street from '../assets/fleet/street.glb.gz'
import { roadSky } from './materials.js'
import { fabrics, project } from './upholstery.js'
const pi = Math.PI
export const finish = (color, metalness = 0.4, roughness = 0.23, intensity = 0.31) =>
  new T.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    envMap: roadSky(),
    envMapIntensity: intensity,
  })
export function mergeParts(parent) {
  const sets = new Map()
  for (let obj of [...parent.children]) {
    if (
      !obj.isMesh ||
      obj.material.map ||
      obj.material.transparent ||
      obj.userData.moving ||
      obj.userData.fleet
    )
      continue
    obj.updateMatrix()
    const geom = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone()
    geom.applyMatrix4(obj.matrix)
    if (!sets.has(obj.material)) sets.set(obj.material, [])
    sets.get(obj.material).push(geom)
    parent.remove(obj)
  }
  for (const [m, gs] of sets) {
    const mesh = new T.Mesh(mergeGeometries(gs), m)
    parent.add(mesh)
    for (const g of gs) g.dispose()
  }
}

// Lacquered bodywork. The clear coat keeps a sharp highlight over the softer metallic base.
export const lacquer = (color, map = null) =>
  new T.MeshPhysicalMaterial({
    color,
    map,
    metalness: 0.36,
    roughness: 0.38,
    clearcoat: 1,
    clearcoatRoughness: 0.14,
    envMap: roadSky(),
    envMapIntensity: 0.62,
    side: T.DoubleSide,
  })

const models = new Map()
let bus
export function routemaster() {
  return bus.clone()
}
export async function loadCars() {
  await Promise.all(
    [packed, street, kensington, busData].map(async (bytes) => {
      const { scene } = await new GLTFLoader().parseAsync(await unzip(bytes), '')
      if (bytes === busData) {
        bus = scene
        return
      }
      scene.traverse((o) => {
        if (!o.isMesh) return
        const [model, part, style] = o.name.split('_')
        if (!models.has(model)) models.set(model, [])
        if (o.material.map) o.material.map.anisotropy = 4
        for (const piece of model === 'bmw' ? refine(o.geometry, style) : [[style, o.geometry]])
          models.get(model).push({
            part,
            style: piece[0],
            geometry: piece[1],
            map: o.material.map,
            // The 911 has a left-hand steering wheel baked into the cockpit.
            mirror: model === 'porsche' || (bytes !== kensington && model !== 'bmw'),
          })
      })
    }),
  )
}
// Round off the X5's faceted door cards and blacken its lower intake, which shares the lamp finish.
function refine(geometry, style) {
  if (style === 'trim') {
    const smooth = new T.BufferGeometry()
    smooth.setAttribute('position', geometry.attributes.position)
    smooth.setIndex(geometry.index)
    return [['leather', project(toCreasedNormals(mergeVertices(smooth, 0.0004), 0.96))]]
  }
  if (style !== 'light' && style !== 'chrome') return [[style, geometry]]
  const { position } = geometry.attributes,
    faces = { [style]: [], dark: [] }
  for (let i = 0; i < geometry.index.count; i += 3) {
    const corners = [0, 1, 2].map((k) => geometry.index.getX(i + k))
    const intake = corners.every((v) => position.getY(v) < 0.64 && position.getZ(v) < -2.1)
    faces[intake ? 'dark' : style].push(...corners)
  }
  return Object.entries(faces)
    .filter(([, index]) => index.length)
    .map(([name, index]) => {
      const piece = geometry.clone()
      piece.setIndex(index)
      return [name, piece]
    })
}
// The street cars bake paint, seams and rubber into one map. Keep dark trim matt.
function streetPaint(map) {
  const paint = lacquer(0xffffff, map)
  paint.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
 float painted=smoothstep(.006,.03,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
 roughnessFactor=mix(.82,roughnessFactor,painted);`,
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
 material.clearcoat*=painted;`,
      )
  }
  return paint
}
// The Mini and 911 carry each wheel centre in local YZ. Non-wheel vertices
// carry zero. Rolling the indexed mesh in place preserves one draw per body.
export function wheelRoll(body) {
  const mesh = body.children.find((child) => child.geometry?.attributes._hub)
  if (!mesh) return null
  const hubs = mesh.geometry.attributes._hub
  let radius = 0
  for (let i = 0; i < hubs.count && !radius; i++) radius = hubs.getX(i)
  if (!radius) return null
  const rotation = new T.Vector2(1, 0)
  const paint = mesh.material.onBeforeCompile
  mesh.material.onBeforeCompile = (shader) => {
    paint(shader)
    shader.uniforms.wheelPhase = { value: rotation }
    shader.vertexShader =
      'attribute vec2 _hub; uniform vec2 wheelPhase;\n' +
      shader.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          `#include <beginnormal_vertex>
          mat2 spinWheel = mat2(wheelPhase.x, wheelPhase.y, -wheelPhase.y, wheelPhase.x);
          if (_hub.x > 0.0) objectNormal.yz = spinWheel * objectNormal.yz;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          if (_hub.x > 0.0) transformed.yz = _hub + spinWheel * (transformed.yz - _hub);`,
        )
  }
  return (metres) => rotation.set(Math.cos(metres / radius), -Math.sin(metres / radius))
}

let palette
function materials() {
  if (!palette) {
    const glass = (opacity) =>
      Object.assign(finish(0x375065, 0.28, 0.126, 0.43), {
        transparent: true,
        opacity,
        side: T.DoubleSide,
        depthWrite: false,
      })
    palette = {
      rubber: finish(0x151619, 0, 0.81),
      dark: finish(0x13151a, 0.11, 0.42),
      chrome: finish(0xc0c6ce, 0.7, 0.21, 0.7),
      steel: finish(0x747980, 0.65, 0.34),
      disc: finish(0x63666b, 0.4, 0.42),
      caliper: finish(0x353a40),
      window: glass(0.31),
      lens: glass(0.28),
      privacy: glass(0.78),
      indicator: finish(0xc46a17, 0.12, 0.16, 0.5),
      tail: finish(0xaf0714, 0.23, 0.21),
      light: finish(0xe9f4ff, 0.34, 0.17),
    }
    palette.tail.emissive.setHex(0x610007)
    palette.light.emissive.setHex(0x3b434e)
    for (const m of Object.values(palette)) m.side = T.DoubleSide
  }
  return palette
}
export function fit(model, parts, color) {
  const paint = lacquer(color)
  for (const { part, style, geometry, map, mirror } of models.get(model)) {
    const parent = parts[part]
    let material = style === 'paint' ? paint : style === 'leather' ? fabrics().door : materials()[style === 'streetglass' ? 'privacy' : style]
    if (map) {
      if (style === 'audi2') material = lacquer(color, map)
      else if (style === 'streetbody') material = streetPaint(map)
      else {
        const lamp = style === 'streetoptics'
        material = finish(0xffffff, 0.13, lamp ? 0.12 : 0.47, lamp ? 0.6 : 0.31)
        material.map = map
        material.side = T.DoubleSide
      }
      if (style === 'audi3') material = materials().privacy
    }
    const mesh = new T.Mesh(geometry, material)
    // Imported street cars have a left-hand dashboard baked into the body.
    // Mirror only the model, leaving separately fitted UK plates and occupants intact.
    if (mirror) mesh.scale.x = -1
    mesh.userData.fleet = true
    mesh.userData.finish = style
    if (part !== 'body') mesh.position.copy(parent.position).multiplyScalar(-1)
    mesh.castShadow = model !== 'bmw' && !material.transparent
    mesh.receiveShadow = true
    parent.add(mesh)
  }
}
export function installX5(body, door, hatch) {
  const parts = { body, door, hatch },
    wheels = []
  for (let i = 0; i < 4; i++) {
    const hub = new T.Group()
    hub.position.set((i < 2 ? -1 : 1) * 0.82, 0.406, i % 2 ? 1.43 : -1.534)
    parts['wheel' + i] = hub
    body.add(hub)
    wheels.push(hub)
  }
  fit('bmw', parts, 0x0a0d13)
  return wheels
}
export { lengths }
export const lineup = [
  [-11, 0xffffff, 'mini'],
  [-8.56, 0xe9edf1, 'ford'],
  [-2.49, 0xffffff, 'audi'],
  [5.4, 0xffffff, 'evoque'],
  [8.2, 0xffffff, 'hatch'],
  [11, 0xffffff, 'minivan'],
]
// Number plate heights and depths, front then rear.
export const plates = {
  mini: ['K812 MCF', 0.42, -1.56, 0.36, 1.56],
  porsche: ['FLA 746T', 0.39, -2.17, 0.428, 2.17],
  evoque: ['LV64 CJD', 0.54, -2.196, 0.72, 2.196],
  defender: ['LT21 JBX', 0.45, -2.519, 0.45, 2.222],
  ford: ['LB13 KTX', 0.4, -2.172, 0.665, 2.058],
  audi: ['LT51 EWV', 0.415, -2.238, 0.735, 2.166],
  compact: ['LG17 OAF', 0.41, -1.806, 0.42, 1.792],
  hatch: ['LR65 VBN', 0.4, -1.985, 0.5, 1.992],
  minivan: ['LD19 HYU', 0.42, -2.245, 0.69, 2.148],
}
export function number(text, background) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 110
  const p = canvas.getContext('2d')
  p.fillStyle = background
  p.fillRect(0, 0, 512, 110)
  p.strokeStyle = '#1a1a1a'
  p.lineWidth = 3
  p.strokeRect(4, 4, 504, 102)
  p.fillStyle = '#121212'
  p.font = 'bold 92px "Arial Narrow",Arial'
  p.textAlign = 'center'
  p.textBaseline = 'middle'
  p.fillText(text, 256, 59, 470)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.Mesh(
    new T.PlaneGeometry(0.52, 0.111),
    new T.MeshStandardMaterial({ map, roughness: 0.45 }),
  )
}
export function attachPlates(body, model, registration = plates[model][0]) {
  const [, low, nose, high, tail] = plates[model]
  const front = number(registration, '#f4f4ee')
  const back = number(registration, '#f3bd1b')
  front.position.set(0, low, nose)
  front.rotation.y = pi
  back.position.set(0, high, tail)
  body.add(front, back)
}

export function neighbours(scene, solid, contact) {
  for (const [x, color, model] of lineup) {
    const body = new T.Group()
    fit(model, { body }, color)
    attachPlates(body, model)
    body.position.set(x, 0, 16)
    if (x === -2.49 || x === 5.4 || x === 8.2) body.rotation.y = pi
    scene.add(body)
    solid(x, 16, 2.04, lengths[model])
    contact(x, 0.012, 16, 3.5, lengths[model] * 1.43)
  }
}
