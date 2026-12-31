import { keep } from './release.js'
import { weather, climate } from './seasons.js'
import { appliance } from './appliances.js'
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
    ice = 0xe5eeef,
    edge = 0x849494,
    dark = 0x273233,
    blue = 0x276ba5,
    green = 0x28664c,
    red = 0xb33527,
    gold = 0xf4b038
  const glass = new T.MeshStandardMaterial({
    color: 0xbde2ee,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  })
  const light = new T.PointLight(0xe1f5ff, 0, 1.3)
  light.position.set(x, 1.98, z - 0.24)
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
  function label(u, y, v, w, h, title, color, subtitle = '', curved = false) {
    const mat = surface(256, 128, (c, W, H) => {
      c.fillStyle = color
      c.fillRect(0, 0, W, H)
      c.fillStyle = 'white'
      c.textAlign = 'center'
      c.font = 'bold 53px Inter, sans-serif'
      c.fillText(title, 128, subtitle ? 65 : 82, 232)
      c.font = 'bold 25px Inter, sans-serif'
      c.fillText(subtitle, 128, 104, 221)
    })
    if (curved)
      put(new T.CylinderGeometry(0.0495, 0.0495, h, 32, 1, true, -1.17, 2.34), x + u, y, z + v, 1, 1, 1, mat)
    else put(flat, x + u, y, z + v, w, h, 1, mat)
  }
  // Loose produce in the two drawers.
  for (const s of [-1, 1])
    for (let n = 0; n < 12; n++) {
      const a = x + s * 0.148 + ((n % 3) - 1) * 0.086,
        y = 1.112 + 0.075 * Math.floor(n / 9),
        v = z - 0.3 - (Math.floor(n / 3) % 3) * 0.115
      oval(
        a,
        y,
        v,
        0.088,
        0.088,
        0.092,
        s < 0 ? [red, 0xdc5033, 0xe66927][n % 3] : [0x90af41, 0x6d9636, gold][n % 3],
      )
      cyl(a, y + 0.044, v, 0.006, 0.02, green)
    }
  // Cold cuts, yoghurt pots and spreads on the top shelf.
  for (let j = 0; j < 2; j++) {
    soft(x - 0.15, 1.944 + j * 0.055, z - 0.42, 0.25, 0.05, 0.2, j ? 0xdeb962 : ice)
    b(-0.15, 1.946 + j * 0.055, -0.319, 0.16, 0.03, 0.006, [green, red][j])
  }
  for (let j = 0; j < 3; j++) {
    const a = x + 0.055 + j * 0.088
    for (let k = 0; k < 2; k++) {
      const y = 1.955 + k * 0.078
      cyl(a, y, z - 0.36, 0.076, 0.072, ice)
      cyl(a, y + 0.035, z - 0.36, 0.08, 0.008, [blue, red, green][j])
      cyl(a, y - 0.005, z - 0.36, 0.0775, 0.026, [blue, red, green][j])
    }
  }
  // Milk and juice stand on the tall shelf.
  for (let i = 0; i < 5; i++) {
    const u = (i - 2) * 0.112,
      c = [blue, green, gold, red, green][i]
    const milk = i < 2
    const body = milk ? ice : c
    cyl(x + u, 1.44, z - 0.36, 0.098, 0.18, body)
    oval(x + u, 1.53, z - 0.36, 0.098, 0.09, 0.098, body)
    cyl(x + u, 1.58, z - 0.36, 0.046, 0.046, body)
    cyl(x + u, 1.606, z - 0.36, 0.056, 0.02, c)
    label(
      u,
      1.445,
      -0.36,
      0.09,
      0.08,
      ['Milk', 'Milk', 'Orange', 'Apple', 'Lime'][i],
      ['#195894', '#17694f', '#cd6822', '#a42627', '#496d28'][i],
      milk ? 'FRESH' : 'JUICE',
      true,
    )
  }
  // Jars on the shelf above.
  for (let j = 0; j < 5; j++) {
    const a = x - 0.22 + j * 0.11
    cyl(a, 1.782, z - 0.37, 0.088, 0.13, [red, green, gold, red, green][j])
    cyl(a, 1.78, z - 0.37, 0.0895, 0.062, ice)
    cyl(a, 1.853, z - 0.37, 0.092, 0.02, dark)
  }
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
  const bottle = new T.CylinderGeometry(0.88, 1, 1, 20)
  const jars = new Map()
  for (const [y, h, list] of [
    [1.165, 0.24, [green, blue, gold, ice, green]],
    [1.915, 0.13, [red, gold, green, red]],
  ])
    list.forEach((c, j) => {
      const u = (j - (list.length - 1) / 2) * 0.105
      if (!jars.has(c)) jars.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.35 }))
      for (const [size, tall, up, m] of [
        [0.037, h, h / 2, jars.get(c)],
        [0.017, 0.045, h + 0.02, jars.get(c)],
      ]) {
        const jar = new T.Mesh(bottle, m)
        jar.scale.set(size, tall, size)
        jar.position.set(u - hinge, y + up, -0.16 - back)
        door.add(jar)
      }
    })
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
    const swing = Math.abs(Math.sin(door.rotation.y))
    stop.d = 0.01 + 0.7 * swing
    stop.z = z + back + stop.d / 2
    light.intensity = T.MathUtils.smoothstep(door.rotation.y, 0.055, 0.42) * 0.7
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
