import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { unzip } from './unzip.js'
import { mobile } from './mobile.js'
import { loadShots } from './packshots.js'
import { freshShapes } from './freshShapes.js'
import packed from '../assets/food/bakes.glb.gz'
import packedGoods from '../assets/food/goods.glb.gz'

// Loose goods. Every mesh fills a unit cube with its long side on x, so the size in
// millimetres from the product list scales it directly.
const pi = Math.PI
const loose = (name, price, colour, w, h, d, model, pile = {}) => [
  name,
  price,
  colour,
  null,
  'loose',
  w,
  h,
  d,
  { model, ...pile },
]
export const bakes = [
  loose('Sourdough bloomer', 240, '#b98a58', 255, 105, 168, 'crusty', { row: 2 }),
  loose('Tiger loaf', 150, '#c98946', 205, 92, 203, 'tiger', { row: 2 }),
  loose('Farmhouse loaf', 160, '#8f4a2c', 235, 134, 125, 'loaf', { row: 2 }),
  loose('Seeded rye', 225, '#5a3a28', 215, 113, 120, 'nut', { row: 2 }),
  loose('French baguette', 85, '#b87d4a', 430, 82, 104, 'baguette', { row: 2 }),
  loose('White plait', 130, '#dcb68d', 330, 76, 130, 'twist', { row: 3 }),
  loose('Crusty roll', 35, '#cf9450', 118, 66, 80, 'bloomer', { row: 3 }),
  loose('Brioche finger', 45, '#cc7d31', 142, 46, 66, 'long', { row: 4 }),
  loose('Sesame bagel', 40, '#b26a22', 112, 36, 102, 'bagel', { row: 3 }),
  loose('Butter croissant', 110, '#c98237', 168, 58, 74, 'croissant', { row: 3 }),
  loose('Soft white roll', 30, '#d59a55', 106, 62, 98, 'hamburger_buns', { row: 3 }),
  loose('Carrot cake', 650, '#c98a4c', 225, 98, 225, 'carrotcake', { row: 1 }),
  loose('Summer berry cake', 750, '#b5405a', 244, 79, 240, 'berrycake', { row: 1 }),
]
export const produce = [
  loose('Royal Gala apple', 45, '#ba2418', 76, 72, 76, 'apple', { row: 2 }),
  loose('Navel orange', 55, '#fa8415', 80, 78, 80, 'orange', { row: 2 }),
  loose('Lime', 35, '#83b106', 66, 52, 52, 'lime', { row: 3 }),
  loose('Peach', 60, '#ee9951', 74, 68, 74, 'peach', { row: 2 }),
  loose('Granny Smith apple', 45, '#8fb52a', 76, 72, 76, 'green', { row: 2 }),
  loose('Lemon', 35, '#f2c52b', 88, 62, 62, 'lemon', { row: 2 }),
  loose('Avocado', 95, '#3b4a26', 112, 70, 70, 'avocado', { row: 2 }),
  loose('Fairtrade bananas', 85, '#eec23a', 205, 82, 150, 'banana', { row: 2 }),
  loose('Carrots loose', 12, '#dd6616', 190, 34, 34, 'carrot', { row: 4 }),
  loose('Vine tomato', 28, '#c4281b', 70, 60, 70, 'tomato', { row: 2 }),
  loose('Red pepper', 60, '#c01f16', 84, 100, 84, 'pepper', { row: 2 }),
  loose('Yellow pepper', 60, '#eeb01c', 84, 100, 84, 'yellow', { row: 2 }),
  loose('Cucumber', 75, '#2d5a26', 300, 46, 46, 'cucumber', { row: 3 }),
  loose('Baking potato', 25, '#b08a56', 118, 72, 82, 'potato', { row: 2 }),
  loose('Red onion', 20, '#7d2646', 74, 78, 74, 'onion', { row: 2 }),
  loose('Broccoli', 82, '#3d6e2c', 150, 140, 150, 'broccoli', { row: 1 }),
  loose('Aubergine', 90, '#2c1530', 215, 86, 86, 'aubergine', { row: 2 }),
  loose('Kiwi', 30, '#7a6238', 78, 62, 60, 'kiwi', { row: 2 }),
  loose('Pomegranate', 95, '#b3262a', 104, 104, 104, 'pomegranate', { row: 1 }),
  loose('Brown onion', 16, '#b5733a', 78, 84, 76, 'shallot', { row: 2 }),
  loose('Sweet potato', 48, '#b0603f', 150, 78, 84, 'sweet', { row: 2 }),
]
// Packs with a scanned model of their own. They stand upright on the shelf and face the aisle.
const pack = (name, price, colour, w, h, d, model, turn = 0) => [name, price, colour, null, 'model', w, h, d, { model, turn }]
export const packs = [
  pack('Strawberry yogurt 4 x 100g', 175, '#e7a0ac', 145, 66, 144, 'yogurt'),
  pack('Free range eggs x 10', 260, '#b9a58a', 154, 70, 106, 'eggs'),
  pack('Still water 1500ml', 70, '#9cc7e0', 104, 290, 104, 'water'),
  pack('Red wine 750ml', 850, '#3a1420', 72, 272, 73, 'wine'),
  pack('Tomato ketchup 460g', 210, '#b3261a', 98, 190, 62, 'ketchup', Math.PI),
  pack('Blackcurrant jam 340g', 165, '#4a2140', 82, 108, 82, 'jam'),
  pack('Cheese sticks 120g', 145, '#e6a32a', 103, 152, 43, 'snack'),
  pack('Laundry liquid 1000ml', 540, '#2a62b0', 176, 333, 70, 'detergent'),
]

const shapes = new Map()
export const looseShape = (name) => shapes.get(name)

export async function loadBakes() {
  const { scene } = await new GLTFLoader().parseAsync(await unzip(packed), '')
  scene.traverse((o) => {
    if (!o.isMesh) return
    const map = o.material.map
    map.anisotropy = 4
    // A warm lift keeps the crust golden under the cool ceiling lights.
    const pale = o.name === 'hamburger_buns' || o.name === 'bagel'
    shapes.set(o.name, {
      geometry: o.geometry,
      material: new T.MeshStandardMaterial({ map, roughness: 0.78, color: pale ? new T.Color(1.75, 1.22, 0.82) : new T.Color(1.35, 1.1, 0.88) }),
    })
  })
  greens()
  await loadShots(shapes)
  // Scanned fruit takes the place of the modelled kinds with the same name.
  const goods = await new GLTFLoader().parseAsync(await unzip(packedGoods), '')
  const seen = new Set()
  goods.scene.traverse((o) => {
    if (!o.isMesh) return
    const name = o.name.split('__')[0]
    if (o.material.map) o.material.map.anisotropy = 4
    if (o.material.opacity === 1 && name !== 'water') o.material.transparent = false
    const part = { geometry: o.geometry, material: o.material }
    if (seen.has(name)) shapes.get(name).extra.push(part)
    else shapes.set(name, { ...part, extra: [] })
    seen.add(name)
  })
}

function greens() {
  const waxed = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.34 })
  const matt = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 })
  const hash = (x, y, z) => {
    const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
    return s - Math.floor(s)
  }
  // Smooth value noise for blush, freckles and lumps.
  function noise(x, y, z) {
    const X = Math.floor(x),
      Y = Math.floor(y),
      Z = Math.floor(z)
    const f = (v) => v * v * (3 - 2 * v)
    const u = f(x - X),
      v = f(y - Y),
      w = f(z - Z)
    let sum = 0
    for (let i = 0; i < 8; i++) {
      const a = i & 1,
        b = (i >> 1) & 1,
        c = i >> 2
      sum += hash(X + a, Y + b, Z + c) * (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w)
    }
    return sum
  }
  const ink = new T.Color(),
    other = new T.Color()
  const mix = (a, b, t) => ink.setHex(a).lerp(other.setHex(b), T.MathUtils.clamp(t, 0, 1))
  // Closed body made of rings. shape(t, a) gives a point, tint(t, a, p) its colour.
  function body(rings, sides, shape, tint) {
    const position = [],
      colour = [],
      index = []
    for (let i = 0; i <= rings; i++)
      for (let j = 0; j <= sides; j++) {
        const p = shape(i / rings, (j / sides) * pi * 2)
        position.push(...p)
        const c = tint(i / rings, (j / sides) * pi * 2, p)
        colour.push(c.r, c.g, c.b)
        if (i < rings && j < sides) {
          const a = i * (sides + 1) + j
          index.push(a, a + 1, a + sides + 1, a + 1, a + sides + 2, a + sides + 1)
        }
      }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colour, 3))
    g.setIndex(index)
    g.computeVertexNormals()
    // Share the normal across the join so no line shows down the side.
    const n = g.attributes.normal
    for (let i = 0; i <= rings; i++) {
      const a = i * (sides + 1),
        b = a + sides
      const v = [n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)]
      const l = Math.hypot(...v) || 1
      for (const k of [a, b]) n.setXYZ(k, v[0] / l, v[1] / l, v[2] / l)
    }
    return g
  }
  const fine = mobile ? 0.5 : 0.72
  const R = (n) => Math.max(6, Math.round(n * fine))
  // Pole at the top (t = 0). r(t, a) scales the ring, y(t) sets the height.
  const fruit = (r, y, tint, rings = 14, sides = 18) =>
    body(
      R(rings),
      R(sides),
      (t, a) => {
        const s = r(t, a)
        return [s * Math.cos(a), y(t, a), -s * Math.sin(a)]
      },
      tint,
    )
  const stalk = (x, y, z, h, w, c, bend = 0) =>
    body(
      3,
      5,
      (t, a) => [
        x + bend * (1 - t) ** 2 + w * Math.cos(a) * (1.25 - 0.4 * t),
        y + h * (1 - t),
        z - w * Math.sin(a) * (1.25 - 0.4 * t),
      ],
      (t) => ink.setHex(c).multiplyScalar(0.8 + 0.4 * t),
    )
  // Pointed leaves lying around a stalk.
  function calyx(n, y, reach, width, c, droop = 0.08) {
    const position = [],
      colour = [],
      index = []
    ink.setHex(c)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * pi * 2 + 0.3 * hash(i, 2, 3)
      const co = Math.cos(a),
        si = Math.sin(a),
        k = position.length / 3
      for (const [u, v, h] of [
        [0, 0, 0.02],
        [0.45, width, 0.035],
        [0.45, -width, 0.035],
        [1, 0, -droop],
      ]) {
        position.push(co * u * reach - si * v, y + h, si * u * reach + co * v)
        colour.push(ink.r, ink.g, ink.b)
      }
      index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
      index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colour, 3))
    g.setIndex(index)
    g.computeVertexNormals()
    return g
  }
  function add(name, parts, material = waxed) {
    const g = parts.length > 1 ? mergeGeometries(parts) : parts[0]
    g.computeBoundingBox()
    const size = g.boundingBox.getSize(new T.Vector3()),
      c = g.boundingBox.getCenter(new T.Vector3())
    g.translate(-c.x, -c.y, -c.z)
    g.scale(1 / size.x, 1 / size.y, 1 / size.z)
    shapes.set(name, { geometry: g, material })
  }
  const bell = (x, w) => Math.exp(-((x / w) ** 2))
  const pome = (skin) => [
    fruit(
      (t, a) => Math.sin(t * pi) ** 0.86 * (1.04 - 0.17 * t) * (1 + 0.035 * t * Math.cos(5 * a)),
      (t, a) => Math.cos(t * pi) * 0.92 - 0.34 * bell(t, 0.13) + (0.2 + 0.04 * Math.cos(5 * a)) * bell(1 - t, 0.1),
      skin,
      18,
      20,
    ),
    stalk(0, 0.55, 0, 0.5, 0.035, 0x5a3b20, 0.1),
  ]
  const speck = (p, f, k) => (hash(Math.round(p[0] * f), Math.round(p[1] * f), Math.round(p[2] * f)) > k ? 1 : 0)
  add(
    'apple',
    pome((t, a, p) => {
      const streak = noise(a * 5.1, t * 1.6, 3) * 0.75 + noise(a * 15, t * 2, 9) * 0.45
      return mix(0xb3171c, 0xe9b54a, 1.35 * bell(t, 0.2) + (streak - 0.62) * 1.5 + 0.5 * bell(1 - t, 0.16)).multiplyScalar(
        1 + 0.22 * speck(p, 17, 0.93),
      )
    }),
  )
  add(
    'green',
    pome((t, a, p) =>
      mix(0x78a81c, 0xb9cf52, noise(a * 1.3, t * 3, 5) * 0.9 + 0.3 * bell(t, 0.15)).multiplyScalar(
        1 + 0.2 * speck(p, 15, 0.9),
      ),
    ),
  )
  add('orange', [
    fruit(
      (t, a) => Math.sin(t * pi) * (1 + 0.012 * noise(a * 9, t * 26, 1)),
      (t) => Math.cos(t * pi) * 0.97 - 0.05 * bell(t, 0.09),
      (t, a, p) =>
        mix(0xee6c09, 0xffa02a, noise(p[0] * 2, p[1] * 2, p[2] * 2) * 0.8).multiplyScalar(
          0.9 + 0.2 * hash(Math.round(t * 60), Math.round(a * 20), 4),
        ),
      18,
      22,
    ),
    fruit(
      (t) => 0.09 * Math.sin(t * pi),
      (t) => 0.92 + 0.035 * Math.cos(t * pi),
      () => ink.setHex(0x6d7a34),
      4,
      6,
    ),
  ])
  const citrus = (a0, b0) => {
    const g = fruit(
      (t, a) => Math.sin(t * pi) ** 0.9 * 0.76 * (1 + 0.02 * noise(a * 8, t * 20, 2)),
      (t) => Math.cos(t * pi) * 0.94 + 0.17 * bell(t, 0.07) - 0.2 * bell(1 - t, 0.08),
      (t, a, p) =>
        mix(a0, b0, noise(p[0] * 2.4, p[1] * 2.4, p[2] * 2.4)).multiplyScalar(
          0.92 + 0.14 * hash(Math.round(t * 50), Math.round(a * 18), 7),
        ),
      16,
      16,
    )
    return [g.rotateZ(pi / 2)]
  }
  add('lime', citrus(0x4f8a17, 0x92b532))
  add('lemon', citrus(0xefb91b, 0xfad94c))
  add(
    'peach',
    [
      fruit(
        (t, a) => Math.sin(t * pi) ** 0.92 * (1 - 0.1 * bell(Math.min(a, pi * 2 - a), 0.26) * Math.sin(t * pi)),
        (t) => Math.cos(t * pi) * 0.93 - 0.22 * bell(t, 0.11),
        (t, a, p) =>
          mix(0xf0a544, 0xb7312c, noise(p[0] * 1.6 + 4, p[1] * 1.6, p[2] * 1.6) * 1.7 - 0.45 + 0.3 * Math.cos(a)),
        16,
        22,
      ),
    ],
    matt,
  )
  add('tomato', [
    fruit(
      (t, a) => Math.sin(t * pi) ** 0.82 * (1 + 0.025 * Math.cos(5 * a) * (1 - t)),
      (t) => Math.cos(t * pi) * 0.79 - 0.15 * bell(t, 0.14),
      (t, a) => mix(0xc01b12, 0xe2562a, bell(t, 0.2) * 0.8 + noise(a, t * 3, 8) * 0.2),
      14,
      20,
    ),
    calyx(6, 0.63, 0.55, 0.075, 0x3f7a2b),
    stalk(0, 0.6, 0, 0.3, 0.045, 0x4d8433, 0.05),
  ])
  const capsicum = (a0, b0) => [
    fruit(
      (t, a) => {
        const lobes = 1 + 0.12 * Math.cos(4 * a) * (0.35 + 0.65 * Math.sin(t * pi))
        return Math.min(1, Math.sin(t * pi) ** 0.55) * (0.98 - 0.22 * t) * lobes
      },
      (t, a) => 1.05 * Math.cos(t * pi) - 0.24 * bell(t, 0.17) + (0.2 + 0.1 * Math.cos(4 * a)) * bell(1 - t, 0.14),
      (t, a) => mix(a0, b0, 0.25 + 0.3 * Math.cos(4 * a) + 0.35 * noise(a * 2, t * 4, 2)),
      18,
      24,
    ),
    fruit(
      (t) => 0.26 * Math.sin(t * pi) ** 0.7,
      (t) => 0.83 + 0.05 * Math.cos(t * pi),
      () => ink.setHex(0x45792c),
      4,
      10,
    ),
    stalk(0, 0.84, 0, 0.36, 0.08, 0x4f8433, 0.13),
  ]
  add('pepper', capsicum(0x9c0f0d, 0xd5281c))
  add('yellow', capsicum(0xe49b0e, 0xffc933))
  // Long goods grow along x.
  const along = (r, bend, tint, rings, sides) =>
    body(
      R(rings),
      R(sides),
      (t, a) => {
        const s = r(t, a)
        return [1 - 2 * t, s * Math.cos(a) + bend(t), -s * Math.sin(a)]
      },
      tint,
    )
  add(
    'carrot',
    [
      along(
        (t, a) =>
          0.17 * Math.min(1, (t / 0.05) ** 0.5) * (1 - 0.72 * t ** 1.5) * (t > 0.97 ? (1 - t) / 0.03 : 1) *
          (1 + 0.05 * noise(t * 34, a, 1)),
        (t) => 0.035 * Math.sin(t * 5),
        (t, a) =>
          mix(0xe06a12, 0xf39436, noise(t * 40, a * 0.7, 4) * 0.7).multiplyScalar(
            (0.82 + 0.18 * Math.min(1, t / 0.05)) * (noise(t * 60, a * 0.5, 9) > 0.76 ? 0.82 : 1),
          ),
        20,
        10,
      ),
      along(
        (t) => (t < 0.0001 ? 0 : 0.055 * (1 - t)),
        () => 0,
        () => ink.setHex(0x5f8a33),
        3,
        6,
      ).translate(0.02, 0, 0),
    ],
    matt,
  )
  add('cucumber', [
    along(
      (t, a) => 0.16 * Math.sin(Math.min(1, Math.max(0, t)) * pi) ** 0.24 * (1 + 0.03 * Math.cos(9 * a)),
      (t) => 0.03 * Math.sin(t * pi),
      (t, a) => mix(0x1d4a1c, 0x5e8a3a, 0.24 + 0.25 * Math.cos(9 * a) + 0.5 * bell(t, 0.09) + 0.3 * noise(t * 12, a * 4, 3)),
      18,
      18,
    ),
  ])
  add('aubergine', [
    along(
      (t) => 0.4 * Math.sin(Math.min(1, t * 1.0) * pi) ** 0.5 * (0.5 + 0.55 * T.MathUtils.smoothstep(t, 0.05, 0.75)),
      (t) => 0.08 * Math.sin(t * 3),
      (t, a) => mix(0x1d0c24, 0x4a2350, noise(a, t * 3, 2) * 0.5),
      18,
      16,
    ),
    along(
      (t, a) => (t < 0.01 ? 0.05 : 0.07 + 0.17 * t * (1 + 0.25 * Math.cos(5 * a))),
      () => 0.01,
      (t) => mix(0x6d8a3c, 0x3f662b, t),
      5,
      14,
    )
      .scale(0.13, 1, 1)
      .translate(0.97, 0.01, 0),
  ])
  add(
    'avocado',
    [
      along(
        (t) => 0.62 * Math.sin(t * pi) ** 0.72 * (0.62 + 0.5 * T.MathUtils.smoothstep(t, 0, 0.7)),
        () => 0,
        (t, a, p) => mix(0x25331b, 0x5c7030, noise(p[0] * 9, p[1] * 11, p[2] * 11) * 0.75),
        16,
        16,
      ),
    ],
    matt,
  )
  add(
    'potato',
    [
      along(
        (t, a) =>
          0.66 * Math.sin(t * pi) ** 0.62 *
          (0.86 + 0.32 * noise(t * 2.4 + 2, Math.cos(a) * 1.4 + 5, Math.sin(a) * 1.4 + 5)),
        () => 0,
        (t, a, p) =>
          mix(0xb98f55, 0x8a6438, noise(p[0] * 5, p[1] * 5, p[2] * 5) * 0.9).multiplyScalar(1 - 0.3 * speck(p, 12, 0.95)),
        16,
        18,
      ),
    ],
    matt,
  )
  add('onion', [
    fruit(
      (t) => Math.sin(t * pi) ** 1.05 * (1 - 0.1 * bell(t, 0.25)) + 0.055 * bell(t, 0.09),
      (t) => Math.cos(t * pi) * 0.8 + 0.42 * bell(t, 0.12) - 0.07 * bell(1 - t, 0.06),
      (t, a) => mix(0x6c1d3f, 0xb0567c, noise(a * 9, t * 0.8, 1) * 0.8 - 0.1).lerp(other.setHex(0xc9a06a), 0.85 * bell(t, 0.1)),
      18,
      22,
    ),
  ])
  // A hand of five, fanned from one crown.
  const fingers = []
  for (let i = 0; i < 5; i++) {
    const f = i - 2
    const g = body(
      R(12),
      R(8),
      (t, a) => {
        const arc = -0.2 + t * 1.55
        const r = 0.17 * Math.sin(Math.min(1, 0.06 + t * 0.95) * pi) ** 0.34 * (t < 0.12 ? 0.35 + 5.4 * t : 1)
        const face = r * (1 + 0.07 * Math.cos(5 * a))
        return [Math.sin(arc) * (0.95 + face * Math.cos(a)), Math.cos(arc) * (0.95 + face * Math.cos(a)), face * Math.sin(a)]
      },
      (t, a) =>
        mix(0xf0bf26, 0x87a339, bell(t, 0.13) * 0.9)
          .lerp(other.setHex(0x4a3117), t > 0.94 ? 0.9 : noise(t * 17, a * 2, i + 3) > 0.83 ? 0.35 : 0),
    )
    fingers.push(g.rotateX(f * 0.24).translate(0, 0, f * 0.07))
  }
  add('banana', fingers, matt)
  // Dense florets over a stubby branching stem.
  const head = body(
    R(26),
    R(36),
    (t, a) => {
      const b = 0.5 + 0.5 * Math.min(1, t * 1.35)
      const angle = t * pi * 0.62
      const n = [Math.sin(angle) * Math.cos(a), Math.cos(angle), -Math.sin(angle) * Math.sin(a)]
      const lump = noise(n[0] * 3.2 + 7, n[1] * 3.2 + 7, n[2] * 3.2 + 7)
      const crumb = hash(Math.round(a * 14), Math.round(t * 40), 2)
      const s = 0.74 + 0.34 * lump + 0.05 * crumb + 0 * b
      return [n[0] * s, n[1] * s * 0.82, n[2] * s]
    },
    (t, a, p) => {
      const n = noise(p[0] * 3.6 + 7, p[1] * 3.6 + 7, p[2] * 3.6 + 7)
      return mix(0x24511e, 0x669a45, n * 0.9 - 0.05).multiplyScalar(0.8 + 0.4 * hash(Math.round(a * 14), Math.round(t * 40), 5))
    },
  )
  add(
    'broccoli',
    [
      head,
      fruit(
        (t) => (t > 0.98 ? 0 : 0.62 - 0.44 * T.MathUtils.smoothstep(t, 0, 0.55)),
        (t) => 0.1 - 0.95 * t,
        (t) => mix(0x5f8d3e, 0xb1c987, t),
        8,
        12,
      ),
    ],
    matt,
  )
  freshShapes({ body, mix, noise, add, R, hash })
}

// Heap one product into a crate or tray. (x, z) is the middle of the front edge, rot faces the
// customer. Upper layers rest in the gaps between the ones below.
export function heap(place, products, id, x, y, z, rot, width, depth, options = {}) {
  const [, , , , , w, h, d, { row }] = products[id]
  const W = w / 1000,
    H = h / 1000,
    D = d / 1000
  // Long loaves and vegetables lie front to back. Short ones may face any way.
  const lengthwise = W > D * (options.neat ? 1.18 : 1.7)
  const round = Math.sqrt(W * D)
  const across = lengthwise ? D : round,
    into = lengthwise ? W : round
  const tight = options.neat ? 1.05 : 0.97
  const cols = Math.max(1, Math.floor(width / (across * tight)))
  const rows = Math.max(1, Math.min(options.rows || 9, Math.floor(depth / (into * tight))))
  const slope = options.slope ?? 0.1
  const layers = Math.min(row, options.layers || 9, mobile ? 2 : 9)
  const co = Math.cos(rot),
    si = Math.sin(rot)
  const wave = (n) => Math.sin(n * 12.9898 + id * 4.1 + x * 7.7 + y * 3.1) * 0.5
  let below = []
  for (let layer = 0; layer < layers; layer++) {
    const shift = layer % 2 ? 0.5 : 0,
      now = []
    for (let r = 0; r < rows - (rows > 1 ? shift * 2 : 0); r++)
      for (let c = 0; c < cols - shift * 2; c++) {
        const n = layer * 71 + r * 13 + c * 3
        // Shoppers have already taken a few from the top.
        if (layer === layers - 1 && layer > 0 && Math.abs(wave(n + 5)) > 0.34) continue
        const u = (c + 0.5 + shift - cols / 2) * (width / cols) + wave(n) * 0.1 * across
        const v = (r + 0.5 + shift) * (depth / rows) + wave(n + 1) * 0.08 * into
        const ox = x + co * u - si * v,
          oz = z - si * u - co * v
        const spin = lengthwise ? pi / 2 + wave(n + 2) * 0.22 : wave(n + 2) * 5
        const unit = place(id, ox, y + v * slope + layer * H * 0.76, oz, rot, across, H, into, {
          type: 'loose',
          back: layer > 0 || r > 0,
          size: [W, H, D],
          spin: rot + spin,
          roll: [wave(n + 3) * (options.neat ? 0.08 : 0.5), wave(n + 4) * (options.neat ? 0.06 : lengthwise ? 0.08 : 0.4)],
        })
        now.push({ unit, u, v })
      }
    // A fruit under others comes out only after those above it.
    for (const b of below) {
      const over = now.find((a) => Math.abs(a.u - b.u) < across * 0.7 && Math.abs(a.v - b.v) < into * 0.7)
      if (over) b.unit.above = over.unit
    }
    below = now
  }
}
