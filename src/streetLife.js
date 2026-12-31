import * as T from 'three'
import { responseCar } from './responseCars.js'
import { weather, climate } from './seasons.js'
import { signalLimit } from './traffic.js'
import { fillCar } from './riders.js'
import { attachPlates, fit, lengths, wheelRoll } from './motors.js'
import {
  approachLimit,
  large,
  crossingLimit,
  blocksDriver,
  commuter,
  advance,
  intersects,
  x5,
  nearBody,
  busBlocked,
} from './traffic.js'
import { carPark, visitor, visitors } from './carPark.js'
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
    geometry.translate(-(bounds.min.x + bounds.max.x) / 2, -bounds.min.y, -(bounds.min.z + bounds.max.z) / 2)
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

export function streetFixtures({ box, solid }) {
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

}

export function roadTraffic(scene, space, bus, texture, avatar) {
  const shadow = texture(128, 128, (c) => {
    // Darkest between the sills, fading just outside the bodywork.
    c.filter = 'blur(9px)'
    c.fillStyle = '#0b0a0adf'
    c.beginPath()
    c.roundRect(24, 14, 80, 100, 16)
    c.fill()
  })
  shadow.depthWrite = false
  const fleet = ['compact', 'audi', 'ford', 'hatch', 'minivan', 'porsche', 'mini', 'ford', 'ambulance']
  const cars = [...fleet, ...visitors.map((v) => v[0])].map((model, i) => {
    const guest = visitors[i - fleet.length]
    const body = new T.Group()
    fit(model, { body }, [0x2f526e, 0xbcbcbc, 0x8b2728, 0xfff9e7, 0x3c414f, 0x356d75, 0xaa823a,0xf6f7fa,0xf2fc5c][i] ?? guest[1])
    const beacon = !guest && i>=7 ? responseCar(body,i===8,texture) : null
    if (!beacon && !guest && model === 'minivan') {
      const top = new T.Box3().setFromObject(body).max.y
      const taxi = new T.Mesh(new T.BoxGeometry(.54,.18,.18), new T.MeshBasicMaterial({color:0xffb523}))
      taxi.position.set(0,top+.076,-.35)
      body.add(taxi)
      const print = texture(256,80,c=>{
        c.fillStyle='#271e17'
        c.font='900 72px Inter'
        c.textAlign='center'
        c.fillText('TAXI',128,66)
      })
      for(const s of [-1,1]){
        const label = new T.Mesh(new T.PlaneGeometry(.51,.16),print)
        label.position.z = s*.092
        label.rotation.y = s<0 ? Math.PI : 0
        taxi.add(label)
      }
    }
    if (model === 'mini') attachPlates(body, model, 'M353 KLF')
    if (model === 'porsche') attachPlates(body, model, 'RLF 289R')
    if (guest) attachPlates(body, model, guest[2])
    body.traverse((o) => {
      o.castShadow = false
    })
    const pad = new T.Mesh(new T.PlaneGeometry(2.5, lengths[model] + 0.9), shadow)
    pad.rotation.x = -Math.PI / 2
    pad.position.y = 0.024
    body.add(pad)
    scene.add(body)
    body.traverse((o) => {
      if (!o.isMesh || !/privacy|streetglass|audi3/.test(o.userData.finish || '')) return
      o.material = o.material.clone()
      Object.assign(o.material, {
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        metalness: 0.14,
        envMapIntensity: 0.26,
        side: T.FrontSide,
      })
    })
    const cab = fillCar(body, avatar, model, i % 7, i === 7 ? 'police' : i === 8 ? 'paramedic' : null)
    return { body, cab, model, beacon, roll: wheelRoll(body), ...(guest ? visitor(i - fleet.length) : commuter(i, lengths[model],fleet.length)) }
  })
  const park = carPark(cars)
  const blocked = space.blocked
  space.blocked = (x, z) => blocked(x, z) || cars.some((c) => nearBody(c, { x, z }, 0.3))
  bus.speedLimit = (x, z, a, reverse, steering) => {
    const driver = x5(x, z, a)
    return Math.min(
      reverse ? Infinity : signalLimit({...driver,dx:-driver.dx,dz:-driver.dz},bus.route.elapsed),
      crossingLimit(driver, space.moving, reverse),
      approachLimit(driver, [...cars, ...bus.routes.map(r=>large(r.pose))], reverse, steering),
    )
  }
  const busHit = bus.hitsCar
  bus.hitsCar = (x, z, a) => {
    const candidate = x5(x, z, a)
    return (
      busHit(x, z, a) ||
      blocksDriver(candidate, space.moving) ||
      cars.some((c) => intersects(c, candidate, 0.06))
    )
  }
  bus.trafficBlocks = (pose) => busBlocked(cars, pose)
  let courtesy = 0
  function step(dt, p, vehicle) {
    const driver = vehicle && x5(vehicle.position.x, vehicle.position.z, vehicle.rotation.y)
    // Drivers let the player out of the bay for a while, then carry on if the car stays put.
    const inBay = driver && Math.abs(driver.x + 5.4) < 3 && driver.z > 13 && driver.z < 24
    courtesy = inBay ? courtesy + dt : 0
    if (inBay && (driver.z > 16.1 || courtesy % 21 < 9))
      driver.keep = { x: -6.6, z: 21.5, dx: 1, dz: 0, l: 5, w: 1.6 }
    const seconds=bus.route.elapsed
    scene.userData.signals(seconds)
    const grip=1-.14*weather.value.x-.16*weather.value.y-.08*climate.value.z
    advance(cars,dt,bus.routes.map(r=>r.pose),p,driver,space.moving,seconds,grip,park)
    scene.userData.freeBays(park.free())
    const viewer = driver || p || bus.route.pose
    scene.userData.carParkView(viewer)
    for (const c of cars) {
      c.beacon?.(seconds)
      c.roll?.(c.turned || 0)
      c.cab.visible = Math.hypot(viewer.x - c.x, viewer.z - c.z) < 34 && !(c.trip && c.step === 0 && c.wait > 1.5)
      c.body.visible = !(c.trip?.site === 'deck' && c.z < 9)
      c.body.position.set(c.x, 0, c.z)
      c.body.rotation.y = Math.atan2(-c.dx, -c.dz)
    }
  }
  return { cars, step }
}
