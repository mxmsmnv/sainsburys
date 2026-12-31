import { keep } from './release.js'
import { weather, climate } from './seasons.js'
import { appliance, pieces } from './appliances.js'
import { looseShape } from './greengrocer.js'
import * as T from 'three'

// A tall fridge freezer. Food sits on the glass shelves of the model and shares the apartment batches.
export function refrigerator({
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
}) {
  const x = 2.76,
    z = -3.055,
    edge = 0x849494,
    pi = Math.PI
  const glass = new T.MeshStandardMaterial({
    color: 0xbde2ee,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  })
  const light = new T.PointLight(0xe1f5ff, 0, 1.9, 1)
  light.position.set(x, 1.86, z + 0.12)
  scene.add(light)
  const led = new T.MeshBasicMaterial()
  const b = (u, y, v, w, h, d, c) => box(x + u, y, z + v, w, h, d, c)
  solid(x, z - 0.49, 0.74, 0.86)
  const cabinet = appliance('fridge', 'body')
  const freezer = appliance('fridge', 'lower')
  for (const part of [cabinet, freezer]) {
    part.position.set(x, 0, z)
    scene.add(part)
  }
  b(0, 2.13, -0.4, 0.3, 0.008, 0.05, led)
  // Real groceries. Each kind is drawn once for all its copies, and only while the door is open.
  const food = new T.Group()
  food.position.set(x, 0, z)
  food.visible = false
  scene.add(food)
  const spot = new T.Object3D()
  const tally = new Map()
  // Shop goods fill a unit cube, so they are given a size. The rest are already in metres.
  const lay = (name, u, y, v, { size, ry = 0, rx = 0, rz = 0, k = 1, parent = food } = {}) => {
    const loose = size && looseShape(name)
    const list = loose ? [loose, ...loose.extra] : pieces(name)
    const key = name + parent.id
    if (!tally.has(key)) tally.set(key, { list, parent, at: [] })
    spot.position.set(u, y + (size ? size[1] / 2 : 0), v)
    spot.rotation.set(rx, ry, rz, 'YXZ')
    spot.scale.set(...(size || [k, k, k]))
    spot.updateMatrix()
    tally.get(key).at.push(spot.matrix.clone())
  }
  const pour = () => {
    for (const { list, parent, at } of tally.values())
      for (const { geometry, material } of list) {
        const m = new T.InstancedMesh(geometry, material, at.length)
        at.forEach((matrix, i) => m.setMatrixAt(i, matrix))
        m.receiveShadow = true
        parent.add(m)
      }
    tally.clear()
  }
  const jam = [0.074, 0.1, 0.074],
    ketchup = [0.082, 0.175, 0.052],
    milk = [0.09, 0.225, 0.09]
  // Top shelf: butter, spreads and last night's leftovers.
  lay('butter', -0.17, 1.92, -0.36, { ry: 0.12, k: 0.95 })
  lay('spread', -0.015, 1.92, -0.33, { ry: 0.5 })
  lay('spread', -0.01, 1.974, -0.335, { ry: 1.1 })
  lay('box', 0.17, 1.92, -0.39, { ry: pi / 2, k: 0.82 })
  lay('box', 0.17, 2.0, -0.39, { ry: pi / 2 + 0.06, k: 0.82 })
  // Yogurt, eggs and jars.
  lay('yogurt', -0.19, 1.717, -0.35, { size: [0.135, 0.062, 0.135] })
  lay('yogurt', -0.19, 1.78, -0.352, { size: [0.135, 0.062, 0.135], ry: 0.05 })
  lay('eggs', 0.0, 1.717, -0.37, { size: [0.21, 0.07, 0.11], ry: pi / 2 + 0.05 })
  for (const [u, v] of [[0.12, -0.32], [0.205, -0.33], [0.16, -0.42]]) lay('jam', u, 1.717, v, { size: jam, ry: u * 9 })
  // Tall shelf: milk, juice, beer and a cut of meat on a plate.
  for (const [u, v, r] of [[-0.225, -0.33, 0.1], [-0.13, -0.335, -0.08], [-0.18, -0.43, 0.4]]) lay('milk', u, 1.35, v, { size: milk, ry: r })
  for (const [u, v] of [[-0.03, -0.34], [0.065, -0.345]]) lay('juice', u, 1.35, v, { ry: u * 2 })
  for (const [u, v] of [[0.155, -0.33], [0.22, -0.34], [0.19, -0.4], [0.13, -0.41]]) lay('beer', u, 1.35, v, { ry: u * 20 })
  // Drawers: roots and greens on the left, salad and fruit on the right.
  for (let i = 0; i < 6; i++) lay('carrot', -0.235 + (i % 3) * 0.035, 1.075 + Math.floor(i / 3) * 0.028, -0.4, { ry: 0.08 * (i % 3) - 0.05 })
  lay('broccoli', -0.09, 1.078, -0.36, { ry: 0.4 })
  lay('broccoli', -0.1, 1.075, -0.5, { ry: 1.9 })
  lay('pepper', -0.17, 1.135, -0.34, { ry: 1 })
  lay('pepper', -0.19, 1.13, -0.47, { ry: 2.4, rz: 0.5 })
  lay('cabbage', 0.215, 1.07, -0.46, { k: 0.86 })
  for (let i = 0; i < 7; i++) lay('tomato', 0.07 + (i % 3) * 0.066, 1.075 + (i > 5 ? 0.05 : 0), -0.31 - Math.floor((i % 6) / 3) * 0.066, { ry: i * 2 })
  lay('cucumber', 0.11, 1.08, -0.47, { ry: 0.12, k: 0.8 })
  lay('cucumber', 0.11, 1.112, -0.49, { ry: -0.08, k: 0.8 })
  for (const [u, v] of [[0.08, -0.55], [0.15, -0.56]]) lay('lemon', u, 1.08, v, { size: [0.075, 0.055, 0.055], ry: u * 20 })
  let open = false
  const screen = texture(384, 672, () => {})
  keep(screen.map)
  screen.transparent = false
  let last = '',
    groceries = []
  const slider = document.getElementById('hourSlider')
  function refresh() {
    const minutes = Number(slider.value)
    const time =
      String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0')
    const condition =
      weather.value.y > 0
        ? 'Snow'
        : weather.value.x > 0
          ? 'Rain'
          : climate.value.x < 0.25
            ? 'Clear night'
            : 'Fair'
    if (last === time + condition) return
    last = time + condition
    const c = screen.map.image.getContext('2d')
    const sky = c.createLinearGradient(0, 0, 180, 500)
    sky.addColorStop(0, '#203258')
    sky.addColorStop(0.43, '#378689')
    sky.addColorStop(1, '#0e1b2b')
    c.fillStyle = sky
    c.fillRect(0, 0, 384, 672)
    function text(t, x, y, size, color = '#fff') {
      c.fillStyle = color
      c.font = 'bold ' + size + 'px Inter, sans-serif'
      c.fillText(t, x, y, 334)
    }
    text('KNIGHTSBRIDGE', 26, 48, 21)
    text(time, 22, 143, 92)
    text(condition + '  ·  ' + ['Spring', 'Summer', 'Autumn', 'Winter'][climate.value.w], 28, 189, 29)
    for (let i = 0; i < 2; i++) {
      c.fillStyle = '#102336cf'
      c.beginPath()
      c.roundRect(20 + 176 * i, 230, 166, 130, 18)
      c.fill()
      text(i ? 'FREEZER' : 'FRIDGE', 40 + 176 * i, 269, 20, '#a9e8f1')
      text(i ? '−18°C' : '4°C', 40 + 176 * i, 334, 43)
    }
    text('In the kitchen', 25, 416, 34)
    text(String(groceries.length), 306, 416, 32, '#ffba5c')
    const items = [...new Set(groceries)]
    if (!items.length) text('No groceries left', 25, 490, 25)
    items.slice(0, 3).forEach((name, i) => {
      const y = 476 + i * 59
      c.fillStyle = '#324457'
      c.fillRect(25, y - 38, 334, 2)
      text(name.length > 22 ? name.slice(0, 21) + '…' : name, 26, y, 25)
    })
    c.fillStyle = '#fefefe'
    c.fillRect(144, 647, 96, 5)
    screen.map.needsUpdate = true
  }
  motions.push(refresh)
  // The upper door swings on its right-hand hinge with the shelves and bottles attached.
  const hinge = 0.352,
    back = -0.112
  const door = new T.Group()
  door.position.set(x + hinge, 0, z + back)
  const leaf = appliance('fridge', 'upper')
  leaf.position.set(-hinge, 0, -back)
  door.add(leaf)
  scene.add(door)
  const front = (u, y, v, w, h, d, c) => panel(door, u - hinge, y, v - back, w, h, d, c)
  // Bottles stand on the shelves of the door and swing with it.
  const kept = new T.Group()
  kept.position.set(-hinge, 0, -back)
  kept.visible = false
  door.add(kept)
  lay('water', -0.2, 1.165, -0.16, { size: [0.078, 0.27, 0.078], parent: kept })
  lay('milk', -0.1, 1.165, -0.16, { size: [0.084, 0.215, 0.084], ry: 3.3, parent: kept })
  lay('ketchup', 0.0, 1.165, -0.16, { size: ketchup, ry: pi, parent: kept })
  lay('juice', 0.095, 1.165, -0.16, { ry: pi, k: 0.92, parent: kept })
  lay('beer', 0.185, 1.165, -0.16, { ry: 2, parent: kept })
  for (const u of [-0.16, -0.07, 0.02]) lay('jam', u, 1.915, -0.16, { size: jam, ry: u * 30, parent: kept })
  lay('spread', 0.13, 1.915, -0.16, { ry: 3.4, k: 0.86, parent: kept })
  pour()
  // Slim family display, flush with the door.
  front(0.02, 1.66, -0.03, 0.25, 0.43, 0.012, 0x101418)
  const meter = new T.Mesh(flat, screen)
  meter.position.set(0.02 - hinge, 1.66, -0.0235 - back)
  meter.scale.set(0.234, 0.409, 1)
  door.add(meter)
  const stop = { x: x + 0.36, z: z, w: 0.12, d: 0.01 }
  walls.push(stop)
  motions.push((dt) => {
    door.rotation.y = T.MathUtils.damp(door.rotation.y, open ? 1.66 : 0, 6, dt)
    food.visible = kept.visible = door.rotation.y > 0.02
    const swing = Math.abs(Math.sin(door.rotation.y))
    stop.d = 0.01 + 0.7 * swing
    stop.z = z + back + stop.d / 2
    light.intensity = T.MathUtils.smoothstep(door.rotation.y, 0.055, 0.42) * 0.62
    led.color.set(light.intensity > 0.01 ? 0xf0ffff : edge)
  })
  action(
    x,
    z,
    'Fridge',
    () => (open ? 'Close' : 'Open'),
    () => {
      open = !open
    },
    1.72,
  )
  return (items) => {
    groceries = items
    last = ''
    refresh()
  }
}
