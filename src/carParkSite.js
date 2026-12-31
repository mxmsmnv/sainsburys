import { keep } from './release.js'
import * as T from 'three'
import { bays, deck, residents, standing, yard } from './carPark.js'
import { attachPlates, fit } from './motors.js'

// Bays, planting, gate and equipment of the Sloane Street car park.
export function carParkSite({ scene, box, cyl, orb, plant, solid, sign, contact, light, furniture }) {
  const { left, right, top, bottom, gate, lane } = yard
  const pi = Math.PI,
    asphalt = 0x55565a,
    white = 0xfff9e8,
    brick = 0x945336,
    stone = 0xcac5bc,
    iron = 0x222b2c,
    blue = 0x125594,
    glass = 0x3f525d
  const wide = right - left,
    deep = bottom - top,
    cx = (left + right) / 2,
    cz = (top + bottom) / 2
  box(cx, -0.045, cz, wide, 0.09, deep, asphalt)
  box(29.4, -0.045, (gate[0] + gate[1]) / 2, 8.8, 0.09, gate[1] - gate[0], asphalt)
  // Dropped kerb across the pavement, with a line of setts at each side.
  for (const z of [30, 38.8]) box(29.3, 0.004, z, 8.2, 0.012, 0.22, stone)
  box(25.1, 0.004, 34.4, 0.2, 0.012, 8.8, stone)

  // Bay markings and hatched ends.
  for (let i = 0; i <= 8; i++)
    for (const [z, s] of [[top + 0.75, 1], [bottom - 0.75, -1]])
      box(35.7 + i * 3, 0.006, z + s * 2.55, 0.1, 0.008, 5.1, white)
  for (const [z, s] of [[top + 0.75, 1], [bottom - 0.75, -1]]) box(47.7, 0.006, z, 24.1, 0.008, 0.1, white)
  for (const { x, z, north } of bays) {
    box(x, 0.075, z + (north ? -2.62 : 2.62), 1.7, 0.11, 0.2, stone)
    if (x < 38)
      sign('♿', x, 0.014, z, 1.3, 1.3, null, 'white', 0, 'normal', 0.8)
  }
  for (const x of [39, 46.5, 54]) {
    for (const [z, s] of [[lane[0], 1], [lane[1], -1]]) {
      box(x, 0.006, z, 1.7, 0.008, 0.13, white)
      for (const a of [-1, 1]) box(x + s * 0.62, 0.006, z + a * 0.2, 0.72, 0.008, 0.13, white, a * s * 0.62)
    }
  }
  for (let z = lane[1] - 1.3; z < lane[1] + 1.4; z += 0.55) box(27.7, 0.006, z, 0.18, 0.008, 0.34, white)

  // Low walls with copings, hedges behind them and small trees between the bays.
  const wall = (x, z, w, d) => {
    box(x, 0.65, z, w, 1.3, d, brick)
    box(x, 1.34, z, w + 0.1, 0.09, d + 0.1, stone)
    solid(x, z, w, d, 1.4)
  }
  wall(cx, top, wide, 0.3)
  wall(cx, bottom, wide, 0.3)
  wall(right, cz, 0.3, deep)
  for (const z of [gate[0] + 0.55, gate[1] - 0.4]) {
    wall(30.5, z, 6, 0.32)
    for (let k = 0; k < 13; k++)
      orb(27.8 + k * 0.45, 0.5, z + (z < 34 ? 0.45 : -0.45), 0.58, 0.72 + 0.08 * Math.sin(k * 3), 0.5, k % 2 ? 0x345535 : 0x45663a)
    solid(30.5, z + (z < 34 ? 0.45 : -0.45), 5.8, 0.4, 0.9)
    // Gate piers with lamps.
    const pier = z + (z < 34 ? 0.35 : -0.35)
    box(27.45, 1.25, pier, 0.62, 2.5, 0.62, brick)
    box(27.45, 2.55, pier, 0.76, 0.12, 0.76, stone)
    orb(27.45, 2.8, pier, 0.32, 0.36, 0.32, light(0xffe2ad))
    solid(27.45, pier, 0.62, 0.62, 2.6)
  }
  for (const x of [35, 41.7, 47.7, 53.7, 59.9])
    for (const z of [top + 0.8, bottom - 0.8]) {
      if (x > 40 && x < 55 && z > cz) continue
      box(x, 0.08, z, 1, 0.16, 1, stone)
      plant(scene, x, z, 1, 0.52, 0.16)
      solid(x, z, 0.3, 0.3, 3)
    }

  // Height bar over both lanes, with a gantry sign facing the street.
  for (const z of [30.1, 38.7]) {
    cyl(29, 1.62, z, 0.13, 3.24, iron)
    solid(29, z, 0.15, 0.15, 3.3)
  }
  box(29, 3.24, 34.4, 0.14, 0.14, 8.7, iron)
  box(29, 2.68, 34.4, 0.1, 0.18, 8.2, 0xf2c230)
  for (const z of [31, 34.4, 37.8]) box(29, 2.96, z, 0.04, 0.46, 0.04, iron)
  sign('MAX HEADROOM  2.6 m', 28.94, 2.68, 34.4, 2.4, 0.17, null, '#1b1b1b', -pi / 2, 'bold', 0.82)
  box(29, 3.86, 34.4, 0.16, 1.06, 5.4, blue)
  sign('P', 28.9, 3.86, 36.42, 0.9, 0.9, '#ffffff', '#125594', -pi / 2, 'bold', 0.86)
  sign('Car park', 28.9, 4.02, 34, 3.3, 0.56, null, 'white', -pi / 2, 'bold', 0.8)
  sign('Shoppers · 2 hours free', 28.9, 3.56, 34, 3.3, 0.26, null, 'white', -pi / 2, 'normal', 0.8)
  sign('Way out', 29.1, 3.86, 35.6, 2.2, 0.6, null, 'white', pi / 2, 'bold', 0.8)

  // Live board with the number of empty bays.
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  const map = keep(new T.CanvasTexture(canvas))
  map.colorSpace = T.SRGBColorSpace
  const board = new T.Mesh(new T.PlaneGeometry(1.5, 0.75), new T.MeshBasicMaterial({ map }))
  board.position.set(26.82, 2.05, 28.95)
  board.rotation.y = -pi / 2
  scene.add(board)
  box(26.9, 2.05, 28.95, 0.12, 0.85, 1.6, iron)
  cyl(26.92, 0.82, 28.95, 0.1, 1.65, iron)
  solid(26.9, 28.95, 0.2, 1.5, 2.4)
  let shown = -1
  scene.userData.freeBays = (n) => {
    if (n === shown) return
    shown = n
    ctx.fillStyle = '#0d1114'
    ctx.fillRect(0, 0, 256, 128)
    ctx.fillStyle = '#fff'
    ctx.font = '700 40px Inter, sans-serif'
    ctx.textBaseline = 'middle'
    ctx.fillText('Spaces', 14, 66)
    ctx.fillStyle = '#5dff7c'
    ctx.font = '800 76px Inter, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText(String(n), 244, 68)
    ctx.textAlign = 'left'
    map.needsUpdate = true
  }
  scene.userData.freeBays(10)

  // Pay station, charging posts and trolley shelter.
  box(34.35, 0.85, 40.9, 0.42, 1.7, 0.62, blue)
  box(34.35, 1.76, 40.9, 0.52, 0.1, 0.74, iron)
  sign('Pay here', 34.57, 1.5, 40.9, 0.54, 0.16, '#fff', '#125594', pi / 2, 'bold', 0.8)
  box(34.57, 1.16, 40.9, 0.03, 0.24, 0.36, light(0xbfe3ff))
  solid(34.35, 40.9, 0.5, 0.7, 1.8)
  for (const x of [50.7, 56.7]) {
    box(x, 0.68, bottom - 0.42, 0.34, 1.36, 0.24, 0xe9ebec)
    box(x, 1.06, bottom - 0.55, 0.2, 0.16, 0.02, light(0x63e08a))
    sign('Electric cars', x, 0.62, bottom - 0.545, 0.3, 0.1, null, '#1b5e35', pi, 'bold', 0.8)
  }
  for (const [x, z, d] of [[34.6, 27.2, 1], [47.7, top + 0.3, 1], [60, 38, -1], [44.7, bottom - 0.3, -1]]) {
    furniture.lamp(x, z, d)
    solid(x, z, 0.16, 0.16)
  }

  // Terraces close the view on three sides. Back windows look onto the yard.
  const row = (x, z, w, d, i, face) => {
    box(x, 4.14, z, w, 8.28, d, i % 2 ? 0xbb8466 : 0xb7afa1)
    box(x, 8.36, z, w + 0.2, 0.18, d + 0.2, stone)
    for (const y of [1.8, 4.4, 6.9])
      for (const a of [-1.7, 0, 1.7])
        if (face === 'x') box(x - w / 2, y, z + a, 0.14, 1.58, 1.04, glass)
        else box(x + a, y, z + (face * d) / 2, 1.04, 1.58, 0.14, glass)
  }
  for (let i = 0; i < 5; i++) row(36.4 + i * 5.98, 21, 5.96, 5, i, 1)
  for (let i = 0; i < 5; i++) row(36.4 + i * 5.98, 47, 5.96, 4.4, i + 1, -1)
  for (let i = 0; i < 5; i++) row(64.4, 21.5 + i * 5.98, 5, 5.96, i, 'x')
  for (const [z, i] of [[25, 1], [43, 0]])
    for (const y of [1.8, 4.4, 6.9]) for (const a of [-1.5, 0, 1.5]) box(33, y, z + a, 0.14, 1.58, 1.04, glass)

  storeGate({ box, cyl, solid, sign, light })

  const mobile = matchMedia('(pointer: coarse)').matches
  const parked = residents.map(([model, color, plate], i) => {
    const { x, z, dz, l, w } = standing[i]
    const body = new T.Group()
    fit(model, { body }, color)
    attachPlates(body, model, plate)
    body.position.set(x, 0, z)
    body.rotation.y = dz < 0 ? 0 : pi
    scene.add(body)
    solid(x, z, 2 * w, 2 * l)
    contact(x, 0.018, z, 3.5, 2.86 * l)
    return body
  })
  // The far bays are out of sight from most streets, so skip them when nobody is near.
  scene.userData.carParkView = (p) => {
    const near = Math.hypot(p.x - 40, p.z - 34) < (mobile ? 34 : 60)
    for (const body of parked) body.visible = near
  }
}

// Entrance to the covered car park, below the sign beside the store.
function storeGate({ box, cyl, solid, sign, light }) {
  const { front, back } = deck
  const brick = 0x945336,
    stone = 0xcac5bc,
    black = 0x060708,
    blue = 0x125594
  const middle = (deck.in + deck.out) / 2,
    z = (front + back) / 2,
    deep = front - back
  for (const x of [middle - 2.72, middle + 2.72]) {
    box(x, 1.75, z, 0.32, 3.5, deep, brick)
    box(x, 0.35, front + 0.02, 0.4, 0.7, 0.1, 0xf2c230)
    solid(x, z, 0.32, deep, 3.5)
  }
  box(middle, 1.75, front - 0.2, 0.3, 3.5, 0.4, brick)
  box(middle, 0.35, front + 0.02, 0.38, 0.7, 0.1, 0xf2c230)
  box(middle, 0.09, z, 0.44, 0.18, deep, stone)
  solid(middle, z, 0.4, deep, 1)
  box(middle, 3.6, z, 5.9, 0.24, deep + 0.2, 0x3a3f43)
  box(middle, 4.1, front - 0.05, 5.9, 0.86, 0.3, blue)
  box(middle, 4.58, front - 0.05, 6.04, 0.1, 0.4, stone)
  // The ramp drops into the dark.
  box(middle, 1.75, back + 0.2, 5.2, 3.4, 0.03, black)
  box(middle, 0.006, back + 0.9, 5.1, 0.008, 1.4, black)
  box(middle, 0.006, back + 2.2, 5.1, 0.008, 1.2, 0x2a2c2f)
  for (const x of [deck.in, deck.out]) {
    box(x, 3.42, front - 1.1, 0.14, 0.06, 1.5, light(0xfff1d0))
    box(x, 2.72, front + 0.03, 2.2, 0.16, 0.05, 0xf2c230)
    for (const s of [-1, 1]) cyl(x + s * 0.85, 3.1, front + 0.03, 0.018, 0.7, 0x222b2c)
    // Direction arrows on the ramp apron.
    const way = x === deck.in ? -1 : 1
    box(x, 0.006, front + 1.6, 0.13, 0.008, 1.5, 0xfff9e8)
    for (const s of [-1, 1]) box(x + s * 0.18, 0.006, front + 1.6 + way * 0.5, 0.13, 0.008, 0.62, 0xfff9e8, -s * way * 0.6)
  }
  sign('IN', deck.in, 4.1, front + 0.115, 1.5, 0.56, null, 'white', 0, 'bold', 0.9)
  sign('OUT', deck.out, 4.1, front + 0.115, 1.5, 0.56, null, 'white', 0, 'bold', 0.9)
  sign('P', middle, 4.1, front + 0.115, 0.66, 0.66, '#ffffff', '#125594', 0, 'bold', 0.86)
}
