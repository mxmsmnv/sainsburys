import { weather, climate } from './seasons.js'
import { mergeParts } from './motors.js'
import * as T from 'three'

// The shelves stop short of the door bins. All loose items share the apartment batches.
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
  const x = 2.791,
    z = -3.143,
    ice = 0xe5eeef,
    edge = 0x849494,
    dark = 0x273233,
    blue = 0x276ba5,
    green = 0x28664c,
    red = 0xb33527,
    gold = 0xf4b038
  const steel = new T.MeshStandardMaterial({ color: 0xc4cdce, metalness: 0.32, roughness: 0.33 })
  const glass = new T.MeshStandardMaterial({
    color: 0xbde2ee,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  })
  const light = new T.PointLight(0xe1f5ff, 0, 1.08)
  light.position.set(x, 1.55, z - 0.07)
  scene.add(light)
  const led = new T.MeshBasicMaterial()
  const b = (u, y, v, w, h, d, c) => box(x + u, y, z + v, w, h, d, c)
  solid(x, z - 0.39, 0.914, 0.88)
  b(0, 1.124, -0.76, 0.91, 2.23, 0.15, steel)
  b(0, 1.4, -0.677, 0.84, 1.6, 0.044, ice)
  for (const s of [-1, 1]) {
    b(s * 0.43, 1.41, -0.345, 0.05, 1.64, 0.69, steel)
    b(s * 0.399, 1.41, -0.345, 0.016, 1.56, 0.674, ice)
    b(s * 0.388, 1.44, -0.204, 0.009, 1.34, 0.031, led)
    for (let j = 0; j < 16; j++) b(s * 0.388, 0.95 + j * 0.072, -0.555, 0.008, 0.024, 0.017, edge)
  }
  for (const y of [0.615, 2.205]) b(0, y, -0.34, 0.904, 0.05, 0.68, ice)
  for (let i = 0; i < 6; i++) b(0, 2.025 + i * 0.018, -0.65, 0.42, 0.007, 0.017, edge)
  b(0, 0.303, -0.345, 0.89, 0.555, 0.68, dark)
  soft(x, 0.322, z - 0.01, 0.904, 0.506, 0.128, steel)
  b(0, 0.49, 0.054, 0.708, 0.039, 0.012, dark)
  b(0, 0.479, 0.07, 0.72, 0.012, 0.038, steel)
  for (const y of [0.956, 1.322, 1.736]) {
    b(0, y, -0.406, 0.78, 0.019, 0.49, glass)
    b(0, y, -0.162, 0.78, 0.026, 0.02, ice)
    for (const s of [-1, 1]) b(0.378 * s, y, -0.4, 0.028, 0.035, 0.49, edge)
  }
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
      put(new T.CylinderGeometry(0.068, 0.068, h, 32, 1, true, -1.17, 2.34), x + u, y, z + v, 1, 1, 1, mat)
    else put(flat, x + u, y, z + v, w, h, 1, mat)
  }
  for (const s of [-1, 1]) {
    const u = s * 0.195
    b(u, 0.661, -0.395, 0.376, 0.03, 0.49, ice)
    for (let n = 0; n < 12; n++) {
      const a = x + u + ((n % 3) - 1) * 0.114,
        y = 0.739 + 0.095 * Math.floor(n / 9),
        v = z - 0.234 - (Math.floor(n / 3) % 3) * 0.132
      oval(
        a,
        y,
        v,
        0.115,
        0.116,
        0.126,
        s < 0 ? [red, 0xdc5033, 0xe66927][n % 3] : [0x90af41, 0x6d9636, gold][n % 3],
      )
      cyl(a, y + 0.056, v, 0.009, 0.029, green)
    }
    b(u, 0.788, -0.149, 0.373, 0.242, 0.014, glass)
    b(u, 0.913, -0.146, 0.374, 0.028, 0.023, edge)
    label(u, 0.699, -0.14, 0.165, 0.039, s < 0 ? 'FRUIT' : 'FRESH', '#405355')
  }
  // Cold cuts, eggs, small pots and jars.
  for (let j = 0; j < 3; j++) {
    soft(x - 0.197, 1.009 + j * 0.083, z - 0.367, 0.344, 0.078, 0.281, j === 2 ? 0xdeb962 : ice)
    b(-0.195, 1.011 + j * 0.083, -0.224, 0.216, 0.044, 0.012, [green, red, gold][j])
    for (let k = 0; k < 2; k++) {
      const a = x + 0.083 + j * 0.116,
        y = 1.02 + k * 0.104
      cyl(a, y, z - 0.29, 0.11, 0.101, ice)
      cyl(a, y + 0.044, z - 0.29, 0.116, 0.015, [blue, red, green][j])
      cyl(a, y - 0.005, z - 0.29, 0.111, 0.025, [blue, red, green][j])
    }
  }
  for (let i = 0; i < 5; i++) {
    const u = (i - 2) * 0.147,
      c = [blue, green, gold, red, green][i]
    const milk = i < 2
    const body = milk ? ice : c
    cyl(x + u, 1.449, z - 0.308, 0.134, 0.233, body)
    oval(x + u, 1.562, z - 0.308, 0.135, 0.103, 0.135, body)
    cyl(x + u, 1.615, z - 0.308, 0.064, 0.062, body)
    cyl(x + u, 1.65, z - 0.308, 0.079, 0.024, c)
    label(
      u,
      1.456,
      -0.308,
      0.121,
      0.098,
      ['Milk', 'Milk', 'Orange', 'Apple', 'Lime'][i],
      ['#195894', '#17694f', '#cd6822', '#a42627', '#496d28'][i],
      milk ? 'FRESH' : 'JUICE',
      true,
    )
  }
  for (let j = 0; j < 5; j++) {
    const a = x - 0.3 + j * 0.15
    cyl(a, 1.847, z - 0.314, 0.127, 0.197, [red, green, gold, red, green][j])
    cyl(a, 1.845, z - 0.314, 0.129, 0.082, ice)
    cyl(a, 1.949, z - 0.314, 0.137, 0.022, dark)
  }
  let open = false
  const screen = texture(384, 672, () => {})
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
  for (const side of [-1, 1]) {
    const door = new T.Group()
    scene.add(door)
    door.position.set(x + side * 0.455, 0, z)
    const centre = -side * 0.2275
    const front = (u, y, v, w, h, d, c) => panel(door, u + centre, y, v, w, h, d, c)
    front(0, 1.41, 0.04, 0.448, 1.632, 0.078, steel)
    front(0, 1.41, -0.004, 0.412, 1.569, 0.02, dark)
    front(0, 1.41, -0.02, 0.387, 1.53, 0.026, ice)
    front(-side * 0.213, 1.41, 0.08, 0.018, 1.61, 0.022, dark)
    const bottle = new T.CylinderGeometry(0.9, 1, 1, 16)
    for (const y of [0.73, 1.13, 1.57]) {
      front(0, y, -0.091, 0.335, 0.032, 0.12, ice)
      front(0, y + 0.078, -0.147, 0.335, 0.137, 0.015, glass)
      front(0, y + 0.145, -0.147, 0.335, 0.015, 0.018, steel)
      for (const s of [-1, 1]) front(s * 0.164, y + 0.075, -0.085, 0.018, 0.15, 0.12, ice)
      const sauces = y > 1.5,
        drinks = y < 1,
        count = sauces ? 2 : drinks ? 3 : 1
      for (let j = 0; j < count; j++) {
        const u = (j - (count - 1) / 2) * (drinks ? 0.102 : 0.14),
          h = (sauces ? 0.153 : drinks ? 0.234 : 0.312) + 0.023 * (j % 3),
          c = (sauces ? [red, gold, green] : drinks ? [green, green, blue, blue, green] : [gold, ice])[
            j + (side > 0 ? 1 : 0)
          ]
        if (drinks || sauces) {
          const jar = new T.Mesh(bottle, new T.MeshStandardMaterial({ color: c }))
          jar.scale.set(0.049, h, 0.049)
          jar.position.set(u + centre, y + 0.016 + h / 2, -0.087)
          door.add(jar)
        } else front(u, y + h / 2 + 0.016, -0.087, 0.144, h, 0.085, c)
        front(u, y + 0.116, -0.135, 0.076, 0.066, 0.006, ice)
        front(u, y + 0.112, -0.139, 0.056, 0.021, 0.004, sauces ? red : green)
        front(u, y + h + 0.032, -0.087, 0.052, 0.036, 0.052, dark)
      }
    }
    if (side > 0) {
      front(0, 1.565, 0.083, 0.362, 0.631, 0.014, 0x101418)
      const meter = new T.Mesh(flat, screen)
      meter.position.set(centre, 1.565, 0.091)
      meter.scale.set(0.342, 0.599, 1)
      door.add(meter)
    } else {
      front(0, 1.453, 0.081, 0.292, 0.466, 0.012, dark)
      front(0, 1.427, 0.087, 0.263, 0.345, 0.009, 0x141a1e)
      for (const k of [-1, 1]) front(k * 0.138, 1.426, 0.118, 0.016, 0.383, 0.08, steel)
      front(0, 1.626, 0.119, 0.291, 0.083, 0.083, dark)
      front(0, 1.577, 0.127, 0.051, 0.027, 0.037, steel)
      front(0, 1.539, 0.103, 0.078, 0.086, 0.014, steel)
      front(0, 1.239, 0.126, 0.289, 0.027, 0.108, dark)
      for (let k = -6; k <= 6; k++) front(k * 0.019, 1.254, 0.13, 0.007, 0.005, 0.084, steel)
      const mode = new T.Mesh(
        flat,
        texture(256, 64, (c, w, h) => {
          c.fillStyle = '#1b252e'
          c.fillRect(0, 0, w, h)
          c.fillStyle = '#b3e9ff'
          c.font = 'bold 25px Inter, sans-serif'
          c.fillText('WATER   •   ICE', 34, 42)
        }),
      )
      mode.position.set(centre, 1.624, 0.162)
      mode.scale.set(0.259, 0.065, 1)
      door.add(mode)
    }
    mergeParts(door)
    const stop = { x: x + side * 0.44, z, w: 0.135, d: 0.01 }
    walls.push(stop)
    motions.push((dt) => {
      door.rotation.y = T.MathUtils.damp(door.rotation.y, open ? side * 1.566 : 0, 7, dt)
      stop.d = 0.46 * Math.abs(Math.sin(door.rotation.y))
      stop.z = z + stop.d / 2
      if (side > 0) {
        light.intensity = T.MathUtils.smoothstep(door.rotation.y, 0.055, 0.42) * 0.44
        led.color.set(light.intensity > 0.01 ? 0xf0ffff : edge)
      }
    })
  }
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
