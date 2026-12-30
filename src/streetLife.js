import * as T from 'three'
import { fit } from './motors.js'
import { overlaps } from './busRoute.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { unzip } from './unzip.js'
import flowers from '../assets/surfaces/gazania.glb.gz'
import alpha from '../assets/surfaces/gazania-alpha.webp'
import colour from '../assets/surfaces/gazania.webp'

let blooms
export async function loadFlowers() {
  const [gltf, map, alphaMap] = await Promise.all([
    unzip(flowers).then((data) => new GLTFLoader().parseAsync(data, '')),
    new T.TextureLoader().loadAsync(colour),
    new T.TextureLoader().loadAsync(alpha),
  ])
  map.colorSpace = T.SRGBColorSpace
  alphaMap.flipY = false
  map.flipY = false
  map.anisotropy = 4
  const mat = new T.MeshStandardMaterial({
    map,
    alphaMap,
    alphaTest: 0.47,
    side: T.DoubleSide,
    roughness: 0.8,
  })
  blooms = gltf.scene.children.map((o) => {
    const geometry = o.geometry.clone()
    geometry.scale(...o.scale.toArray())
    geometry.applyQuaternion(o.quaternion)
    geometry.computeBoundingBox()
    const bounds = geometry.boundingBox
    geometry.translate(
      -(bounds.min.x + bounds.max.x) / 2,
      -bounds.min.y,
      -(bounds.min.z + bounds.max.z) / 2,
    )
    return { geometry, mat, h: bounds.max.y - bounds.min.y }
  })
}

export function gazanias(scene, x, z) {
  const dummy = new T.Object3D()
  for (let j = 0; j < blooms.length; j++) {
    const { geometry, mat, h } = blooms[j]
    const patch = new T.InstancedMesh(geometry, mat, 9)
    for (let k = 0; k < 9; k++) {
      const i = k * 8 + j
      const u = ((i % 12) - 5.5) * 0.232,
        v = (Math.floor(i / 12) - 2.5) * 0.31
      dummy.position.set(x + u + 0.041 * Math.cos(i * 8), 0.49, z + v + 0.05 * Math.sin(i * 5))
      dummy.scale.setScalar((0.23 + 0.06 * Math.sin(i * 3.72) + 0.13 * (1 - Math.abs(v))) / h)
      dummy.rotation.y = i * 2.4
      dummy.updateMatrix()
      patch.setMatrixAt(k, dummy.matrix)
    }
    patch.receiveShadow = true
    scene.add(patch)
  }
}

export function streetFixtures({ box, sign, solid, cyl, texture, form, plane }) {
  // Garden fences, planters, steps, and the previously inaccessible terraces.
  solid(-7, 62, 42.62, 15.9, 15)
  for (const x of [-28.9, 13.85]) for (const z of [70.9, 100.93]) solid(x, z, 0.091, 0.091, 2.91)
  solid(15.58, 6, 0.49, 12, 0.9)
  solid(5.98, -23.42, 1.7, 0.17, 2.32)
  for (let i = -3; i <= 3; i++) {
    solid(-5.75 + i * 6, 54.53, 1.59, 0.31, 2.48)
    solid(-5.45 + i * 6, 69.85, 1.59, 0.34, 2.48)
    solid(-8 + i * 6, 70.45, 3.65, 0.79, 0.8)
    solid(-8.12 + i * 6, 54.4, 2.79, 0.79, 14)
  }
  for (const x of [-18.35, 3.35]) for (const z of [84, 100]) solid(x, z, 18.82, 0.33, 1.12)
  for (const x of [-27.7, 12.7]) for (const z of [87, 97]) solid(x, z, 0.76, 5.7, 0.9)
  for (const x of [-20, 5]) for (const z of [90, 94]) solid(x, z + Math.sign(z - 92) * 0.35, 2.43, 1.27, 1)
  for (const x of [-41.12, 26.12]) for (const z of [54, 69, 83, 99, 110]) solid(x, z, 0.17, 0.17, 4)
  for (const x of [-22, -14, -1, 7]) for (const z of [85.1, 98.9]) solid(x, z, 4.4, 0.88, 0.5)
  // Raised octagonal bandstand.
  for (let j = -3; j <= 3; j++) solid(-7.5, 92 + j, 2 * Math.sqrt(14 - j * j), 1, 4)
  for (const x of [-35, 20])
    for (const z of [65, 92]) for (let k = -4; k <= 4; k++) box(x + k, 0.014, z, 0.5, 0.01, 1.93, 0xfff9e8)
  const speed = texture(256, 256, (c) => {
    c.fillStyle = '#bd1127'
    c.beginPath()
    c.arc(128, 128, 126, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#fff'
    c.beginPath()
    c.arc(128, 128, 103, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#161616'
    c.font = 'bold 140px Arial'
    c.textAlign = 'center'
    c.fillText('20', 128, 178)
  })
  for (const [x, z, a] of [
    [-29.3, 57, Math.PI],
    [14.37, 68, 0],
    [-40.6, 96, Math.PI],
    [25.65, 86, 0],
    [-22, 71.4, Math.PI / 2],
    [6, 82.5, -Math.PI / 2],
  ]) {
    solid(x, z, 0.09, 0.09, 3.2)
    cyl(x, 1.56, z, 0.083, 3.12, 0x52606a)
    form(plane, x, 2.81, z, 0.79, 0.79, 1, speed, a)
    form(plane, x, 2.81, z, 0.79, 0.79, 1, speed, a + Math.PI)
    for (const rot of [a, a + Math.PI]) sign('ZONE', x, 2.25, z, 0.73, 0.24, '#f8f8ef', '#202024', rot)
  }
}

function circuit(l, r, t, b, reverse) {
  const nodes = []
  for (const [x, z, start] of [
    [r - 7, t + 7, -1],
    [r - 7, b - 7, 0],
    [l + 7, b - 7, 1],
    [l + 7, t + 7, 2],
  ]) {
    for (let i = 0; i <= 8; i++) {
      const angle = (Math.PI / 2) * (start + i / 8)
      nodes.push(new T.Vector3(x + 7 * Math.cos(angle), 0, z + 7 * Math.sin(angle)))
    }
  }
  const path = new T.CatmullRomCurve3(reverse ? nodes.reverse() : nodes, true)
  path.arcLengthDivisions = 900
  return path
}
export function roadTraffic(scene, space, bus, texture) {
  const routes = [circuit(-32.6, 17.6, 44.45, 104.55, true), circuit(-37.4, 22.4, 74.6, 109.45, false)]
  const shadow = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#130c08bd')
    g.addColorStop(0.65, '#130c0877')
    g.addColorStop(1, '#130c0800')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  shadow.depthWrite = false
  const cars = ['compact', 'audi', 'ford', 'hatch', 'minivan', 'ford', 'compact'].map((model, i) => {
    const body = new T.Group(),
      route = routes[i % 2]
    fit(model, { body }, [0x2f526e, 0xbcbcbc, 0x8b2728, 0xfff9e7, 0x3c414f, 0x356d75, 0xaa823a][i])
    body.traverse((o) => {
      o.castShadow = false
    })
    const pad = new T.Mesh(new T.PlaneGeometry(3.8, 6.15), shadow)
    pad.rotation.x = -Math.PI / 2
    pad.position.y = 0.024
    body.add(pad)
    scene.add(body)
    const total = route.getLength()
    function pose(d) {
      const u = (d / total) % 1
      const { x, z } = route.getPointAt(u),
        dir = route.getTangentAt(u)
      return { x, z, dx: dir.x, dz: dir.z }
    }
    const d = (i % 2 ? 0.11 + Math.floor(i / 2) / 3 : 0.06 + i / 8) * total
    return { body, d, speed: 0, cruise: 5.3 + i * 0.13, pose, ...pose(d) }
  })
  function touches(b, x, z, length, width) {
    const u = x - b.x,
      v = z - b.z
    return Math.abs(u * b.dx + v * b.dz) < length && Math.abs(u * b.dz - v * b.dx) < width
  }
  const blocked = space.blocked
  space.blocked = (x, z) => blocked(x, z) || cars.some((c) => touches(c, x, z, 2.56, 1.34))
  const busHit = bus.hitsCar
  bus.hitsCar = (x, z, a) =>
    busHit(x, z, a) ||
    cars.some((c) =>
      touches(
        c,
        x,
        z,
        2.35 + 2.53 * Math.abs(Math.sin(a) * c.dx + Math.cos(a) * c.dz) + 1,
        2.03 + 2.48 * Math.abs(Math.cos(a) * c.dx - Math.sin(a) * c.dz),
      ),
    )
  function step(dt, p, vehicle) {
    for (const c of cars) {
      const ahead = c.pose(c.d + 1.2 + c.speed * 0.36)
      const yieldTo = (t) => touches(ahead, t.x, t.z, 2.92, 1.59)
      const brake =
        (p && yieldTo(p)) ||
        space.moving.some(yieldTo) ||
        (vehicle && touches(ahead, vehicle.position.x, vehicle.position.z, 5.1, 3.2)) ||
        overlaps(bus.route.pose, ahead.x, ahead.z, Math.atan2(ahead.dx, ahead.dz), 2.36, 1.08) ||
        cars.some((o) => o !== c && touches(ahead, o.x, o.z, 4.9, 2.16))
      c.speed = brake ? Math.max(0, c.speed - 11 * dt) : Math.min(c.cruise, c.speed + 2.5 * dt)
      // Also test the next footprint when someone steps in from the side.
      const next = c.pose(c.d + c.speed * dt)
      const hit = (person) => touches(next, person.x, person.z, 2.56, 1.34)
      if ((p && hit(p)) || space.moving.some(hit)) c.speed = 0
      else {
        c.d += c.speed * dt
        Object.assign(c, next)
      }
      c.body.position.set(c.x, 0, c.z)
      c.body.rotation.y = Math.atan2(-c.dx, -c.dz)
    }
  }
  return { cars, step }
}
