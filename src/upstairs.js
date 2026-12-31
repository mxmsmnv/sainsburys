import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { airCon, radiators } from './comfort.js'
import { ensuite } from './bathrooms.js'
import { childrensRoom } from './childrensRoom.js'
import { bags, garments, hanger, shoes } from './clothes.js'
import { mobile } from './mobile.js'
import { pocketDoor } from './pocketDoor.js'
import { STAIR, STOREY } from './spiral.js'

// The upper floor: a landing, the main bedroom with its dressing room and balcony, and a study.
// Heights are measured from the upper floor. The caller lifts everything by one storey.
export function upstairs(tools) {
  const { scene, box, soft, oval, cyl, put, flat, solid, contact, stand, surface, cloth, kit, plant, lamp, stack, art } = tools
  const { walnut, brass, marble, plaster, iron, warm, parquet, finishes, toggleLights, rooms, walls, inRooms } = tools
  const pi = Math.PI,
    chalk = 0xf8f0df,
    ink = 0x252525,
    moss = 0x315245,
    linen = 0xdbc8ab
  const { partition, motions, brass: metal } = kit
  const action = (x, z, name, label, run, range = 1.55, available) =>
    rooms.actions.push({ x, z, name, label, run, range, available, level: 1 })
  const doorKit = { ...kit, action, walls, passages: [] }
  const dyed = (color) => ({ mat: cloth, outside: color })

  // Shell. The rear wall and the wall towards the stairwell of the building are blank.
  for (const s of [-1, 1]) {
    for (const [a, b] of s < 0 ? [[-5.15, 5.15]] : [[-5.15, -3.46], [-2.42, 1.41], [2.45, 5.15]]) {
      box((a + b) / 2, 1.54, s * 4.09, b - a, 3.08, 0.18, plaster)
      solid((a + b) / 2, s * 4.09, b - a, 0.18)
      box((a + b) / 2, 0.09, s * 3.9675, b - a - 0.3, 0.18, 0.065, chalk)
    }
    for (const [y, h, d] of [[0.09, 0.18, 0.065], [2.92, 0.06, 0.07], [3.031, 0.103, 0.17]]) {
      if (y > 1) box(0, y, s * (4 - d / 2), 10, h, d, chalk)
      for (const [a, b] of s > 0 && y < 1 ? [[-4, 1.385], [2.685, 4]] : [[-4, 4]])
        box(s * (5 - d / 2), y, (a + b) / 2, d, h, b - a, chalk)
    }
    box(5.09 * s, 2.876, 0, 0.18, 0.408, 8, chalk)
    for (const [a, b] of s > 0 ? [[-4, 0.88], [3.19, 4]] : [[-4, 4]]) box(5.09 * s, 0.295, (a + b) / 2, 0.18, 0.59, b - a, chalk)
    for (const z of [-3.57, 0, 3.57]) box(5.09 * s, 1.63, z, 0.18, 2.09, z === 0 ? 1.86 : 0.86, chalk)
    for (const z of [-2.035, 2.035]) {
      box(4.804 * s, 2.906, z, 0.055, 0.049, 3.07, brass)
      kit.curtains(s, z, STOREY)
      if (s > 0 && z > 0) continue
      box(4.945 * s, 0.59, z, 0.24, 0.069, 2.4, chalk)
      for (const [y, h, x, from] of [[2.15, 1.06, 5.054, 1.63], [1.112, 1.036, 4.99, 0.618]]) {
        for (let j = -3; j <= 3; j++) box(x * s, y, z + j * 0.369, 0.066, h, j % 3 ? 0.029 : 0.107, chalk)
        for (let j = 0; j <= 2; j++) box(x * s, from + j * 0.507, z, 0.066, j === 1 ? 0.041 : 0.08, 2.3, chalk)
      }
      box(4.94 * s, 1.632, z, 0.016, 0.024, 0.16, brass)
    }
  }
  solid(-5.09, 0, 0.18, 8.3)
  solid(5.09, -1.3825, 0.18, 5.535)
  solid(5.09, 3.4175, 0.18, 1.465)
  // Partitions, with the same joinery as downstairs.
  function doorway(x, z, across, deep = 0.126) {
    if (across) {
      box(x, 2.693, z, 1.08, 0.776, deep, plaster)
      for (const e of [-1, 1]) box(x + e * 0.525, 1.157, z, 0.065, 2.314, deep + 0.05, chalk)
      box(x, 2.32, z, 1.16, 0.08, deep + 0.05, chalk)
    } else {
      box(x, 2.693, z, 0.126, 0.776, 1.08, plaster)
      for (const e of [-1, 1]) box(x, 1.157, z + e * 0.525, 0.174, 2.314, 0.065, chalk)
      box(x, 2.32, z, 0.174, 0.08, 1.16, chalk)
    }
  }
  const run = (x, a, b) => partition(x, (a + b) / 2, 0.126, b - a)
  run(1.3, -4, -1.72)
  run(1.3, -0.68, 0.48)
  run(1.3, 1.52, 4)
  partition((-5 - 3.52) / 2, -0.45, 1.48, 0.126)
  partition((-2.48 + 1.24) / 2, -0.45, 3.72, 0.126)
  run(-1.9, -4, -0.51)
  for (const [x, z, name, across] of [
    [1.3, 1, 'Main bedroom', false],
    [1.3, -1.2, 'Dressing room', false],
    [-3, -0.45, 'Study', true],
    [-2.94, 4.09, 'Children’s room', true],
    [1.93, 4.09, 'Bathroom', true],
  ]) {
    doorway(x, z, across, z > 4 ? 0.18 : 0.126)
    pocketDoor(doorKit, x, z, name, across, STOREY)
    // An oak threshold covers the joint between the floors of the two wings.
    if (z > 4) box(x, 0.008, 4.085, 0.985, 0.03, 0.2, walnut)
  }
  for (const [x, z, ry] of [[0.6, -0.375, 0], [1.375, 1.76, pi / 2], [-2.2, -0.525, pi], [1.225, -0.42, -pi / 2], [1.215, 4.42, pi / 2]]) {
    const [u, v] = [Math.sin(ry), Math.cos(ry)]
    soft(x, 1.24, z, 0.14, 0.158, 0.026, 0xf7f4e9, ry)
    box(x + u * 0.016, 1.24, z + v * 0.016, 0.06, 0.098, 0.02, 0xeee9de, ry, 0.16)
    action(x + u * 0.05, z + v * 0.05, 'Lights', () => (tools.lit() ? 'Switch off' : 'Switch on'), toggleLights, 1.07)
  }

  const cushion = (x, y, z, w, h, d, color, ry = 0, rx = 0) => soft(x, y, z, w, h, d, dyed(color), ry, rx)
  const weave = (base, stripe, line) =>
    surface(512, 512, (c, w, h) => {
      c.fillStyle = base
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < w; i += 2) {
        c.fillStyle = i % 4 ? '#0000000f' : '#ffffff22'
        c.fillRect(i, 0, 1, h)
        c.fillRect(0, i, w, 1)
      }
      c.strokeStyle = stripe
      c.lineWidth = line
      for (const e of [18, 34]) c.strokeRect(e, e, w - 2 * e, h - 2 * e)
    }, 0.96)

  // Landing: a reading corner by the window and a console by the stairs.
  put(flat, -3.75, 0.011, 2.05, 2.1, 2.6, 1, weave('#a8a48f', '#e8dfc6', 4), 0, -pi / 2)
  stand('lounge', -4.1, 0, 1.55, 1.15)
  solid(-4.1, 1.55, 0.86, 0.9)
  contact(-4.1, 1.55, 1.5, 1.5)
  cyl(-3.98, 0.44, 2.42, 0.44, 0.022, marble)
  cyl(-3.98, 0.22, 2.42, 0.03, 0.43, brass)
  cyl(-3.98, 0.012, 2.42, 0.28, 0.022, brass)
  solid(-3.98, 2.42, 0.4, 0.4)
  stack(-3.99, 0.452, 2.44, 2)
  stand('shelves', -4.27, 0, 3.74, pi)
  solid(-4.27, 3.73, 1.16, 0.5)
  for (const [y, from, n] of [[1.84, -4.72, 8], [1.5, -4.3, 13], [1.153, -4.72, 12]])
    for (let i = 0; i < n; i++) {
      const h = 0.19 + 0.05 * Math.abs(Math.sin(i * 2.3 + y))
      if (y > 1.8) continue
      box(from + i * 0.037, y + h / 2, 3.75, 0.031, h, 0.17, [0x9b4c36, moss, 0xe7dcc6, 0x475c63, 0xb98a3f][(i + n) % 5])
    }
  stand('vase', -4.6, 1.754, 3.74)
  stand('philo', -4.02, 1.754, 3.74, 2).scale.setScalar(0.42)
  plant(-1.8, 0, 3.6, 1)
  solid(-1.8, 3.6, 0.46, 0.46)
  box(-0.55, 0.8, 3.79, 1.3, 0.05, 0.34, walnut)
  box(-0.55, 0.7, 3.8, 1.2, 0.15, 0.3, walnut)
  for (const s of [-1, 1]) for (const d of [-1, 1]) cyl(-0.55 + s * 0.56, 0.32, 3.8 + d * 0.11, 0.026, 0.64, brass)
  solid(-0.55, 3.79, 1.3, 0.36)
  lamp(-0.98, 0.825, 3.79, 0.32)
  stand('bowl', -0.2, 0.825, 3.79, 0.4)
  art(-0.55, 3.931, 0.9, 1.05, pi)

  inRooms(() => {
    bedroom()
    dressing()
    study()
    // The children's room sits over the library and shares its shell.
    kit.rear(-1)
    box(-1.12, 1.54, 5.8, 0.16, 3.08, 3.5, plaster)
    const lifted = new T.Group()
    lifted.position.y = STOREY
    scene.add(lifted)
    childrensRoom({ scene: lifted, box, soft, oval, cyl, put, flat, brass, solid, action, surface, fabric: kit.fabric, contact, stand })
    // The bathroom sits over the laundry in the same way.
    kit.rear(1)
    ensuite({ ...tools, silver: kit.silver, action, motions, y: STOREY })
  })
  radiators({ stand, solid }, [[-1, -2.035], [-1, 2.035], [1, -2.035]])
  airCon({ scene, stand, texture: tools.texture, put, flat, motions, y: STOREY }, kit.cooling, action, [
    [1.365, 2.42, -2.55, pi / 2, [1.6, -2.55]],
    [-3.3, 2.48, -4.0, 0, [-3.3, -3.7]],
    [-1.6, 2.42, 4.18, 0, [-1.6, 4.5]],
  ])
  const open = balcony()

  function bedroom() {
    put(flat, 3.25, 0.011, -2.2, 3, 2.7, 1, weave('#d9d0bd', '#9a8565', 5), 0, -pi / 2)
    // A padded wall of vertical channels behind the bed.
    for (let i = 0; i < 13; i++) cushion(1.72 + i * 0.255, 0.76, -3.94, 0.262, 1.56, 0.11, 0x47604f)
    box(3.25, 1.45, -3.94, 3.36, 0.12, 0.13, walnut)
    const bed = stand('bed', 3.25, 0, -2.93)
    bed.scale.set(1.08, 1.04, 1.04)
    solid(3.25, -2.93, 1.84, 1.98)
    contact(3.25, -2.9, 2.6, 2.7)
    for (const s of [-1, 1]) {
      stand('bedside', 3.25 + s * 1.24, 0, -3.66).scale.setScalar(1.05)
      solid(3.25 + s * 1.24, -3.68, 0.48, 0.4)
      lamp(3.25 + s * 1.24, 0.484, -3.7, 0.3)
    }
    stack(4.42, 0.484, -3.5, 1)
    // Upholstered bench at the foot of the bed.
    cushion(3.25, 0.42, -1.62, 1.4, 0.15, 0.42, 0xb98a5e)
    box(3.25, 0.33, -1.62, 1.34, 0.045, 0.38, walnut)
    for (const s of [-1, 1]) for (const d of [-1, 1]) cyl(3.25 + s * 0.6, 0.16, -1.62 + d * 0.14, 0.032, 0.32, brass)
    solid(3.25, -1.62, 1.4, 0.42)
    contact(3.25, -1.62, 1.8, 0.8)
    // Chest of drawers, round mirror and a few things on top.
    box(3.62, 0.47, 3.73, 1.7, 0.74, 0.46, walnut)
    box(3.62, 0.86, 3.72, 1.74, 0.036, 0.5, marble)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) {
        const x = 3.62 + (i - 1) * 0.56,
          y = 0.29 + j * 0.355
        box(x, y, 3.489, 0.545, 0.34, 0.03, walnut)
        cyl(x, y, 3.462, 0.03, 0.03, brass, 0, pi / 2)
      }
    for (const s of [-1, 1]) for (const d of [-1, 1]) cyl(3.62 + s * 0.78, 0.05, 3.73 + d * 0.17, 0.035, 0.1, brass)
    solid(3.62, 3.73, 1.74, 0.5)
    contact(3.62, 3.7, 2.2, 0.9)
    glass(new T.CircleGeometry(0.42, 48), 3.62, 1.62, 3.945, pi, (p) => p.x > 1.4 && p.z < 3.9)
    cyl(3.62, 1.62, 3.968, 0.9, 0.036, walnut, 0, pi / 2)
    lamp(2.99, 0.878, 3.74, 0.34)
    stand('vase', 4.22, 0.878, 3.76)
    box(3.63, 0.888, 3.66, 0.34, 0.014, 0.2, brass)
    for (const [x, h, c] of [[3.54, 0.11, 0xd7b9a0], [3.63, 0.075, 0x8fa7a0], [3.71, 0.13, 0xe9dccb]]) {
      soft(x, 0.895 + h / 2, 3.66, 0.052, h, 0.038, c)
      cyl(x, 0.905 + h, 3.66, 0.021, 0.026, brass)
    }
    // Armchair by the balcony.
    put(flat, 2.75, 0.012, 2.1, 2.3, 1.9, 1, weave('#b4a992', '#5f6d5f', 5), 0, -pi / 2)
    cyl(2.62, 0.5, 2.02, 0.4, 0.022, marble)
    cyl(2.62, 0.25, 2.02, 0.028, 0.49, brass)
    cyl(2.62, 0.012, 2.02, 0.26, 0.022, brass)
    solid(2.62, 2.02, 0.34, 0.34)
    stand('saucer', 2.62, 0.512, 2.02)
    stand('cup', 2.62, 0.52, 2.02, 1)
    stand('lounge', 1.95, 0, 2.3, 0.9)
    solid(1.95, 2.3, 0.8, 0.86)
    contact(1.95, 2.3, 1.4, 1.4)
    plant(4.55, 0, 0.05, 1)
    solid(4.55, 0.05, 0.42, 0.42)
    contact(4.55, 0.05, 0.9, 0.9)
    stand('basket', 1.68, 0, 0.0, 0.1).scale.setScalar(1.2)
    cushion(1.68, 0.13, 0.0, 0.38, 0.14, 0.28, 0xc9b08b, 0.1)
  }

  function glass(shape, x, y, z, ry, inFront) {
    const m = new Reflector(shape, { textureWidth: mobile ? 256 : 640, textureHeight: mobile ? 384 : 900, multisample: 0, clipBias: 0.002, color: 0x8b8b89 })
    m.position.set(x, y + STOREY, z)
    m.rotation.y = ry
    kit.silver(m, inFront, STOREY)
    scene.add(m)
  }

  // Walk-in wardrobe: open walnut bays round three sides with an island in the middle.
  function dressing() {
    const wear = garments(),
      { wood, hook } = hanger(),
      shoe = shoes(),
      bag = bags()
    let seed = 71
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const pick = (list) => list[Math.floor(rnd() * list.length)]
    const wool = [0x2b3440, 0x5b5148, 0x7a6a58, 0x1f2523, 0x8c7f70, 0x46302a, 0x47584f],
      cotton = [0xf1ede4, 0xdfe6ea, 0xb9cbd6, 0xe9d9c4, 0x6f8aa0, 0xcf9d86, 0x9aa78f, 0xf6f3ec],
      silk = [0x7b2f33, 0x274b4a, 0xc58b74, 0x1e2430, 0xd9c7a4, 0x5b6b8a, 0x99506a]
    const top = 2.42,
      deep = 0.56
    // Local axes: u along the wall, v out into the room.
    function side(x, z, ry, length, bays) {
      const c = Math.cos(ry),
        s = Math.sin(ry)
      const at = (u, v) => [x + u * c + v * s, z - u * s + v * c]
      const b = (u, y, v, w, h, d, m, rx = 0) => {
        const [X, Z] = at(u, v)
        box(X, y, Z, w, h, d, m, ry, rx)
      }
      const place = (shape, u, y, v, m, turn = 0, k = 1) => {
        const [X, Z] = at(u, v)
        put(shape, X, y, Z, k, k, k, m, ry + turn)
      }
      const [mx, mz] = at(0, deep / 2)
      solid(mx, mz, Math.abs(c) * length + Math.abs(s) * deep, Math.abs(s) * length + Math.abs(c) * deep)
      const w = length / bays.length
      b(0, top / 2 + 0.03, 0.012, length, top - 0.06, 0.02, walnut)
      b(0, top + 0.012, deep / 2, length, 0.036, deep, walnut)
      b(0, 0.04, deep / 2 - 0.02, length, 0.08, deep - 0.06, walnut)
      b(0, (top + 3.08) / 2 + 0.015, deep / 2 - 0.01, length, 3.05 - top, deep - 0.04, chalk)
      for (let i = 0; i <= bays.length; i++) b(-length / 2 + i * w + (i ? -0.011 : 0.011), top / 2 + 0.03, deep / 2, 0.022, top - 0.06, deep, walnut)
      bays.forEach((kind, i) => {
        const u = -length / 2 + (i + 0.5) * w,
          inner = w - 0.044
        const shelf = (y, d = deep - 0.03) => b(u, y, 0.02 + d / 2, inner, 0.024, d, walnut)
        const strip = (y) => b(u, y - 0.017, deep - 0.05, inner - 0.02, 0.009, 0.014, warm)
        const drawers = (from, to, n) => {
          const h = (to - from) / n
          b(u, (from + to) / 2, deep / 2, inner, to - from, deep - 0.04, ink)
          for (let j = 0; j < n; j++) {
            b(u, from + (j + 0.5) * h, deep - 0.012, inner - 0.006, h - 0.008, 0.022, walnut)
            b(u, from + (j + 0.82) * h, deep + 0.004, 0.16, 0.011, 0.014, metal)
          }
          shelf(to + 0.012, deep - 0.012)
        }
        const rail = (y, choices, colours, gapSize) => {
          const [X, Z] = at(u, 0.29)
          put(tools.tube, X, y, Z, 0.024, inner, 0.024, metal, ry, 0, pi / 2)
          const n = Math.floor((inner - 0.1) / gapSize)
          // Clothes are grouped by kind and hang a little unevenly.
          for (let j = 0; j < n; j++) {
            const v = (j / n) * choices.length
            const name = choices[Math.floor(v)]
            const along = u - inner / 2 + 0.07 + j * gapSize + rnd() * 0.012
            const twist = pi / 2 + (rnd() - 0.5) * 0.16
            const drop = y - 0.092
            place(wear[name], along, drop, 0.29, dyed(pick(colours[Math.floor(v)])), twist)
            place(wood, along, drop, 0.29, 0xa8794f, twist)
            place(hook, along, drop, 0.29, metal, twist)
          }
        }
        const folded = (y, n) => {
          for (let q = 0; q < 2; q++) {
            const x0 = u + (q - 0.5) * inner * 0.48,
              tone = pick([wool, cotton])
            for (let k = 0; k < n + (q ? 0 : -1); k++) {
              const [X, Z] = at(x0 + (rnd() - 0.5) * 0.012, 0.29)
              soft(X, y + 0.034 + k * 0.055, Z, inner * 0.42, 0.062, 0.34, dyed(pick(tone)), ry + (rnd() - 0.5) * 0.05)
            }
          }
        }
        if (kind === 'shirts') {
          rail(2.2, ['shirt', 'shirt', 'jacket'], [cotton, cotton, wool], 0.056)
          shelf(1.3)
          strip(1.3)
          rail(1.18, ['trousers'], [wool], 0.062)
          strip(top)
        } else if (kind === 'long') {
          drawers(0.09, 0.62, 2)
          rail(2.2, i % 2 ? ['dress', 'dress', 'coat'] : ['coat', 'dress'], i % 2 ? [silk, silk, wool] : [wool, silk], 0.075)
          strip(top)
        } else if (kind === 'folded') {
          drawers(0.09, 0.98, 4)
          for (const y of [1.36, 1.72, 2.08]) {
            shelf(y)
            strip(y)
          }
          folded(1.004, 5)
          folded(1.372, 4)
          folded(1.732, 5)
          const [X, Z] = at(u, 0.28)
          cyl(X, 2.19, Z, 0.36, 0.17, 0xd8c3a0)
          cyl(X, 2.282, Z, 0.375, 0.035, 0x3a4a44)
          strip(top)
        } else if (kind === 'shoes') {
          for (let j = 0; j < 7; j++) {
            const y = 0.09 + j * 0.325
            if (j) {
              shelf(y)
              strip(y)
            }
            const n = Math.floor(inner / 0.24)
            for (let q = 0; q < n; q++) {
              const boots = j < 1,
                x0 = u + (q - (n - 1) / 2) * (inner / n)
              const color = pick(boots ? [0x3a2418, 0x1b1a1a, 0x7a4a2b] : [0xf2efe8, 0x2a2b2e, 0x8a5433, 0xc9b59a, 0x99402f, 0x33495c])
              for (const e of [-1, 1]) {
                const tilt = e * 0.05
                place(boots ? shoe.boot : shoe.trainer, x0 + e * 0.052, y + 0.013, 0.3, color, tilt)
                place(shoe.sole, x0 + e * 0.052, y + 0.012, 0.3, boots || rnd() < 0.3 ? 0x2b211b : 0xf4f1ea, tilt)
                if (!boots) place(shoe.mouth, x0 + e * 0.052, y + 0.012, 0.3, 0x191512, tilt)
              }
            }
          }
          strip(top)
        } else {
          drawers(0.09, 0.62, 2)
          for (const y of [1.07, 1.52, 1.97]) {
            shelf(y)
            strip(y)
          }
          for (const y of [0.646, 1.084, 1.534, 1.984]) {
            const n = y > 1.9 ? 1 : 2
            for (let q = 0; q < n; q++) {
              const color = pick([0x7a3f28, 0x23272c, 0xb98a5e, 0x6b1f2a, 0x37504a, 0xd8c7ad])
              const x0 = u + (n > 1 ? (q - 0.5) * 0.28 : 0),
                k = n > 1 ? 0.84 : 1.15
              place(bag.body, x0, y, 0.3, color, 0.1 - q * 0.2, k)
              place(bag.handle, x0, y, 0.3, color, 0.1 - q * 0.2, k)
              const [X, Z] = at(x0, 0.3 + 0.075 * k)
              oval(X, y + 0.125 * k, Z, 0.022, 0.016, 0.012, metal, ry)
            }
          }
          strip(top)
        }
      })
    }
    side(-1.837, -2.26, pi / 2, 3.32, ['folded', 'shirts', 'long', 'shirts'])
    side(-0.3, -4, 0, 1.92, ['shoes', 'bags', 'shoes'])
    side(1.237, -2.88, -pi / 2, 2.08, ['long', 'shirts', 'folded'])
    // Island with a glass-topped tray, a scarf and watches.
    put(flat, -0.3, 0.011, -1.75, 1.7, 2.3, 1, weave('#cfc3ae', '#7d6a50', 4), 0, -pi / 2)
    box(-0.3, 0.45, -2.05, 0.52, 0.82, 1.02, walnut)
    box(-0.3, 0.88, -2.05, 0.57, 0.036, 1.07, marble)
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++) {
        box(-0.3 + s * 0.268, 0.2 + j * 0.265, -2.05, 0.02, 0.255, 0.99, walnut)
        box(-0.3 + s * 0.284, 0.28 + j * 0.265, -2.05, 0.014, 0.011, 0.2, brass)
      }
    solid(-0.3, -2.05, 0.57, 1.07)
    contact(-0.3, -2.05, 1.1, 1.6)
    box(-0.3, 0.905, -2.3, 0.36, 0.018, 0.26, 0x33483f)
    for (let i = 0; i < 4; i++) {
      put(tools.ring, -0.42 + i * 0.08, 0.922, -2.3, 0.7, 0.7, 0.7, i % 2 ? brass : tools.steel, 0, pi / 2)
      cyl(-0.42 + i * 0.08, 0.921, -2.27, 0.03, 0.007, i % 2 ? 0x1c2a33 : 0xf1ece0)
    }
    stand('vase', -0.3, 0.898, -1.7).scale.setScalar(0.8)
    cushion(-0.3, 0.927, -1.96, 0.28, 0.055, 0.2, 0xa34a3c, 0.2)
    // Full-length mirror beside the door.
    glass(new T.PlaneGeometry(0.76, 1.96), 0.2, 1.12, -0.535, pi, (p) => p.x > -1.9 && p.x < 1.3 && p.z < -0.53)
    box(0.2, 1.12, -0.522, 0.83, 2.03, 0.02, brass)
    stand('basket', -1.05, 0, -0.76, 0.1)
    art(-1.1, -0.531, 0.7, 0.82, pi)
  }

  function study() {
    put(flat, -3.45, 0.011, -2.3, 2.3, 2.2, 1, weave('#7f8f8a', '#d9d2bd', 5), 0, -pi / 2)
    // Desk under the window.
    box(-4.6, 0.735, -2.035, 0.68, 0.04, 1.6, walnut)
    for (const s of [-1, 1]) for (const d of [-1, 1]) box(-4.6 + d * 0.3, 0.36, -2.035 + s * 0.76, 0.035, 0.715, 0.035, iron)
    box(-4.6, 0.655, -2.5, 0.6, 0.12, 0.5, walnut)
    cyl(-4.29, 0.655, -2.5, 0.026, 0.026, brass, 0, 0, pi / 2)
    solid(-4.6, -2.035, 0.68, 1.6)
    contact(-4.6, -2.035, 1.2, 2)
    stand('chair', -3.98, 0, -2.0, -pi / 2 - 0.12)
    solid(-3.98, -2.0, 0.5, 0.5)
    // Laptop, lamp, notebooks and pens.
    const screen = surface(512, 320, (c, w, h) => {
      const sky = c.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, '#24455f')
      sky.addColorStop(1, '#d9905f')
      c.fillStyle = sky
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#f7f4ecee'
      c.fillRect(60, 46, 290, 214)
      c.fillStyle = '#31545a'
      c.font = '650 24px Inter'
      c.fillText('Shopping list', 82, 86)
      for (let i = 0; i < 6; i++) {
        c.fillStyle = '#31545a99'
        c.fillRect(82, 108 + i * 24, 9, 9)
        c.fillRect(102, 109 + i * 24, 90 + ((i * 67) % 120), 7)
      }
    }, 0.3)
    screen.emissive = new T.Color(0xffffff)
    screen.emissiveMap = screen.map
    screen.emissiveIntensity = 0.6
    box(-4.56, 0.763, -2.0, 0.225, 0.013, 0.325, tools.steel)
    box(-4.545, 0.7705, -2.0, 0.1, 0.002, 0.28, ink)
    box(-4.7, 0.872, -2.0, 0.008, 0.215, 0.325, tools.steel, 0, 0, 0.22)
    put(flat, -4.694, 0.873, -2.0, 0.305, 0.195, 1, screen, pi / 2, -0.22)
    lamp(-4.7, 0.755, -1.44, 0.3)
    stack(-4.62, 0.755, -2.62, 2)
    cyl(-4.75, 0.805, -2.36, 0.075, 0.1, moss)
    for (let i = 0; i < 5; i++) cyl(-4.75 + 0.015 * Math.cos(i * 2.4), 0.87, -2.36 + 0.015 * Math.sin(i * 2.4), 0.007, 0.16, [0xd29b3c, 0x9b3f31, 0x2f4d62][i % 3], 0, 0.12 * Math.cos(i), 0.12 * Math.sin(i))
    // Sofa for guests, book wall and a low table.
    stand('sofa', -3.32, 0, -3.42).scale.set(0.92, 1, 1)
    solid(-3.32, -3.42, 2.4, 1)
    contact(-3.32, -3.42, 3.2, 1.7)
    cushion(-4.1, 0.62, -3.42, 0.44, 0.4, 0.16, 0x2f5a5d, 0.3, -0.25)
    cushion(-2.56, 0.62, -3.42, 0.44, 0.4, 0.16, 0xc78d44, -0.3, -0.25)
    art(-3.8, -3.931, 0.78, 0.95)
    art(-2.85, -3.931, 0.78, 0.95)
    box(-2.13, 1.2, -1.62, 0.34, 2.4, 0.03, walnut)
    box(-2.13, 1.2, -2.78, 0.34, 2.4, 0.03, walnut)
    box(-1.972, 1.2, -2.2, 0.016, 2.4, 1.17, walnut)
    for (let j = 0; j <= 6; j++) {
      const y = 0.06 + j * 0.386
      box(-2.13, y, -2.2, 0.34, 0.03, 1.15, walnut)
      if (j === 6) continue
      let z = -2.74
      while (z < -1.72) {
        const w = 0.022 + 0.02 * Math.abs(Math.sin(z * 91 + j)),
          h = 0.2 + 0.09 * Math.abs(Math.sin(z * 37 + j * 2))
        if (Math.sin(z * 9 + j * 2.1) > 0.62) {
          z += 0.05
          continue
        }
        box(-2.14, y + 0.016 + h / 2, z + w / 2, 0.19, h, w - 0.002, [0x9b4c36, moss, 0xe7dcc6, 0x475c63, 0xb98a3f, 0x2f3438, 0x7c5a4a][Math.floor(Math.abs(Math.sin(z * 53 + j)) * 7)])
        z += w
      }
    }
    solid(-2.13, -2.2, 0.34, 1.2)
    stand('globe', -2.2, 2.392, -2.45).scale.setScalar(0.9)
    stand('philo', -2.2, 2.392, -1.95).scale.setScalar(0.45)
    plant(-2.35, 0, -0.92, 1).scale.setScalar(0.85)
    solid(-2.35, -0.92, 0.4, 0.4)
  }

  // French doors and a small iron balcony over the street.
  function balcony() {
    const y0 = -0.03,
      z0 = 0.55,
      z1 = 3.52,
      x1 = 6.36
    for (const e of [-1, 1]) {
      const z = 2.035 + e * 0.91
      box(5.09, 1.335, 2.035 + e * 0.65, 0.18, 2.67, 0.08, chalk)
      box(5.09, 0.2, z, 0.12, 0.4, 0.46, chalk)
      box(5.09, 2.64, z, 0.12, 0.07, 0.46, chalk)
      box(5.09, 1.52, z, 0.05, 2.2, 0.028, chalk)
      for (let j = 0; j < 4; j++) box(5.09, 0.42 + j * 0.555, z, 0.05, 0.03, 0.46, chalk)
    }
    box(5.09, 2.66, 2.035, 0.18, 0.06, 1.3, chalk)
    box(5.09, 0.008, 2.035, 0.2, 0.03, 1.3, walnut)
    const pane = new T.MeshStandardMaterial({ color: 0xdfe9ec, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.13, depthWrite: false })
    const leaves = []
    for (const e of [-1, 1]) {
      const leaf = new T.Group()
      leaf.position.set(5.14, STOREY, 2.035 + e * 0.61)
      scene.add(leaf)
      const p = (z, y, w, h, m = chalk, d = 0.045, x = 0) => kit.panel(leaf, x, y, -e * z, d, h, w, m)
      for (const z of [0.035, 0.572]) p(z, 1.33, 0.07, 2.58)
      for (const [y, h] of [[0.16, 0.24], [2.585, 0.075], [1.02, 0.07]]) p(0.304, y, 0.48, h)
      p(0.304, 1.8, 0.024, 1.5, chalk, 0.03)
      p(0.304, 1.55, 0.48, 0.024, chalk, 0.03)
      p(0.304, 2.06, 0.48, 0.024, chalk, 0.03)
      p(0.304, 1.42, 0.48, 2.28, pane, 0.006).renderOrder = 2
      for (const x of [-0.045, 0.045]) p(0.545, 1.06, 0.1, 0.018, metal, 0.018, x)
      for (const y of [0.3, 1.3, 2.4]) p(0.0, y, 0.03, 0.11, metal, 0.05)
      leaves.push([leaf, e])
    }
    const shut = { x: 5.09, z: 2.035, w: 0.12, d: 1.3 }
    walls.push(shut)
    let open = false,
      amount = 0
    motions.push((dt) => {
      amount = T.MathUtils.damp(amount, Number(open), 5, dt)
      for (const [leaf, e] of leaves) leaf.rotation.y = e * amount * 2.86
      shut.w = amount > 0.45 ? -2 : 0.12
    })
    const clear = (p) => Math.abs(p.x - 5.15) > 0.5 || Math.abs(p.z - 2.035) > 1.1
    action(5.09, 2.035, 'Balcony', () => (open ? 'Close doors' : 'Open doors'), () => (open = !open), 1.5, (p) => !open || clear(p))
    // Stone slab on scrolled brackets.
    box((5.18 + x1) / 2, y0 - 0.07, (z0 + z1) / 2, x1 - 5.18, 0.14, z1 - z0, finishes.stone)
    box((5.18 + x1) / 2 + 0.02, y0 - 0.02, (z0 + z1) / 2, x1 - 5.14, 0.035, z1 - z0 + 0.08, finishes.stone)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) box(5.33 + i * 0.29, y0 + 0.002, z0 + 0.2 + j * 0.366, 0.284, 0.012, 0.36, (i + j) % 2 ? 0x8b8d88 : 0xd8d3c6)
    for (const z of [z0 + 0.35, z1 - 0.35]) {
      box(5.55, y0 - 0.24, z, 0.7, 0.2, 0.13, finishes.stone)
      box(5.36, y0 - 0.42, z, 0.32, 0.22, 0.13, finishes.stone)
    }
    solid(x1 + 0.02, (z0 + z1) / 2, 0.1, z1 - z0 + 0.2)
    for (const z of [z0 - 0.02, z1 + 0.02]) solid(5.77, z, 1.3, 0.1)
    // Wrought iron, with a ring in every second gap.
    const bar = tools.rod,
      loop = new T.TorusGeometry(0.05, 0.0055, 8, 24)
    const fence = (xa, za, xb, zb) => {
      const l = Math.hypot(xb - xa, zb - za),
        ry = Math.atan2(-(zb - za), xb - xa)
      const mx = (xa + xb) / 2,
        mz = (za + zb) / 2
      box(mx, 1.05, mz, l + 0.05, 0.028, 0.055, iron, ry)
      for (const y of [0.92, 0.8, 0.09]) box(mx, y, mz, l, 0.014, 0.018, iron, ry)
      const n = Math.round(l / 0.115)
      for (let i = 0; i <= n; i++) {
        const x = xa + ((xb - xa) * i) / n,
          z = za + ((zb - za) * i) / n
        put(bar, x, 0.49, z, 1, 0.94, 1, iron)
        if (i < n) put(loop, x + (xb - xa) / n / 2, 0.86, z + (zb - za) / n / 2, 1, 1, 1, iron, ry)
      }
      for (const [x, z] of [[xa, za], [xb, zb]]) {
        box(x, 0.54, z, 0.035, 1.1, 0.035, iron)
        oval(x, 1.12, z, 0.055, 0.06, 0.055, iron)
      }
    }
    fence(5.22, z0 + 0.04, x1 - 0.05, z0 + 0.04)
    fence(x1 - 0.05, z0 + 0.04, x1 - 0.05, z1 - 0.04)
    fence(x1 - 0.05, z1 - 0.04, 5.22, z1 - 0.04)
    // Bistro table, folding chairs and planted troughs on the rail.
    const cx = 5.92,
      cz = 3.02
    cyl(cx, 0.7, cz, 0.54, 0.018, iron)
    cyl(cx, 0.35, cz, 0.026, 0.7, iron)
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * pi) / 3
      box(cx + 0.12 * Math.cos(a), 0.03, cz + 0.12 * Math.sin(a), 0.26, 0.016, 0.022, iron, -a, 0, 0)
    }
    solid(cx, cz, 0.5, 0.5)
    stand('saucer', cx - 0.1, 0.71, cz - 0.08)
    stand('cup', cx - 0.1, 0.718, cz - 0.08, 2)
    stand('aloe', cx + 0.12, 0.71, cz + 0.08).scale.setScalar(0.62)
    const seat = (x, z, ry) => {
      const c = Math.cos(ry),
        s = Math.sin(ry)
      const b = (u, y, v, w, h, d, m, rx = 0) => box(x + u * c + v * s, y, z - u * s + v * c, w, h, d, m, ry, rx)
      for (let i = 0; i < 5; i++) b(0, 0.45, -0.15 + i * 0.075, 0.38, 0.016, 0.055, 0x3f6156)
      for (const e of [-1, 1]) {
        b(e * 0.19, 0.225, 0, 0.016, 0.58, 0.022, iron, 0.66)
        b(e * 0.19, 0.44, -0.03, 0.016, 0.98, 0.022, iron, -0.4)
      }
      for (const y of [0.72, 0.81]) b(0, y, -0.15 - (y - 0.45) * 0.42, 0.38, 0.055, 0.014, 0x3f6156, -0.4)
    }
    seat(5.86, 1.02, 0.25)
    solid(5.86, 0.95, 0.44, 0.4)
    const troughs = [[x1 - 0.19, 1.25], [x1 - 0.19, 2.25]]
    for (const [x, z] of troughs) {
      box(x, 0.68, z, 0.17, 0.17, 0.72, 0x4b3a2e)
      box(x, 0.765, z, 0.14, 0.012, 0.68, 0x2c2019)
      for (let i = 0; i < 4; i++) stand(i % 2 ? 'philo' : 'aloe', x, 0.7, z - 0.25 + i * 0.166, i * 1.7).scale.setScalar(i % 2 ? 0.62 : 0.8)
    }
    oval(5.24, 1.95, 0.72, 0.13, 0.2, 0.13, warm)
    cyl(5.24, 2.09, 0.72, 0.15, 0.03, iron)
    cyl(5.24, 1.84, 0.72, 0.08, 0.03, iron)
    return () => open
  }
  return { open }
}

// The outside of the house and its neighbours, seen from the balcony and through open windows.
export function frontage({ box, cyl, brick, stone, slate, glazing, chalk }) {
  for (const s of [-1, 1]) {
    const skin = (y0, y1, z0, z1, m = brick) => box(s * 5.2, (y0 + y1) / 2, (z0 + z1) / 2, 0.05, y1 - y0, z1 - z0, m)
    const windows = [-2.035, 2.035].map((z) => [z - 1.17, z + 1.17])
    for (const [base, holes, sill, head] of [
      [0, [...windows, [4.98, 6.62]], 0.56, 2.68],
      [STOREY, [...windows, [4.98, 6.62]], 0.56, 2.68],
    ]) {
      let from = -8
      for (const [a, b] of holes) {
        skin(base - 0.2, base + 3.1, from, a)
        const doors = s > 0 && base && a > 0 && a < 4
        if (!doors) {
          skin(base - 0.2, base + sill, a, b)
          box(s * 5.25, base + sill, (a + b) / 2, 0.2, 0.09, b - a + 0.16, stone)
        }
        skin(base + head, base + 3.1, a, b)
        box(s * 5.23, base + head + 0.09, (a + b) / 2, 0.05, 0.2, b - a + 0.22, stone)
        from = b
      }
      skin(base - 0.2, base + 3.1, from, 8)
    }
    box(s * 5.24, STOREY - 0.2, 0, 0.13, 0.16, 16, stone)
    box(s * 5.3, STOREY * 2 + 0.02, 0, 0.36, 0.24, 16.2, stone)
    box(s * 5.12, STOREY * 2 + 0.4, 0, 0.22, 0.6, 16, brick)
    box(s * 5.14, STOREY * 2 + 0.72, 0, 0.3, 0.07, 16.1, stone)
  }
  return { slate, glazing, chalk, cyl }
}
export { STAIR }
