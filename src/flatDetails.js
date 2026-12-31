import { domestic } from './domestic.js'
import { thermostat } from './thermostat.js'
import { refrigerator } from './fridge.js'
import { fit } from './motors.js'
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
  // Pocket doors leave the clear width of the bedroom and WC usable.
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
  for (const [x, z, name] of [
    [-2.985, -0.61, 'Bedroom'],
    [-2.94, 4.09, 'Children’s room'],
    [3.07, 4.09, 'Laundry room'],
    [3.34, -1.81, 'WC'],
  ]) {
    const across = name !== 'WC'
    if (!across) {
      partition(x, -3.16, 0.126, 1.68)
      partition(x, -0.985, 0.126, 0.75)
      box(x, 2.693, z, 0.126, 0.776, 1.08, plaster)
      for (const sign of [-1, 1]) box(x, 1.157, z + sign * 0.525, 0.174, 2.314, 0.065, chalk)
    }
    const door = new T.Group()
    scene.add(door)
    panel(door, 0, 1.14, 0, 0.07, 2.28, 1.006, walnut)
    for (const sign of [-1, 1]) {
      for (const y of [0.6, 1.69]) panel(door, sign * 0.038, y, 0, 0.016, 0.944, 0.81, green)
      panel(door, sign * 0.057, 1.08, 0.383, 0.022, 0.227, 0.042, brass)
    }
    if (across) door.rotation.y = pi / 2
    const wall = { x, z, w: across ? 1.01 : 0.09, d: across ? 0.09 : 1.01 }
    walls.push(wall)
    let open = across,
      amount = Number(open)
    const position = () => {
      door.position.set(across ? x + Math.sign(x) * amount * 1.038 : x, 0, across ? z : z - amount * 1.038)
      wall.x = door.position.x
      wall.z = door.position.z
    }
    position()
    passages.push(() => {
      open = true
      amount = 1
      position()
    })
    const inOpening = p => Math.abs(p.x - x) <= wall.w / 2 + 0.34 && Math.abs(p.z - z) <= wall.d / 2 + 0.34
    motions.push((dt, player) => {
      // Reopen if the player steps through while the door is sliding shut.
      if (!open && amount > 0.01 && inOpening(player)) open = true
      amount = T.MathUtils.damp(amount, Number(open), 11, dt)
      position()
    })
    action(
      x,
      z,
      name,
      () => (open ? 'Close door' : 'Open door'),
      () => { open = !open },
      1.42,
      p => !open || !inOpening(p),
    )
  }
  // Porcelain, travertine and a fluted vanity in the cloakroom.
  const tile = surface(512, 512, (c, w, h) => {
    c.fillStyle = '#c1bbb0'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        c.fillStyle = (i + j) % 2 ? '#ece4d5' : '#52766c'
        c.fillRect(128 * i + 1, 128 * j + 1, 126, 126)
      }
  })
  put(flat, 4.19, 0.009, -2.334, 1.59, 3.33, 1, tile, 0, -pi / 2)
  box(4.2, 1.01, -3.955, 1.59, 2.02, 0.06, green)
  for (let i = 0; i < 12; i++) box(3.46 + i * 0.132, 1, -3.912, 0.015, 2, 0.018, 0x3b6759)
  solid(4.16, -3.49, 0.57, 0.81)
  soft(4.16, 0.57, -3.773, 0.493, 0.885, 0.233, chalk)
  cyl(4.16, 1.024, -3.77, 0.077, 0.018, brass)
  soft(4.16, 0.197, -3.458, 0.308, 0.391, 0.477, chalk)
  oval(4.16, 0.35, -3.391, 0.515, 0.291, 0.68, chalk)
  oval(4.16, 0.462, -3.391, 0.497, 0.069, 0.673, 0xc0bcad)
  oval(4.16, 0.489, -3.391, 0.507, 0.07, 0.654, chalk)
  contact(4.16, -3.43, 0.99, 1.15)
  solid(4.24, -0.934, 1.056, 0.49)
  box(4.24, 0.567, -0.946, 1.04, 0.556, 0.486, walnut)
  for (let i = 0; i < 28; i++) box(3.743 + i * 0.037, 0.567, -1.191, 0.021, 0.542, 0.019, 0x8d6146)
  box(4.24, 0.856, -0.946, 1.083, 0.042, 0.517, marble)
  oval(4.24, 0.904, -0.982, 0.55, 0.194, 0.344, chalk)
  oval(4.24, 0.974, -0.982, 0.425, 0.04, 0.263, 0xadb5ad)
  cyl(4.24, 1.01, -0.757, 0.037, 0.27, brass)
  cyl(4.24, 1.14, -0.851, 0.039, 0.213, brass, 0, pi / 2)
  box(4.24, 1.76, -0.709, 0.554, 0.741, 0.041, walnut)
  const vanity = new Reflector(new T.PlaneGeometry(0.492, 0.68), {
    textureWidth: 256,
    textureHeight: 320,
    multisample: 0,
    clipBias: 0.002,
  })
  vanity.position.set(4.24, 1.76, -0.735)
  vanity.rotation.y = pi
  scene.add(vanity)
  cyl(3.86, 0.975, -0.963, 0.082, 0.18, green)
  cyl(3.86, 1.084, -0.963, 0.032, 0.047, brass)
  box(3.89, 1.107, -0.963, 0.095, 0.013, 0.016, brass)
  cyl(3.55, 0.77, -3.25, 0.026, 0.31, brass, 0, pi / 2)
  cyl(3.55, 0.77, -3.25, 0.143, 0.134, chalk, 0, pi / 2)
  box(3.62, 0.687, -3.25, 0.01, 0.16, 0.131, chalk)
  box(3.48, 0.77, -3.39, 0.16, 0.035, 0.035, brass)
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
  for (const glass of [mirror, vanity]) {
    const reflect = glass.onBeforeRender
    glass.onBeforeRender = function (renderer, world, cam, ...args) {
      if (
        player.root.visible ||
        (glass === mirror ? cam.position.x > 0.95 : cam.position.x < 3.33 || cam.position.z > -0.73)
      )
        return
      player.root.position.set(cam.position.x, 0, cam.position.z)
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
  for (const s of [-1, 1])
    for (const z of [-2.035, 2.035])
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
            0.052 + v * 2.802 + 0.016 * wave,
            z + edge * (0.897 + 0.124 * v + u * (0.63 - 0.17 * v)),
          )
        }
        cloth.computeVertexNormals()
        scene.add(new T.Mesh(cloth, fabric))
        for (let i = 0; i < 7; i++) put(ring, s * 4.8, 2.89, z + edge * (1.049 + i * 0.067), 1, 1, 1, brass)
      }
  // Cased shelves with hinged fronts. Leave pantry stock visible behind the panels.
  function cabinet(x, z, width, bottom, h, name, finish, direction = 1) {
    const back = z - direction * 0.365
    box(x, bottom + h / 2, back, width, h, 0.035, walnut)
    for (const s of [-1, 1])
      box(x + s * (width / 2 - 0.016), bottom + h / 2, z - direction * 0.18, 0.033, h, 0.372, finish)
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
        } else if (i === 1 || j === 1) {
          cyl(u, y + 0.126, v, 0.124, 0.214, c)
          cyl(u, y + 0.127, v, 0.126, 0.086, chalk)
          cyl(u, y + 0.242, v, 0.121, 0.024, brass)
        } else {
          box(u, y + 0.16, v, 0.134, 0.278, 0.133, c)
          box(u, y + 0.172, v + direction * 0.069, 0.108, 0.099, 0.008, chalk)
          box(u, y + 0.314, v, 0.134, 0.027, 0.082, c)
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
  thermostat({ scene, box, soft, texture, flat, put, action, motions })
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
  const leather = 0xb36740
  solid(4.377, 0.146, 0.836, 0.9)
  contact(4.377, 0.146, 1.49, 1.52)
  soft(4.377, 0.355, 0.146, 0.823, 0.352, 0.919, leather)
  soft(4.677, 0.733, 0.146, 0.216, 0.903, 0.919, leather)
  for (const s of [-1, 1]) soft(4.367, 0.562, 0.146 + s * 0.398, 0.74, 0.396, 0.15, leather)
  soft(4.521, 0.763, 0.146, 0.22, 0.518, 0.548, 0xeadbc4, 0, 0, -0.16)
  box(2.992, 0.361, -0.353, 2.176, 0.441, 0.356, walnut)
  solid(2.992, -0.353, 2.176, 0.356)
  for (const x of [2.29, 2.99, 3.69]) box(x, 0.373, -0.168, 0.675, 0.337, 0.023, 0x754a32)
  box(2.96, 1.409, -0.485, 1.892, 1.092, 0.064, ink)
  const screen = texture(768, 432, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#243855')
    sky.addColorStop(0.55, '#df9e73')
    sky.addColorStop(1, '#6d93a7')
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#ffe3ac'
    c.beginPath()
    c.arc(w * 0.72, h * 0.37, 48, 0, Math.PI * 2)
    c.fill()
    for (let i = 0; i < 65; i++) {
      const height = 33 + Math.abs(Math.sin(15 * i) * 106)
      c.fillStyle = '#20364b'
      c.fillRect(i * 13, 288 - height, 15, height)
      for (let j = 0; j < height - 12; j += 12) {
        c.fillStyle = '#edc483'
        c.fillRect(13 * i + 3, 279 - j, 4, 4)
      }
    }
    c.fillStyle = 'white'
    c.font = 'bold 54px Inter, sans-serif'
    c.fillText('London at dusk', 38, 384)
  })
  const tv = new T.Mesh(new T.PlaneGeometry(1.844, 1.035), screen)
  tv.position.set(2.96, 1.409, -0.445)
  const glow = new T.PointLight(0x80baff, 0, 3.6)
  glow.position.set(2.96, 1.37, 0.31)
  scene.add(tv, glow)
  let daylight = 1
  function spill() {
    glow.intensity = tv.visible ? 0.25 + 3.65 * (1 - daylight) : 0
  }
  const switches = domestic({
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
  })
  action(
    2.96,
    -0.445,
    'Television',
    () => (tv.visible ? 'Switch off' : 'Switch on'),
    () => {
      tv.visible = !tv.visible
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
      if (s * body.position.z < -16) body.position.z = s * 16
    })
    for (let j = -4; j <= 4; j++) {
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
  return {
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
