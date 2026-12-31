import { keep } from './release.js'
import * as T from 'three'
import { mobile } from './mobile.js'
import { firstFresh, firstShot, products } from './stock.js'
import { heap, looseShape } from './greengrocer.js'
import { everydayId as sku } from './household.js'
import { clothesHall } from './clothesHall.js'
import { hallBounds } from './hallBounds.js'

// The market hall behind the main shop: served counters along the far wall, freezer chests,
// patisserie, wine, food to go, clothing and the Argos desk. Walk in through the wide opening
// at the end of the chilled aisle.
const pi = Math.PI
const front = -39.2
export const counters = [
  { title: 'Fishmonger', from: -11.7, to: -5.5, tile: '#d8e6ea', base: 0x1d4f66, sign: '#123c50', goods: [['salmon', 1.05], ['cod', 0.95], ['bass', 1.15], ['prawn', 0.9], ['mussel', 0.8], ['salmon', 1.05]] },
  { title: 'Butcher', from: -5.2, to: 0.6, tile: '#f0ece4', base: 0x5b1a20, sign: '#4a141a', goods: [['steak', 1.1], ['cutlet', 0.9], ['sausage', 0.95], ['joint', 1.1], ['chicken', 1.2]] },
  { title: 'Deli & cheese', from: 0.9, to: 6.7, tile: '#e9e2d0', base: 0x2c4a3c, sign: '#1f3a2e', goods: [['cheddar', 0.85], ['stilton', 0.85], ['brie', 0.85], ['salami', 0.85], ['ham', 0.95], ['porkpie', 0.55], ['scotchegg', 0.5]] },
  { title: 'Pizza & rotisserie', from: 7, to: 11.7, tile: '#3b3633', base: 0x2b2a2c, sign: '#c4470c', goods: [['margherita', 1.25], ['pepperoni', 1.25], ['roast', 1.15], ['sausageroll', 0.7]] },
]
export const freshId = (model) => firstFresh + products.slice(firstFresh, firstShot).findIndex((p) => p[8].model === model)

export function foodHall(api, place, shelf) {
  const { box, orb, cyl, form, plane, texture, sign, solid, light, contact, scene, ticket } = api
  const pile = (...a) => heap(place, products, ...a)
  const { left, right, front: south, back, arch } = hallBounds
  const middle = (south + back) / 2,
    deep = south - back
  const coal = 0x26282b,
    oak = 0xad794d,
    steel = 0xb8bcbd,
    black = 0x17181a,
    brass = 0xb98d4a
  const glow = light(0xfff3dc),
    cool = light(0xf6fbff)
  const pane = new T.MeshStandardMaterial({ color: 0xcfe4ea, transparent: true, opacity: 0.16, roughness: 0.06, metalness: 0.2, depthWrite: false })
  const cube = new T.BoxGeometry()

  // Shell. A dark open ceiling with timber rafts sets it apart from the main shop.
  const plaster = 0xe9e3d6
  box(0, 2.4, back - 0.12, 24.3, 4.8, 0.2, plaster)
  for (const s of [-1, 1]) box(s * 12.08, 2.4, middle, 0.2, 4.8, deep, plaster)
  box(0, 4.76, middle, 24.3, 0.16, deep + 0.2, 0x34373a)
  for (let i = 0; i < 6; i++) box(0, 4.55, south - 1.6 - i * 3, 24, 0.26, 0.14, 0x2b2e31)
  for (let i = 0; i < 10; i++) {
    const x = -10.35 + 2.3 * i
    if (Math.abs(x) > 11) continue
    for (let j = 0; j < 5; j++) {
      const z = south - 2.1 - j * 3.4
      box(x, 4.13, z, 0.13, 0.07, 2.5, 0x1f2123)
      box(x, 4.088, z, 0.1, 0.02, 2.44, glow)
      for (const k of [-1, 1]) cyl(x, 4.4, z + k * 1.05, 0.01, 0.52, black)
    }
  }
  // Opening from the main shop, lined in oak.
  const [a0, a1] = arch,
    am = (a0 + a1) / 2
  for (const x of arch) box(x, 1.65, -24, 0.16, 3.3, 0.5, oak)
  box(am, 3.36, -24, a1 - a0 + 0.32, 0.16, 0.5, oak)
  box(am, 3.79, -23.82, a1 - a0 + 0.3, 0.66, 0.1, 0x1f3a2e)
  sign('Market Hall', am, 3.79, -23.76, 3.5, 0.6, '#1f3a2e', '#fff7e6', 0, 'bold', 0.7)
  sign('Checkout & way out', am, 3.79, -24.27, 3.5, 0.6, '#ed6500', 'white', pi, 'bold', 0.56)
  solid((left + a0) / 2, -24, a0 - left, 0.42, 5)
  solid((right + a1) / 2, -24, right - a1, 0.42, 5)

  const slabs = new Map()
  function tiles(tone) {
    if (!slabs.has(tone))
      slabs.set(
        tone,
        texture(512, 256, (c, w, h) => {
          const grout = tone === '#3b3633' ? '#211e1c' : '#b9b5aa'
          c.fillStyle = grout
          c.fillRect(0, 0, w, h)
          for (let r = 0; r < 8; r++)
            for (let k = -1; k < 8; k++) {
              const x = k * 64 + (r % 2) * 32
              c.fillStyle = tone
              c.fillRect(x + 1.5, r * 32 + 1.5, 61, 29)
              c.fillStyle = `rgba(${(k * 7 + r * 5) % 3 ? '255,255,255' : '40,30,20'},${0.05 + (((k + 9) * 13 + r * 7) % 5) * 0.012})`
              c.fillRect(x + 1.5, r * 32 + 1.5, 61, 29)
              c.fillStyle = '#ffffff2e'
              c.fillRect(x + 2, r * 32 + 2, 60, 2)
            }
        }),
      )
    return slabs.get(tone)
  }
  const ice = iceBed()
  const frost = new T.MeshStandardMaterial({ color: 0xeef6f9, roughness: 0.32, flatShading: true })
  const decor = (name, x, y, z, w, h, d, ry = 0, rz = 0, rx = 0) => {
    const s = looseShape(name)
    for (const part of [s, ...(s.extra || [])]) form(part.geometry, x, y, z, w, h, d, part.material, ry, rz, rx)
  }
  const spin = []

  for (const { title, from, to, tile, base, sign: tint, goods } of counters) {
    const w = to - from,
      mid = (from + to) / 2,
      z = front - 0.5
    const fish = title === 'Fishmonger',
      meat = title === 'Butcher',
      deli = title.startsWith('Deli'),
      hot = title.startsWith('Pizza')
    // Cabinet
    box(mid, 0.06, z - 0.03, w - 0.08, 0.12, 0.9, black)
    box(mid, 0.47, z, w, 0.72, 0.96, base)
    for (let i = 0; i < Math.floor(w / 0.15); i++) box(from + 0.075 + i * 0.15, 0.47, front - 0.008, 0.105, 0.68, 0.03, deli ? oak : base)
    box(mid, 0.84, front - 0.02, w + 0.02, 0.05, 0.08, steel)
    form(cube, mid, 0.9, front - 0.46, w - 0.05, 0.05, 0.82, hot ? 0x4a4744 : fish ? 0xd5dcde : 0x2a2b2d, 0, 0, 0.12)
    box(mid, 0.86, z - 0.44, w, 0.3, 0.06, steel)
    if (fish) form(ice, mid, 0.945, front - 0.45, w - 0.12, 0.07, 0.78, frost, 0, 0, 0.12)
    // Glass front, uprights and the shelf customers are served over
    box(mid, 1.05, front + 0.005, w - 0.02, 0.38, 0.012, pane)
    form(cube, mid, 1.355, front - 0.1, w - 0.02, 0.32, 0.012, pane, 0, 0, -0.7)
    box(mid, 1.48, front - 0.42, w - 0.02, 0.018, 0.46, pane)
    box(mid, 1.468, front - 0.215, w, 0.022, 0.03, steel)
    box(mid, 1.45, front - 0.62, w - 0.1, 0.03, 0.05, hot ? light(0xffc47a) : fish ? cool : glow)
    box(mid, 1.475, front - 0.65, w, 0.03, 0.07, 0x55585a)
    const posts = Math.max(2, Math.round(w / 1.5))
    for (let i = 0; i <= posts; i++) {
      const x = from + 0.02 + (i / posts) * (w - 0.04)
      box(x, 1.2, front - 0.64, 0.03, 0.56, 0.03, steel)
      box(x, 1.04, front - 0.002, 0.018, 0.4, 0.022, steel)
    }
    for (const s of [from + 0.02, to - 0.02]) box(s, 1.1, z + 0.06, 0.018, 0.5, 0.8, pane)
    // Goods, each kind in its own bay
    const total = goods.reduce((n, g) => n + g[1], 0)
    let x = from + 0.06
    goods.forEach(([model, share], i) => {
      const bay = (share / total) * (w - 0.12),
        u = x + bay / 2
      x += bay
      const id = freshId(model),
        lift = fish ? 0.035 : hot || meat ? 0.02 : 0.026
      const y = 0.893 + lift
      if (!fish)
        form(cube, u, 0.922 + (deli ? 0.004 : 0), front - 0.45, bay - 0.05, 0.02, 0.76, deli ? (i % 2 ? 0x3c4043 : 0xb98a58) : hot ? 0x6b5a48 : 0xf2efe8, 0, 0, 0.12)
      pile(id, u, y, front - 0.09, 0, bay - 0.1, 0.7, { slope: 0.1206, neat: true })
      ticket(id, u, 0.9, front - 0.022, 0)
      if (i && (fish || meat))
        for (let k = 0; k < 9; k++) {
          const v = 0.06 + k * 0.083
          orb(x - bay + 0.012 * Math.sin(k * 4), 0.925 + v * 0.12 + lift, front - v, 0.055, 0.05, 0.075, k % 3 ? 0x3f7a2e : 0x2f6424)
        }
      if (fish && i % 2 === 0)
        for (let k = 0; k < 3; k++) decor('lemon', u + (k - 1) * 0.17, 1.03, front - 0.77, 0.08, 0.058, 0.058, k * 1.4)
    })
    // Scales and wrapping paper on the serving shelf
    const sx = from + w * 0.36
    box(sx, 1.53, front - 0.44, 0.34, 0.07, 0.3, 0xe4e6e4)
    box(sx, 1.575, front - 0.44, 0.31, 0.014, 0.27, steel)
    box(sx, 1.72, front - 0.57, 0.035, 0.26, 0.035, 0x55585a)
    box(sx, 1.87, front - 0.57, 0.28, 0.13, 0.05, black)
    sign('0.000 kg', sx, 1.87, front - 0.54, 0.25, 0.1, '#0f1c12', '#7df08c', 0, 'bold', 0.62)
    sign('0.000 kg', sx, 1.87, front - 0.6, 0.25, 0.1, '#0f1c12', '#7df08c', pi, 'bold', 0.62)
    // Back wall, worktop and shelf
    form(plane, mid, 1.75, back + 0.012, w, 2.7, 1, wallTile(tiles(tile), w), 0)
    box(mid, 0.44, back + 0.31, w, 0.86, 0.58, 0x9da2a4)
    box(mid, 0.89, back + 0.32, w, 0.05, 0.62, steel)
    if (!hot) {
      box(mid + w * 0.12, 1.86, back + 0.17, w * 0.66, 0.035, 0.3, deli || meat ? oak : steel)
      for (const s of [-1, 1]) box(mid + w * 0.12 + s * w * 0.27, 1.77, back + 0.1, 0.03, 0.16, 0.16, 0x55585a)
    }
    // Hood and name
    box(mid, 3.05, front - 0.45, w, 0.72, 0.26, 0x2a2c2e)
    box(mid, 2.68, front - 0.45, w, 0.04, 0.34, oak)
    box(mid, 2.652, front - 0.45, w - 0.3, 0.014, 0.12, glow)
    sign(title, mid, 3.05, front - 0.314, Math.min(w - 0.4, 4.4), 0.6, tint, '#fff7e6', 0, 'bold', 0.74)
    box(mid, 3.05, front - 0.33, w - 0.02, 0.66, 0.02, Number('0x' + tint.slice(1)))
    for (const s of [-1, 1]) cyl(mid + s * (w / 2 - 0.3), 4, front - 0.45, 0.025, 1.3, black)
    solid(mid, front - 1.42, w + 0.3, 2.8, 1.2)
    contact(mid, 0.006, front + 0.02, w + 0.5, 0.9)

    if (fish) {
      box(from + 1, 0.93, back + 0.33, 0.7, 0.05, 0.42, 0x6d7274)
      cyl(from + 1, 1.12, back + 0.12, 0.03, 0.36, steel)
      box(from + 1, 1.29, back + 0.2, 0.03, 0.03, 0.2, steel)
      box(mid + 0.6, 0.945, back + 0.34, 0.9, 0.05, 0.4, 0xf4f3ec)
      decor('bass', mid + 0.55, 1.0, back + 0.36, 0.4, 0.06, 0.14, 0.2)
      for (let k = 0; k < 4; k++) box(mid - 0.6 + k * 0.42, 1.99, back + 0.17, 0.36, 0.22, 0.24, k % 2 ? 0xe9eef0 : 0x2f6f8c)
      for (let k = 0; k < 7; k++) orb(mid + 1.3 + 0.12 * k, 1.93 + 0.05 * (k % 2), back + 0.17, 0.11, 0.09, 0.09, 0xf0cf3a)
    }
    if (meat || deli) {
      // Rail with butcher's hooks
      cyl(mid + 0.2, 2.45, back + 0.35, 0.03, w * 0.72, steel, pi / 2)
      const n = deli ? 9 : 6
      for (let k = 0; k < n; k++) {
        const u = mid + 0.2 + (k - (n - 1) / 2) * ((w * 0.66) / n)
        cyl(u, 2.36, back + 0.35, 0.008, 0.16, steel)
        const ham = deli ? k % 3 === 1 : k % 2 === 0
        if (ham) decor('ham', u, 2.05, back + 0.35, 0.46, 0.2, 0.22, k, -pi / 2)
        else if (deli) decor('salami', u, 2.05, back + 0.35, 0.44, 0.085, 0.085, k, pi / 2)
        else for (let j = 0; j < 3; j++) decor('sausage', u, 2.22 - j * 0.15, back + 0.35, 0.16, 0.042, 0.042, j, pi / 2 + 0.2 * Math.sin(j * 3 + k))
      }
    }
    if (meat) {
      box(mid - 1.5, 0.98, back + 0.34, 0.75, 0.13, 0.46, 0xb98a58)
      decor('joint', mid - 1.62, 1.11, back + 0.36, 0.26, 0.13, 0.135, 0.3)
      box(mid - 1.25, 1.07, back + 0.4, 0.2, 0.006, 0.075, steel, 0.5)
      box(mid + 1.7, 1.42, back + 0.05, 0.9, 0.05, 0.02, 0x3a3d40)
      for (let k = 0; k < 5; k++) {
        box(mid + 1.38 + k * 0.16, 1.27, back + 0.065, 0.026 + 0.008 * k, 0.24, 0.004, steel)
        box(mid + 1.38 + k * 0.16, 1.45, back + 0.065, 0.024, 0.11, 0.018, black)
      }
    }
    if (deli) {
      for (let k = 0; k < 8; k++) {
        const u = mid - w * 0.17 + k * 0.42
        cyl(u, 1.95, back + 0.17, 0.3, 0.13, [0xe6a93a, 0xd8c9a0, 0x9d2f22, 0xefdca8][k % 4])
        if (k % 3 === 0) cyl(u, 2.07, back + 0.17, 0.26, 0.1, 0xe9c66a)
      }
      // Slicer
      box(mid - 1.7, 0.97, back + 0.34, 0.48, 0.11, 0.36, 0xd9dcda)
      cyl(mid - 1.72, 1.16, back + 0.3, 0.3, 0.02, steel, pi / 2)
      box(mid - 1.52, 1.12, back + 0.36, 0.2, 0.16, 0.24, 0xd9dcda)
      for (let k = 0; k < 4; k++) {
        const u = mid + 0.3 + k * 0.34
        cyl(u, 0.965, back + 0.36, 0.28, 0.1, 0xf4efe2)
        for (let j = 0; j < 26; j++) {
          const r = 0.105 * Math.sqrt((j + 0.5) / 26),
            q = j * 2.4
          orb(u + r * Math.cos(q), 1.022 + 0.012 * (j % 3), back + 0.36 + r * Math.sin(q), 0.036, 0.03, 0.03, [0x5f7a2c, 0x2b2130, 0xb23420, 0x8c9a45][k])
        }
      }
    }
    if (hot) oven(mid - 1.15, w)
  }

  // Domed pizza oven with a live fire, and a rotisserie turning beside it.
  function oven(x) {
    const z = back + 0.62
    const dome = new T.SphereGeometry(0.5, 28, 14, 0, pi * 2, 0, pi / 2)
    form(dome, x, 0.92, z - 0.02, 1.7, 1.9, 1.2, 0xb5512e)
    for (let r = 1; r < 6; r++) {
      const v = r / 6.4
      form(new T.TorusGeometry(0.5, 0.004, 4, 40).rotateX(pi / 2), x, 0.92 + 0.95 * v, z - 0.02, 1.705 * Math.sqrt(1 - v * v), 1, 1.205 * Math.sqrt(1 - v * v), 0x7a3520)
    }
    form(new T.CircleGeometry(0.5, 28, 0, pi), x, 0.96, z + 0.6, 0.86, 0.86, 1, 0x120a07)
    form(new T.TorusGeometry(0.5, 0.075, 8, 28, pi), x, 0.96, z + 0.58, 0.94, 0.96, 1, 0xc9b79c)
    box(x, 0.94, z + 0.62, 1.1, 0.05, 0.24, 0xc9b79c)
    cyl(x, 3.1, z - 0.1, 0.24, 2.6, 0x8d9294)
    const flames = []
    const flame = new T.ConeGeometry(0.5, 1, 9)
    for (let i = 0; i < 6; i++) {
      const m = new T.Mesh(flame, new T.MeshBasicMaterial({ color: i % 2 ? 0xffb13a : 0xff7a1c }))
      m.position.set(x + (i - 2.5) * 0.09, 1.03, z + 0.605 + (i % 2) * 0.006)
      scene.add(m)
      flames.push(m)
    }
    // Rotisserie
    const u = x + 2.05
    box(u, 1.6, back + 0.3, 1.5, 1.36, 0.06, 0x2a2624)
    for (const s of [-1, 1]) box(u + s * 0.77, 1.6, back + 0.55, 0.05, 1.4, 0.56, steel)
    for (const y of [0.94, 2.3]) box(u, y, back + 0.55, 1.58, 0.05, 0.56, steel)
    box(u, 2.24, back + 0.42, 1.4, 0.03, 0.05, light(0xffa23c))
    box(u, 1.6, back + 0.83, 1.5, 1.3, 0.01, pane)
    const roast = looseShape('roast')
    for (let r = 0; r < 3; r++) {
      const g = new T.Group()
      g.position.set(u, 1.18 + r * 0.4, back + 0.56)
      const rod = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1.44, 8).rotateZ(pi / 2), new T.MeshStandardMaterial({ color: 0xc4c6c5, metalness: 0.6, roughness: 0.3 }))
      const birds = new T.InstancedMesh(roast.geometry, roast.material, 4)
      const m = new T.Matrix4()
      for (let i = 0; i < 4; i++) birds.setMatrixAt(i, m.compose(new T.Vector3((i - 1.5) * 0.34, 0, 0), new T.Quaternion(), new T.Vector3(0.29, 0.16, 0.2)))
      g.add(rod, birds)
      scene.add(g)
      spin.push(g)
    }
    spin.flames = flames
  }

  freezers(1.6, -31.6)
  patisserie(4.6, -35.9)
  flowerStand(-2.2, -35.9)
  wine(4.75, -24.42)
  beauty(-3.35, -24.42)
  for (let i = 0; i < 5; i++) chiller(11.55, -26.4 - i * 1.42, i)
  promo(5.4, -27.6, 'crisps')
  promo(2.9, -27.6, 'drinks')
  crates(10.9, -34.6)

  // Double-sided run of chest freezers with sliding glass lids.
  function freezers(x, z) {
    const n = 3,
      wide = 1.95,
      width = n * wide,
      d = 0.98
    for (const s of [-1, 1]) {
      const rot = s > 0 ? 0 : pi,
        c = z + (s * d) / 2
      box(x, 0.07, c, width - 0.06, 0.14, d - 0.1, black)
      box(x, 0.42, z + s * (d - 0.03), width, 0.62, 0.06, 0xf4f5f3)
      box(x, 0.3, z + s * (d + 0.004), width, 0.09, 0.012, 0xed6500)
      box(x, 0.76, z + s * (d - 0.03), width + 0.04, 0.09, 0.11, 0x2f3336)
      box(x, 0.46, c, width - 0.04, 0.03, d - 0.1, 0xdfe9ee)
      const rows = [
        [sku('peas'), sku('berries'), sku('chips')],
        [sku('pizza'), sku('salami'), sku('fish')],
        [sku('vanilla'), sku('strawberry'), sku('lollies')],
      ]
      for (let i = 0; i < n; i++) {
        const u = x + (i - 1) * wide * s
        for (const e of [-1, 1]) box(u + (e * wide) / 2, 0.5, c, 0.05, 0.6, d - 0.06, 0xeef1f1)
        box(u, 0.74, z + s * 0.05, wide - 0.06, 0.012, 0.03, cool)
        const items = rows[(i + (s < 0 ? 1 : 0)) % 3]
        items.forEach((id, j) => {
          const cell = (wide - 0.1) / 3,
            mid = u + s * (j - 1) * cell
          const [, , , , , W, H, D] = products[id].map((v) => (typeof v === 'number' ? v / 1000 : v))
          const upright = products[id][4] === 'tub'
          const deepSize = upright ? D : H,
            tall = upright ? H : D
          const cols = Math.max(1, Math.floor((cell - 0.02) / (W + 0.006))),
            lines = Math.max(1, Math.floor((d - 0.16) / (deepSize + 0.008))),
            up = Math.min(mobile ? 2 : 3, Math.max(1, Math.floor(0.24 / tall)))
          for (let a = 0; a < cols; a++)
            for (let b = 0; b < lines; b++) {
              let lower
              const levels = up - ((a * 3 + b * 5 + j + i) % 4 === 0 ? 1 : 0)
              for (let k = 0; k < Math.max(1, levels); k++) {
                const px = mid + ((a + 0.5) / cols - 0.5) * (cell - 0.02) * s
                const pz = z + s * (0.07 + ((b + 0.5) / lines) * (d - 0.15))
                const y = 0.478 + k * (tall + 0.002)
                const unit = place(id, px, upright ? y : y + D / 2 - H / 2, pz, rot + 0.03 * Math.sin(a * 5 + b * 3 + k), W, H, D, { tilt: upright ? 0 : -pi / 2, back: true })
                if (lower) lower.above = unit
                lower = unit
              }
            }
          ticket(id, mid, 0.76, z + s * (d + 0.028), rot)
        })
        // Two lids, one slid half open
        for (const e of [-1, 1]) {
          const shift = e > 0 ? wide * 0.25 : -wide * 0.25 + (i === 1 ? 0.35 : 0)
          box(u + shift, 0.822 + (e > 0 ? 0.012 : 0), c, wide / 2, 0.01, d - 0.16, pane)
          for (const k of [-1, 1]) box(u + shift + (k * wide) / 4, 0.825 + (e > 0 ? 0.012 : 0), c, 0.022, 0.018, d - 0.16, 0x4c5154)
          box(u + shift + 0.2 * e, 0.842, c + s * 0.2, 0.03, 0.02, 0.22, 0x2f3336)
        }
      }
    }
    for (const e of [-1, 1]) box(x + e * (width / 2 + 0.02), 0.45, z, 0.06, 0.72, 2 * d - 0.04, 0xf4f5f3)
    for (const e of [-1, 1]) cyl(x + e * (width / 2 - 0.5), 3.75, z, 0.016, 1.3, black)
    box(x, 2.86, z, 4.2, 0.56, 0.1, 0x0f4a72)
    for (const s of [-1, 1]) sign('Frozen', x, 2.86, z + s * 0.056, 4.1, 0.5, '#0f4a72', 'white', s > 0 ? 0 : pi, 'bold', 0.8)
    solid(x, z, width + 0.1, 2 * d + 0.06, 0.9)
    contact(x, 0.006, z, width + 0.9, 2 * d + 0.9)
  }

  // Cakes on stands under glass, open on both long sides.
  function patisserie(x, z) {
    box(x, 0.4, z, 2.5, 0.8, 0.86, 0x7a3150)
    for (let i = 0; i < 17; i++) for (const s of [-1, 1]) box(x - 1.2 + i * 0.15, 0.4, z + s * 0.435, 0.1, 0.72, 0.02, 0x8d3f60)
    box(x, 0.06, z, 2.42, 0.12, 0.78, black)
    box(x, 0.825, z, 2.6, 0.05, 1, 0xf2ece2)
    const kinds = ['doughnut', 'cupcake', 'tart', 'eclair']
    for (const s of [-1, 1])
      kinds.forEach((model, i) => {
        const id = freshId(model),
          u = x + s * (i - 1.5) * 0.61
        box(u, 0.862, z + s * 0.25, 0.54, 0.02, 0.42, i % 2 ? 0x2c2d2f : 0xb98a58)
        pile(id, u, 0.873, z + s * 0.44, s > 0 ? 0 : pi, 0.52, 0.4, { neat: true, slope: 0 })
        ticket(id, u, 0.842, z + s * 0.506, s > 0 ? 0 : pi)
      })
    for (const [i, name] of ['berrycake', 'carrotcake', 'berrycake'].entries()) {
      const u = x + (i - 1) * 0.8
      cyl(u, 1.04, z, 0.06, 0.34, 0xf7f3ea)
      cyl(u, 1.215, z, 0.36, 0.018, 0xf7f3ea)
      decor(name, u, 1.27, z, 0.27, 0.1, 0.27, i)
      form(new T.SphereGeometry(0.5, 24, 12, 0, pi * 2, 0, pi / 2), u, 1.224, z, 0.35, 0.42, 0.35, pane)
      orb(u, 1.445, z, 0.035, 0.035, 0.035, brass)
    }
    for (const e of [-1, 1]) box(x + e * 1.24, 1.55, z, 0.04, 1.42, 0.04, brass)
    box(x, 2.32, z, 2.6, 0.4, 0.08, 0x7a3150)
    for (const s of [-1, 1]) sign('Pâtisserie', x, 2.32, z + s * 0.046, 2.5, 0.36, '#7a3150', '#fff1e6', s > 0 ? 0 : pi, 'bold', 0.78)
    solid(x, z, 2.62, 1.02, 1.1)
    contact(x, 0.006, z, 3.3, 1.8)
  }

  function flowerStand(x, z) {
    const zinc = new T.CylinderGeometry(0.5, 0.39, 1, 20, 1, true),
      pail = new T.MeshStandardMaterial({ color: 0xa9b0b2, metalness: 0.75, roughness: 0.42, side: T.DoubleSide })
    const kinds = ['tulips', 'roses', 'sunflowers']
    for (let row = 0; row < 3; row++) {
      const y = [0.3, 0.6, 0.3][row],
        v = z + (row - 1) * 0.46
      box(x, y / 2, v, 2.2, y, 0.44, 0x8a6540)
      box(x, y + 0.01, v, 2.24, 0.025, 0.47, 0xb08a5c)
      for (let i = 0; i < 6; i++) {
        const u = x + (i - 2.5) * 0.35,
          id = sku(kinds[(i + row) % 3])
        form(zinc, u, y + 0.15, v, 0.26, 0.27, 0.26, pail)
        cyl(u, y + 0.04, v, 0.2, 0.03, 0x5e6668)
        place(id, u, y + 0.06, v, i * 1.3 + row, 0.27, 0.48, 0.27)
        if (row !== 1 && i % 2 === 0) ticket(id, u + 0.17, y - 0.06, v + (row ? 0.236 : -0.236), row ? 0 : pi)
      }
    }
    for (const e of [-1, 1]) box(x + e * 1.12, 1.1, z, 0.05, 2.2, 0.05, 0x8a6540)
    // Striped awning
    for (let i = 0; i < 12; i++) {
      const u = x + (i - 5.5) * 0.2
      for (const s of [-1, 1]) form(cube, u, 2.22, z + s * 0.34, 0.2, 0.02, 0.76, i % 2 ? 0xf6efe0 : 0x2f6b4a, 0, 0, s * 0.36)
    }
    for (const s of [-1, 1]) {
      box(x, 2, z + s * 0.72, 2.4, 0.22, 0.02, 0xf6efe0)
      sign('Fresh flowers', x, 2, z + s * 0.734, 2.2, 0.2, '#f6efe0', '#1f4a34', s > 0 ? 0 : pi, 'bold', 0.8)
    }
    solid(x, z, 2.3, 1.45, 1.2)
    contact(x, 0.006, z, 3, 2.2)
  }

  // Oak wine shelving against the partition.
  function wine(x, z) {
    const width = 5.2,
      kinds = ['claret', 'sauvignon', 'champagne', 'gin', 'whisky']
    box(x, 1.2, z - 0.02, width, 2.4, 0.04, 0x5f3d26)
    for (let i = 0; i <= 5; i++) box(x + (i - 2.5) * (width / 5), 1.2, z - 0.22, 0.05, 2.4, 0.42, 0x7c5233)
    box(x, 2.62, z - 0.2, width + 0.1, 0.46, 0.44, 0x3a1220)
    sign('Beers, wines & spirits', x, 2.62, z - 0.43, 4.6, 0.4, '#3a1220', '#f6e7cf', pi, 'bold', 0.74)
    for (let row = 0; row < 5; row++) {
      const y = 0.12 + row * 0.46
      box(x, y - 0.02, z - 0.23, width, 0.04, 0.42, 0x8f623d)
      box(x, y + 0.02, z - 0.44, width, 0.035, 0.012, 0x3a2516)
      if (row) box(x, y - 0.045, z - 0.36, width - 0.1, 0.01, 0.02, glow)
      for (let bay = 0; bay < 5; bay++) {
        const id = freshId(kinds[(bay + (row > 2 ? 0 : row)) % 5]),
          mid = x + (2 - bay) * (width / 5)
        const [, , , , , W, H] = products[id]
        const n = Math.floor(0.94 / (W / 1000 + 0.012))
        for (let j = 0; j < n; j++)
          for (let k = 0; k < (mobile ? 1 : 2); k++)
            place(id, mid + ((j + 0.5) / n - 0.5) * 0.94, y, z - 0.37 + k * 0.12, pi, W / 1000, H / 1000, W / 1000, { type: 'loose', size: [W / 1000, H / 1000, W / 1000], spin: pi, roll: [0, 0], back: k > 0 })
        ticket(id, mid, y - 0.006, z - 0.452, pi)
      }
    }
    solid(x, z - 0.2, width + 0.1, 0.5, 2.6)
    contact(x, 0.006, z - 0.3, width + 0.6, 1.2)
  }

  function beauty(x, z) {
    const width = 3.5
    box(x, 1.15, z - 0.02, width, 2.3, 0.04, 0xf7e9e4)
    box(x, 2.45, z - 0.16, width + 0.06, 0.4, 0.34, 0xc98a86)
    sign('Beauty', x, 2.45, z - 0.34, 2.6, 0.34, '#c98a86', 'white', pi, 'bold', 0.78)
    const ids = ['shampoo', 'conditioner', 'shower', 'soap', 'shampoo', 'soap'].map(sku)
    for (let row = 0; row < 4; row++) {
      const y = 0.42 + row * 0.46
      box(x - 0.55, y - 0.015, z - 0.19, width - 1.1, 0.03, 0.34, 0xfffaf6)
      box(x - 0.55, y - 0.035, z - 0.34, width - 1.2, 0.008, 0.02, glow)
      for (let bay = 0; bay < 3; bay++) {
        const id = ids[(bay + row * 2) % 6],
          [W, H, D] = products[id].slice(5, 8).map((v) => v / 1000),
          mid = x - 0.55 + (1 - bay) * 0.79,
          n = Math.floor(0.76 / (W + 0.012))
        for (let j = 0; j < n; j++) place(id, mid + ((j + 0.5) / n - 0.5) * 0.76, y, z - 0.29, pi, W, H, D)
        ticket(id, mid, y - 0.002, z - 0.372, pi)
      }
    }
    // Lit mirror and testers
    const m = x + 1.18
    box(m, 1.62, z - 0.06, 0.92, 1.16, 0.03, light(0xfff0dc))
    box(m, 1.62, z - 0.082, 0.8, 1.04, 0.012, new T.MeshStandardMaterial({ color: 0xdfe8ea, metalness: 0.9, roughness: 0.08 }))
    box(m, 0.86, z - 0.24, 0.98, 0.05, 0.46, 0xfffaf6)
    box(m, 0.43, z - 0.24, 0.9, 0.82, 0.4, 0xc98a86)
    for (let i = 0; i < 9; i++) {
      const u = m - 0.36 + i * 0.09
      cyl(u, 0.93, z - 0.2 - 0.07 * (i % 2), 0.034, 0.09 + 0.02 * (i % 3), 0x2a2527)
      cyl(u, 1, z - 0.2 - 0.07 * (i % 2), 0.024, 0.06, [0xb5243c, 0xd9707c, 0x7c1f36, 0xe09a86][i % 4])
    }
    solid(x, z - 0.2, width + 0.1, 0.5, 2.4)
    contact(x, 0.006, z - 0.3, width + 0.5, 1.1)
  }

  // Food to go along the east wall.
  function chiller(x, z, index) {
    const unit = looseShape('chiller'),
      rot = -pi / 2
    for (const { geometry, material } of [unit, ...unit.extra]) form(geometry, x, 0, z, 1, 1, 1, material, rot)
    solid(x, z, 0.78, 1.42, 2.05)
    sign(['Food to go', 'Sandwiches', 'Meal deal £3.75', 'Snacks', 'Cold drinks'][index], x - 0.36, 1.93, z, 1.2, 0.16, index === 2 ? '#ed6500' : '#1f3a2e', 'white', rot, 'bold', 0.8)
    const ranges = [
      ['water r79 water r80', 'egg chicken cheese egg', 'chicken cheese egg chicken', 'cheese egg chicken snack'],
      ['r79 water r80 water', 'cheese egg chicken cheese', 'egg cheese chicken egg', 'chicken snack cheese egg'],
      ['water 131 132 r80', 'chicken egg cheese snack', 'egg chicken cheese egg', 'snack yogurt chicken'],
      ['r79 r80 water', 'yogurt snack yogurt', 'snack r53 r52', 'r47 r48 r46 r45'],
      ['water r79 r80 water', '131 132 133 134', '135 136 89 137', '99 100 138 131'],
    ][index]
    for (let row = 0; row < 4; row++) {
      const y = 0.38 + row * 0.37,
        depth = 0.46 - row * 0.05,
        edge = x + 0.24 - depth
      if (row) box(x + 0.24 - depth / 2, y - 0.012, z, depth, 0.018, 1.16, 0xc8cbca)
      box(edge - 0.008, y + 0.004, z, 0.014, 0.07, 1.16, black)
      if (row) box(edge + 0.03, y - 0.026, z, 0.02, 0.008, 1.1, glow)
      shelf({ x: edge + 0.004, z, y, rot, span: 1.13, depth: depth - 0.01, clear: 0.335, label: 0.02, tokens: ranges[row].split(' '), seed: 900 + index * 9 + row })
    }
  }

  // Free-standing offers on pallets, stacked by hand on all four sides.
  function promo(x, z, kind) {
    for (let j = -2; j <= 2; j++) box(x, 0.12, z + j * 0.21, 1.16, 0.036, 0.15, 0x9a6b42)
    for (const s of [-1, 0, 1]) box(x + s * 0.5, 0.055, z, 0.12, 0.1, 1, 0x745137)
    const ids = kind === 'crisps' ? [124, 125, 126] : [131, 132, 135]
    if (kind === 'crisps') {
      // Dump bin
      box(x, 0.5, z, 1.02, 0.7, 0.86, 0x472079)
      for (const s of [-1, 1]) {
        box(x, 0.9, z + s * 0.44, 1.08, 0.16, 0.03, 0xffdb36)
        box(x + s * 0.53, 0.9, z, 0.03, 0.16, 0.9, 0xffdb36)
        sign('2 for £2.50', x, 0.56, z + s * 0.432, 0.92, 0.34, '#472079', '#ffdb36', s > 0 ? 0 : pi, 'bold', 0.62)
      }
      for (let i = 0; i < 36; i++) {
        const id = ids[i % 3],
          [W, H, D] = products[id].slice(5, 8).map((v) => v / 1000)
        const u = ((i % 6) - 2.5) * 0.155,
          v = (Math.floor(i / 6) - 2.5) * 0.12
        place(id, x + u, 0.8 + 0.07 * Math.cos(u * 3) + 0.03 * Math.sin(i * 3) - H / 2 + 0.06, z + v, i * 2.1, W, H, D * 0.8, { tilt: -1.25 + 0.3 * Math.sin(i * 5), back: true })
      }
    } else {
      const [W, H] = [0.094, 0.169]
      for (let level = 0; level < 4; level++) {
        const y = 0.14 + level * (H + 0.012),
          cols = 10 - level * 2,
          lines = 8 - level * 2
        box(x, y - 0.004, z, cols * (W + 0.004) + 0.03, 0.012, lines * (W + 0.004) + 0.03, 0xb98a58)
        for (let a = 0; a < cols; a++)
          for (let b = 0; b < lines; b++) {
            const edge = a === 0 || b === 0 || a === cols - 1 || b === lines - 1
            const next = a < 1 + 0 || b < 1 || a > cols - 2 || b > lines - 2
            if (!edge && !next) continue
            const rot = b === 0 ? pi : b === lines - 1 ? 0 : a === 0 ? -pi / 2 : pi / 2
            place(ids[(level + (a > cols / 2 ? 1 : 0)) % 3], x + (a - (cols - 1) / 2) * (W + 0.004), y + 0.003, z + (b - (lines - 1) / 2) * (W + 0.004), rot, W, H, W, { back: true })
          }
      }
      for (const s of [-1, 1]) ticket(ids[0], x, 0.08, z + s * 0.54, s > 0 ? 0 : pi)
    }
    for (const e of [-1, 1]) box(x + e * 0.54, 1.05, z, 0.03, 1.9, 0.03, 0x472079)
    box(x, 2.08, z, 1.16, 0.44, 0.05, 0x472079)
    for (const s of [-1, 1]) sign('Nectar Prices', x, 2.08, z + s * 0.03, 1.12, 0.4, '#472079', 'white', s > 0 ? 0 : pi, 'bold', 0.52)
    solid(x, z, 1.24, 1.1, 1.1)
    contact(x, 0.006, z, 1.9, 1.7)
  }

  // Farm crates by the wall: loose roots and apples in season.
  function crates(x, z) {
    const g = (n) => firstFresh - 21 + n
    ;[[0, 13], [1, 0], [2, 20], [3, 14]].forEach(([i, n]) => {
      const v = z - 1.1 + i * 0.78,
        id = g(n)
      for (let level = 0; level < 2; level++) {
        const deep = 1.2 - 0.24 * level,
          u = x + 0.12 * level,
          y = 0.17 + level * 0.33
        box(u, y, v, deep - 0.05, 0.28, 0.68, 0x3a2a1b)
        // Planks with gaps between them, held by corner battens.
        for (let k = 0; k < 3; k++) {
          const tone = [0xb0834f, 0xa37645, 0xbd915c][(k + i + level) % 3]
          box(u - deep / 2, y + (k - 1) * 0.1, v, 0.016, 0.084, 0.72, tone)
          for (const e of [-1, 1]) box(u, y + (k - 1) * 0.1, v + e * 0.353, deep, 0.084, 0.014, tone)
        }
        for (const e of [-1, 1]) box(u - deep / 2 - 0.012, y, v + e * 0.32, 0.014, 0.29, 0.05, 0x8c6237)
      }
      for (const e of [-1, 1]) box(x + 0.12, 0.72, v + e * 0.35, 0.96, 0.1, 0.02, 0xc79c66)
      for (const e of [-1, 1]) box(x + 0.12 + e * 0.48, 0.7, v, 0.02, 0.09, 0.72, 0xc79c66)
      pile(id, x - 0.34, 0.665, v, -pi / 2, 0.66, 0.92, { slope: 0.05 })
      ticket(id, x - 0.373, 0.66, v, -pi / 2)
    })
    box(11.9, 2.1, z + 0.07, 0.05, 0.6, 2.9, 0x2f6b4a)
    sign('From British farms', 11.865, 2.1, z + 0.07, 2.8, 0.5, '#2f6b4a', '#fff7e6', -pi / 2, 'bold', 0.62)
    solid(x + 0.1, z + 0.07, 1.25, 3.2, 0.9)
  }

  clothesHall(api, place, pane)

  let time = 0
  return (dt) => {
    time += dt
    spin.forEach((g, i) => (g.rotation.x = time * 0.7 + i))
    spin.flames.forEach((f, i) => {
      const k = 0.7 + 0.3 * Math.sin(time * (7 + i) + i * 2)
      f.scale.set(0.09, 0.2 * k + 0.06 * (i % 3), 0.02)
      f.position.y = 0.98 + f.scale.y / 2
    })
  }
}

function wallTile(material, width) {
  const m = material.clone()
  m.map = keep(material.map.clone())
  m.map.wrapS = m.map.wrapT = T.RepeatWrapping
  m.map.repeat.set(width / 1.6, 2.7 / 0.8)
  m.map.needsUpdate = true
  m.transparent = false
  return m
}
// Crushed ice: an uneven sheet with faceted lumps.
function iceBed() {
  const g = new T.PlaneGeometry(1, 1, mobile ? 80 : 150, mobile ? 10 : 18).rotateX(-pi / 2)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const s = Math.sin(i * 12.9898) * 43758.5453
    p.setY(i, (s - Math.floor(s)) * 0.8 - 0.4 + 0.3 * Math.sin(p.getX(i) * 40) * Math.cos(p.getZ(i) * 9))
  }
  g.computeVertexNormals()
  return g
}
