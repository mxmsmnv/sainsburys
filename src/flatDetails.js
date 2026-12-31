import { familyBathroom } from './bathrooms.js'
import { domestic } from './domestic.js'
import { looseShape } from './greengrocer.js'
import { shots } from './shots.js'
import { airCon } from './comfort.js'
import { television } from './television.js'
import { radio } from './radio.js'
import { programme } from './ambience.js'
import { thermostat } from './thermostat.js'
import { refrigerator } from './fridge.js'
import { fit } from './motors.js'
import { pocketDoor } from './pocketDoor.js'
import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { adult } from './avatar.js'
import { mobile } from './mobile.js'

export function flatDetails({
  scene,
  avatar,
  box,
  soft,
  oval,
  cyl,
  solid,
  contact,
  surface,
  put,
  flat,
  marble,
  walnut,
  brass,
  plaster,
  warm,
  finishes,
  texture,
  plant,
  walls,
  parquet,
  toggleLights,
  stand,
}) {
  const pi = Math.PI,
    chalk = 0xfff8e9,
    ink = 0x202327,
    green = 0x24483e
  const ring = new T.TorusGeometry(0.042, 0.006, 6, 14)
  const actions = [],
    motions = [],
    passages = []
  const action = (x, z, name, label, run, range = 1.55, available) =>
    actions.push({ x, z, name, label, run, range, available })
  const board = new T.BoxGeometry(),
    paints = new Map()
  function panel(group, x, y, z, w, h, d, finish) {
    if (!finish.isMaterial && !paints.has(finish))
      paints.set(finish, new T.MeshStandardMaterial({ color: finish }))
    const m = new T.Mesh(board, finish.isMaterial ? finish : paints.get(finish))
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    group.add(m)
    return m
  }
  // Pocket doors leave the clear width of the bedroom and bathroom usable.
  function partition(x, z, w, d) {
    box(x, 1.54, z, w, 3.08, d, plaster)
    box(x, 0.084, z, w + 0.036, 0.168, d + 0.036, chalk)
    box(x, 2.994, z, w + 0.05, 0.16, d + 0.05, chalk)
    solid(x, z, w, d)
  }
  partition(-2.37, -2.305, 0.126, 3.39)
  function opening(left, right, x, z) {
    for (const [a, b] of [
      [left, x - 0.52],
      [x + 0.52, right],
    ])
      partition((a + b) / 2, z, b - a, 0.16)
    box(x, 2.693, z, 1.04, 0.776, 0.16, plaster)
    for (const edge of [-1, 1]) box(x + edge * 0.525, 1.157, z, 0.065, 2.314, 0.21, chalk)
    box(x, 2.32, z, 1.16, 0.08, 0.21, chalk)
  }
  opening(-5, -0.94, -2.985, -0.61)
  opening(-5, -0.6, -2.94, 4.09)
  opening(0.6, 5, 3.07, 4.09)
  partition(2.97, -0.61, 4.06, 0.13)
  box(0, 2.72, -0.61, 1.89, 0.72, 0.13, plaster)
  for (const s of [-1, 1]) box(0.94 * s, 1.16, -0.61, 0.068, 2.33, 0.204, chalk)
  box(0, 2.34, -0.61, 1.96, 0.086, 0.204, chalk)
  // The sitting room has its own entrance from the hall, clear of the sofa.
  partition(1.14, 2.68, 0.132, 2.64)
  partition(1.14, -0.38, 0.132, 0.46)
  box(1.14, 2.717, 0.605, 0.132, 0.726, 1.52, plaster)
  for (const z of [-0.15, 1.36]) box(1.14, 1.182, z, 0.216, 2.364, 0.073, chalk)
  box(1.14, 2.343, 0.605, 0.216, 0.086, 1.61, chalk)
  const doorKit = { scene, walls, panel, action, motions, passages, walnut, brass, green }
  for (const [x, z, name] of [
    [-2.985, -0.61, 'Guest bedroom'],
    [-2.94, 4.09, 'Library'],
    [3.07, 4.09, 'Laundry room'],
    [3.34, -1.81, 'Bathroom'],
  ]) {
    const across = name !== 'Bathroom'
    if (!across) {
      partition(x, -3.16, 0.126, 1.68)
      partition(x, -0.985, 0.126, 0.75)
      box(x, 2.693, z, 0.126, 0.776, 1.08, plaster)
      for (const sign of [-1, 1]) box(x, 1.157, z + sign * 0.525, 0.174, 2.314, 0.065, chalk)
    }
    pocketDoor(doorKit, x, z, name, across)
  }
  // Real planar reflection with an avatar present only during the mirror pass.
  const mirror = new Reflector(new T.CircleGeometry(0.5, 60), {
    color: 0x858483,
    textureWidth: mobile ? 256 : 512,
    textureHeight: mobile ? 256 : 512,
    multisample: 0,
    clipBias: 0.002,
  })
  mirror.scale.set(0.933, 1.133, 1)
  mirror.position.set(0.958, 1.74, 2.66)
  mirror.rotation.y = -pi / 2
  const player = adult(scene, avatar)
  player.root.visible = false
  // A mirror only works for a viewer standing on its own floor and on its silvered side.
  function silver(glass, inFront, y = 0) {
    const reflect = glass.onBeforeRender
    glass.onBeforeRender = function (renderer, world, cam, ...args) {
      if (player.root.visible || cam.position.y < y || cam.position.y > y + 3 || !inFront(cam.position)) return
      player.root.position.set(cam.position.x, y, cam.position.z)
      player.root.rotation.y = cam.rotation.y
      player.root.visible = true
      player.pose(0.016, 0, 0)
      try {
        reflect.call(this, renderer, world, cam, ...args)
      } finally {
        player.root.visible = false
      }
    }
  }
  silver(mirror, (p) => p.x <= 0.95)
  familyBathroom({ scene, box, soft, oval, cyl, put, solid, contact, stand, surface, marble, walnut, brass, warm, action, motions, silver })
  scene.add(mirror)
  // Each sash has its own catch and travel. The sill remains a solid boundary.
  for (const s of [-1, 1]) for (const z of [-2.035, 2.035]) {
    const sash = new T.Group()
    scene.add(sash)
    sash.position.set(4.963 * s, 0, z)
    for (let j = -3; j <= 3; j++)
      panel(sash, 0, 1.112, j * 0.369, 0.069, 1.036, j % 3 ? 0.029 : 0.107, chalk)
    for (let j = 0; j <= 2; j++)
      panel(sash, 0, 0.618 + j * 0.504, 0, 0.069, j === 1 ? 0.041 : 0.078, 2.3, chalk)
    for (const end of [-1, 1]) {
      panel(sash, -s * 0.05, 1.622, end * 0.065, 0.048, 0.047, 0.026, brass)
    }
    panel(sash, -s * 0.078, 1.622, 0, 0.016, 0.024, 0.16, brass)
    let raised = false
    action(4.9 * s, z, 'Window', () => raised ? 'Close window' : 'Open window',
      () => { raised = !raised }, 1.35)
    motions.push(dt => { sash.position.y = T.MathUtils.damp(sash.position.y, raised ? 0.84 : 0, 8, dt) })
  }
  // Woven curtains with gathered pleats and flared hems.
  const fabric = surface(256, 256, (c, w, h) => {
    c.fillStyle = '#cbbba4'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 256; i += 3) {
      c.fillStyle = '#62402a22'
      c.fillRect(i, 0, 1, h)
      c.fillStyle = '#ffefdb55'
      c.fillRect(0, i, w, 1)
    }
  })
  fabric.side = T.DoubleSide
  fabric.bumpMap = fabric.map
  fabric.bumpScale = 0.003
  function curtains(s, z, y = 0) {
      for (const edge of [-1, 1]) {
        const cloth = new T.PlaneGeometry(1, 1, 56, 12),
          p = cloth.attributes.position
        for (let i = 0; i < p.count; i++) {
          const u = p.getX(i) + 0.5,
            v = p.getY(i) + 0.5
          const wave = Math.cos(14 * pi * u + 0.39 * Math.sin(v * 5))
          p.setXYZ(
            i,
            s * (4.77 + 0.061 * wave - 0.046 * (1 - v)),
            y + 0.052 + v * 2.802 + 0.016 * wave,
            z + edge * (0.897 + 0.124 * v + u * (0.63 - 0.17 * v)),
          )
        }
        cloth.computeVertexNormals()
        scene.add(new T.Mesh(cloth, fabric))
        for (let i = 0; i < 7; i++) put(ring, s * 4.8, 2.89, z + edge * (1.049 + i * 0.067), 1, 1, 1, brass)
      }
  }
  for (const s of [-1, 1]) for (const z of [-2.035, 2.035]) if (s < 0 || z > 0) curtains(s, z)
  // Cased shelves with hinged fronts. Leave pantry stock visible behind the panels.
  const pantry = [['r0', 'r7'], ['r81', 'r82', 'r85', 'r88', 'r81'], ['r5', 'r2'], ['r75', 'r22'], ['r8', 'r9', 'r10', 'r20'], ['r35', 'r39'], ['r82', 'r81', 'r88', 'r85', 'r82'], ['r6', 'r3'], ['r89', 'r44', 'r53'], ['r23', 'r25']]
  const size = (key) => shots.find((shot) => shot[0] === key).slice(5, 8).map((mm) => mm / 1000)
  function cabinet(x, z, width, bottom, h, name, finish, direction = 1) {
    const back = z - direction * 0.365
    box(x, bottom + h / 2, back, width, h, 0.035, walnut)
    for (const s of [-1, 1])
      box(x + s * (width / 2 - 0.016), bottom + h / 2, z - direction * 0.18, 0.033, h, 0.372, finish)
    const packs = new T.Group()
    packs.visible = false
    scene.add(packs)
    const rows = h > 1.4 ? 4 : 2
    for (let j = 0; j <= rows; j++) {
      const y = bottom + 0.019 + ((h - 0.038) * j) / rows
      box(x, y, z - direction * 0.18, width, 0.038, 0.36, finish)
      if (j === rows) break
      for (let i = 0; i < 3; i++) {
        const u = x + (i - 1) * width * 0.253,
          v = z - direction * 0.16
        const c = [0xe5b055, 0x426459, 0xbb5d3d, 0xe8dfbb][(i + j) % 4]
        if (name === 'Wardrobe') {
          for (let k = 0; k < 3; k++)
            soft(u, y + 0.067 + k * 0.086, v, width * 0.245, 0.09, 0.247, k % 2 ? c : chalk)
        }
      }
      // Real packs from the shop, front to the room, with a second one behind.
      if (name !== 'Wardrobe') {
        const row = pantry[(Math.round(x / 0.643) + 3 + j * 4) % pantry.length]
        let u = x - row.reduce((sum, key) => sum + size(key)[0] + 0.012, -0.012) / 2
        for (const key of row) {
          const [pw, ph, pd] = size(key)
          for (const v of [-0.07, -0.08 - pd]) {
            if (v - pd < -0.34) continue
            const pack = new T.Mesh(looseShape(key).geometry, looseShape(key).material)
            pack.scale.set(pw, ph, pd)
            pack.position.set(u + pw / 2, y + 0.019 + ph / 2, z + v - pd / 2)
            pack.rotation.y = 0.05 * Math.sin(u * 40 + v * 9)
            packs.add(pack)
          }
          u += pw + 0.012
        }
      }
    }
    const door = new T.Group()
    scene.add(door)
    const sign = name === 'Wardrobe' ? (x < -1.6 ? -1 : 1) : x < 0 ? -1 : 1
    door.position.set(x + (sign * width) / 2, bottom, z)
    panel(door, (-sign * width) / 2, h / 2, 0, width - 0.008, h, 0.048, finish)
    panel(door, -sign * (width - 0.077), h * 0.46, direction * 0.044, 0.025, h * 0.33, 0.042, brass)
    let open = false
    motions.push((dt) => {
      door.rotation.y = T.MathUtils.damp(door.rotation.y, open ? direction * sign * 1.55 : 0, 8, dt)
      packs.visible = Math.abs(door.rotation.y) > 0.01
    })
    action(
      x,
      z,
      name,
      () => (open ? 'Close' : 'Open'),
      () => {
        open = !open
      },
      1.6,
    )
  }
  for (const i of [-3, -2, -1, 1, 2, 3]) cabinet(i * 0.643, -3.548, 0.636, 1.674, 1.015, 'Cupboard', walnut)
  const cooling = thermostat({ scene, box, soft, texture, flat, put, action, motions })
  const stockFridge = refrigerator({
    scene,
    walls,
    box,
    soft,
    oval,
    cyl,
    put,
    flat,
    surface,
    texture,
    action,
    motions,
    solid,
    panel,
  })
  solid(-1.612, 3.7, 1.33, 0.569)
  box(-1.612, 1.286, 3.897, 1.33, 2.576, 0.18, walnut)
  for (const x of [-1.94, -1.284]) cabinet(x, 3.442, 0.656, 0.064, 2.522, 'Wardrobe', walnut, -1)
  // Pocket of light over the reading chair and a walnut media unit.
  solid(4.3, 0.5, 0.86, 0.9)
  contact(4.3, 0.5, 1.4, 1.5)
  stand('lounge', 4.28, 0, 0.5, -1.95)
  stand('media', 2.96, 0, -0.31)
  solid(2.96, -0.32, 2.14, 0.46)
  stand('vase', 2.08, 0.591, -0.33)
  stand('aloe', 3.82, 0.591, -0.31, 1)
  box(2.96, 1.409, -0.485, 1.892, 1.092, 0.064, ink)
  const tv = television(scene, 2.96, 1.409, -0.445)
  motions.push(tv.update)
  // The set stands on the ground floor. Its sound fades up the stairwell.
  motions.push((dt, player) => player && programme(tv.channel, Math.hypot(player.x - 2.96, (player.y - 1.61) * 1.8, player.z + 0.445)))
  const wireless = radio(scene, -3.95, 0.933, -0.2, brass)
  motions.push(wireless.update)
  action(-3.95, -0.2, 'Radio', wireless.label, wireless.press, 1.7)
  const glow = new T.PointLight(0x80baff, 0, 3.6)
  glow.position.set(2.96, 1.37, 0.31)
  scene.add(glow)
  let daylight = 1
  function spill() {
    glow.intensity = tv.on ? 0.25 + 3.65 * (1 - daylight) : 0
  }
  const { switches, rear } = domestic({
    walnut,
    warm,
    plant,
    surface,
    fabric,
    scene,
    box,
    soft,
    oval,
    cyl,
    put,
    flat,
    parquet,
    marble,
    brass,
    plaster,
    solid,
    partition,
    action,
    motions,
    texture,
    contact,
    toggleLights,
    stand,
  })
  action(
    2.96,
    -0.445,
    'Television',
    () => (!tv.on ? 'Switch on' : tv.next ? 'Watch ' + tv.next : 'Switch off'),
    () => {
      tv.press()
      spill()
    },
    3.04,
  )
  // A real road below the sill. Reuse the street's asphalt and masonry maps.
  const paving = new T.MeshStandardMaterial({ map: finishes.get(0x55565a).map, color: 0x76797a })
  for (const s of [-1, 1]) {
    const body = new T.Group()
    fit('compact', { body }, s === 1 ? 0x32566e : 0xbe4337)
    scene.add(body)
    body.rotation.y = s === 1 ? 0 : pi
    body.position.set(7.35 * s, -2.715, s * 6)
    motions.push((dt) => {
      body.position.z -= s * 3.6 * dt
      if (s * body.position.z < -43) body.position.z = s * 43
    })
    for (let j = -11; j <= 11; j++) {
      const z = j * 4
      box(8.565 * s, -2.81, z, 4.93, 0.16, 4, paving)
      box(5.585 * s, -2.725, z, 1.07, 0.23, 4, 0xc6bbaa)
      box(11.59 * s, -2.725, z, 1.24, 0.23, 4, 0xc6bbaa)
      for (const d of [-1, 1])
        for (const k of [2.18, 2.31]) box((8.56 + d * k) * s, -2.722, z, 0.045, 0.007, 4, 0xe8b943)
      box(8.56 * s, -2.719, z, 0.085, 0.01, 1.93, chalk)
    }
    for (let i = 0; i < 7; i++) box(8.56 * s, -2.711, 3.8 + i * 0.394, 4.82, 0.01, 0.192, chalk)
    box(5.053 * s, -1.36, 0, 0.12, 2.72, 16, plaster)
    for (const z of [-4.5, 4]) {
      cyl(s * 6, -1.19, z, 0.068, 2.93, ink)
      oval(s * 6, 0.32, z, 0.29, 0.35, 0.29, warm)
    }
  }
  airCon({ scene, stand, texture, put, flat, motions }, cooling, action, [
    [3.07, 2.42, 4.005, pi, [3.0, 3.75]],
    [-2.435, 2.42, -2.0, -pi / 2, [-2.7, -2.0]],
  ])
  return {
    kit: { ...doorKit, partition, curtains, silver, rear, fabric, cooling },
    actions,
    stockFridge,
    lighting(day, on) {
      daylight = day
      spill()
      switches(on)
    },
    clearPath() {
      for (const open of passages) open()
    },
    update(dt, player) {
      for (const move of motions) move(dt, player)
    },
  }
}
