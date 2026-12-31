import { keep } from './release.js'
import * as T from 'three'
import { rider } from './riders.js'
import { person } from './people.js'
import { fx, roll, rainfall } from './sound.js'

const pi = Math.PI,
  blue = 0x143581,
  ink = 0x182332,
  enamel = 0xeae9de,
  steel = 0x9ba3a7
const smooth = T.MathUtils.smoothstep

// Keep the carriage in camera space. The platforms and the tunnel move together
// so the view through every window agrees with the speed at the sill.
function build(avatar) {
  const scene = new T.Scene()
  scene.userData.apartment = true
  scene.background = new T.Color(0x0b101a)
  const fill = new T.HemisphereLight(0xfffdf5, 0xb3b9c7, 2.24)
  const key = new T.DirectionalLight(0xfffaf0, 1.62)
  key.position.set(-2, 5, -1)
  const train = new T.Group(),
    track = new T.Group()
  scene.add(fill, key, train, track)
  const cube = new T.BoxGeometry(),
    pipe = new T.CylinderGeometry(0.5, 0.5, 1, 16)
  const white = new T.MeshStandardMaterial({ roughness: 0.58 })
  const luminous = new T.MeshBasicMaterial({ color: 0xfffcef })
  const glass = new T.MeshBasicMaterial({
    color: 0x6690aa,
    opacity: 0.14,
    transparent: true,
    depthWrite: false,
  })
  const batches = new Map(),
    dummy = new T.Object3D()
  function add(parent, shape, x, y, z, w, h, d, finish, rx = 0, ry = 0, rz = 0) {
    const material = finish.isMaterial ? finish : white
    const id = parent.id + '-' + shape.id + '-' + material.id
    if (!batches.has(id)) batches.set(id, { parent, shape, material, parts: [] })
    dummy.position.set(x, y, z)
    dummy.rotation.set(rx, ry, rz)
    dummy.scale.set(w, h, d)
    dummy.updateMatrix()
    batches.get(id).parts.push([dummy.matrix.clone(), finish])
  }
  const box = (parent, ...args) => add(parent, cube, ...args)
  const bar = (x, y, z, d, h, m, angle = 0) => add(train, pipe, x, y, z, d, h, d, m, 0, 0, angle)
  function print(w, h, draw, lit = true) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    draw(canvas.getContext('2d'), w, h)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return lit ? new T.MeshBasicMaterial({ map }) : new T.MeshStandardMaterial({ map })
  }
  const text = (c, str, x, y, size, colour, width) => {
    c.fillStyle = colour
    c.font = '700 ' + size + 'px Inter, sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(str, x, y, width)
  }
  const moquette = print(
    128,
    128,
    (c, w, h) => {
      c.fillStyle = '#112d6d'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          c.fillStyle = ['#3968b2', '#122450', '#ca4152', '#5481c4', '#163371', '#dc9a40', '#0a417d'][
            (i + 3 * j) % 7
          ]
          c.fillRect(i * 16 + 3, j * 16 + 3, 10, 4)
          c.fillRect(i * 16 + 3, j * 16 + 3, 4, 10)
        }
      for (let i = 0; i < 128; i += 2) {
        c.fillStyle = '#0c164733'
        c.fillRect(0, i, 128, 1)
      }
    },
    false,
  )
  const floor = print(
    512,
    128,
    (c, w, h) => {
      c.fillStyle = '#505568'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 5600; i++) {
        c.fillStyle = ['#35394b', '#858ba1', '#736f62'][i % 3]
        c.fillRect((i * 83) % w, (i * i * 13 + Math.floor(i / 11)) % h, 1, 1)
      }
    },
    false,
  )
  const tiles = print(
    512,
    256,
    (c, w, h) => {
      c.fillStyle = '#a1a094'
      c.fillRect(0, 0, w, h)
      for (let j = 0; j < 8; j++)
        for (let i = -1; i < 8; i++) {
          const x = i * 64 + (j % 2) * 32
          c.fillStyle = ['#fff5e2', '#eae6d8', '#ece6dc'][(i + j + 1) % 3]
          c.fillRect(x, j * 32, 63, 31)
          c.fillStyle = '#ffffff99'
          c.fillRect(x + 1, j * 32, 61, 2)
        }
    },
    false,
  )
  const out = print(512, 96, (c, w, h) => {
    c.fillStyle = '#151716'
    c.fillRect(0, 0, w, h)
    text(c, 'Way out   →', w / 2, h / 2, 72, '#ffe353', w - 22)
  })
  const route = print(1024, 132, (c, w, h) => {
    c.fillStyle = '#faf9f6'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#113488'
    c.fillRect(0, 67, w, 9)
    ;['Gloucester Road', 'South Kensington', 'Knightsbridge', 'Hyde Park Corner'].forEach((name, i) => {
      const x = 128 + 256 * i
      c.lineWidth = 6
      c.strokeStyle = '#11254a'
      c.fillStyle = 'white'
      c.beginPath()
      c.arc(x, 71, 12, 0, pi * 2)
      c.fill()
      c.stroke()
      text(c, name, x, 32, 25, '#102348', 233)
    })
    text(c, 'Piccadilly line', w / 2, 109, 23, '#123885', w)
  })
  const warning = print(512, 64, (c, w, h) => {
    c.fillStyle = '#ffd438'
    c.fillRect(0, 0, w, h)
    text(c, 'MIND THE GAP', w / 2, h / 2, 44, '#1a2331', w - 12)
  })
  // Door pockets sit behind the fixed panels; the leaves slide along x.
  const doors = []
  for (const side of [-1, 1]) {
    const leaf = new T.Group()
    train.add(leaf)
    doors.push({ leaf, side })
    const z = -1.193
    for (const [y, h] of [
      [0.382, 0.764],
      [1.875, 0.17],
    ])
      box(leaf, 0, y, z, 0.748, h, 0.045, 0xcd202b)
    for (const s of [-1, 1]) {
      box(leaf, s * 0.327, 1.277, z, 0.093, 1.026, 0.045, 0xcd202b)
      box(leaf, s * 0.286, 1.277, z + 0.022, 0.032, 1.046, 0.022, ink)
      box(leaf, 0, 1.277 + s * 0.511, z + 0.022, 0.59, 0.034, 0.022, ink)
    }
    box(leaf, 0, 1.277, z, 0.555, 1, 0.008, glass)
    box(leaf, -side * 0.366, 0.981, z + 0.022, 0.02, 1.962, 0.022, ink)
    box(leaf, 0, 0.087, z + 0.026, 0.748, 0.106, 0.012, steel)
    box(leaf, 0, 0.637, z + 0.025, 0.5, 0.063, 0.009, warning)
  }
  box(train, 0, -0.043, 0, 14, 0.086, 2.56, floor)
  box(train, 0, 0.006, -1.165, 1.52, 0.011, 0.123, steel)
  box(train, 0, 0.012, -1.071, 1.52, 0.008, 0.042, 0xffcd25)
  for (const side of [-1, 1]) {
    const z = side * 1.255
    // The opening on the platform side remains free through both door pockets.
    const panels =
      side < 0
        ? [
            [-3.875, 6.25],
            [3.875, 6.25],
          ]
        : [[0, 14]]
    for (const [x, width] of panels) {
      box(train, x, 0.453, z, width, 0.906, 0.1, enamel)
      box(train, x, 1.888, z, width, 0.255, 0.1, enamel)
    }
    for (const s of [-1, 1]) {
      box(train, s * 0.84, 0.985, side * 1.137, 0.17, 1.97, 0.107, enamel)
      box(train, s * 0.764, 0.981, side * 1.082, 0.024, 1.966, 0.024, ink)
      bar(s * 0.967, 1.007, side * 0.833, 0.041, 2.014, blue)
      bar(s * 0.967, 0.16, side * 0.833, 0.064, 0.31, steel)
      box(train, s * 0.966, 0.508, side * 1.003, 0.04, 0.999, 0.4, steel)
      box(train, s * 0.966, 1.205, side * 1.003, 0.02, 0.41, 0.346, glass)
      box(train, s * 3.87, 0.201, side * 0.988, 5.76, 0.402, 0.428, 0x7b8292)
      for (let j = 0; j < 12; j++) {
        const x = s * (1.245 + j * 0.474)
        box(train, x, 0.439, side * 0.947, 0.464, 0.087, 0.492, moquette)
        box(train, x, 0.726, side * 1.143, 0.464, 0.505, 0.112, moquette, side * 0.086)
        if (j > 0 && j % 3 === 0) bar(x - 0.237 * s, 1.058, side * 0.714, 0.035, 2.116, blue)
      }
      for (let j = 0; j < 4; j++) {
        const x = s * (1.72 + j * 1.5)
        box(train, x, 1.328, z, 1.449, 0.902, 0.015, glass)
        box(train, x, 1.328, side * 1.194, 0.07, 0.87, 0.09, enamel)
        for (const t of [-1, 1]) {
          box(train, x + 0.728 * t, 1.328, z, 0.091, 0.895, 0.135, ink)
          box(train, x, 1.331 + t * 0.422, z, 1.47, 0.061, 0.131, ink)
        }
      }
    }
    for (let j = 0; j < 6; j++) {
      const a = ((j + 0.5) * pi) / 12
      box(
        train,
        0,
        1.943 + 0.348 * Math.sin(a),
        side * (0.889 + 0.348 * Math.cos(a)),
        14,
        0.093,
        0.093,
        enamel,
        -side * a,
      )
    }
    box(train, 0, 2.154, side * 0.829, 13.95, 0.058, 0.163, luminous)
    bar(0, 2.014, side * 0.656, 0.036, 13.91, blue, pi / 2)
    for (let j = -6; j <= 6; j++) box(train, j, 2.12, side * 0.656, 0.026, 0.214, 0.029, steel)
  }
  box(train, 0, 2.303, 0, 14, 0.096, 1.84, enamel)
  box(train, 0, 2.24, 0, 14, 0.041, 0.521, steel)
  for (let i = -4; i <= 4; i++) box(train, 0, 2.213, i * 0.051, 14, 0.016, 0.016, ink)
  box(train, 0, 1.34, 1.236, 1.65, 0.88, 0.077, enamel)
  box(train, 0, 1.34, 1.187, 1.43, 0.193, 0.021, route)
  box(train, 0, 2.032, -1.118, 1.62, 0.169, 0.138, enamel)
  box(train, 0, 2.027, -1.041, 1.406, 0.151, 0.014, route)
  const led = print(1024, 116, () => {})
  keep(led.map)
  for (const s of [-1, 1]) {
    box(train, s * 6.9, 1.12, 0, 0.118, 2.32, 2.55, enamel)
    box(train, s * 6.813, 0.922, 0, 0.058, 1.844, 0.952, steel)
    box(train, s * 6.782, 1.303, 0, 0.018, 0.857, 0.704, ink)
    box(train, s * 6.759, 1.977, 0, 1.84, 0.207, 0.034, led, 0, (-s * pi) / 2)
    box(train, s * 2.2, 1.867, -1.19, 2.08, 0.173, 0.03, led)
    box(train, s * 4.63, 1.867, -1.19, 2.08, 0.173, 0.03, route)
  }
  if (avatar) {
    for (const [x, s, name] of [
      [2.18, 1, 'White_F_2_Casual'],
      [3.61, -1, 'Black_M_3_Casual'],
      [5.49, 1, 'White_M_2_Busi'],
      [-2.64, -1, 'Black_F_1_Casual'],
    ]) {
      rider(train, avatar, name, x, 0.473, s * 1.001, s > 0 ? 0 : pi, false, 0.94)
    }
  }
  const stations = new Map()
  for (const [name, colour, tag] of [
    ['Knightsbridge', 0x22574b, '#21574c'],
    ['South Kensington', 0x7d3529, '#83372d'],
  ]) {
    const station = new T.Group()
    track.add(station)
    stations.set(name, station)
    const roundel = print(1024, 608, (c, w, h) => {
      c.fillStyle = '#fff7e9'
      c.fillRect(0, 0, w, h)
      c.lineWidth = 84
      c.strokeStyle = '#da1534'
      c.beginPath()
      c.arc(512, 304, 227, 0, pi * 2)
      c.stroke()
      c.fillStyle = '#142a70'
      c.fillRect(16, 226, w - 32, 156)
      text(c, name.toUpperCase(), w / 2, h / 2, 84, 'white', 942)
    })
    const band = print(1024, 96, (c, w, h) => {
      c.fillStyle = tag
      c.fillRect(0, 0, w, h)
      text(c, name.toUpperCase(), w / 2, h / 2, 67, 'white', w - 32)
    })
    box(station, 0, -0.104, -3.38, 24, 0.151, 4.006, 0x9a9991)
    box(station, 0, -0.024, -1.479, 24, 0.009, 0.147, 0xfff5d8)
    box(station, 0, -0.023, -1.843, 24, 0.009, 0.091, 0xf6c42d)
    box(station, 0, 3.201, -3.32, 24, 0.225, 4.124, 0x595c61)
    for (const z of [-2.315, -4.629]) box(station, 0, 2.857, z, 24, 0.095, 0.23, luminous)
    for (let j = -4; j <= 4; j++) {
      const x = j * 2.63
      box(station, x, 1.462, -5.167, 2.63, 3.02, 0.09, tiles)
      box(station, x, 2.764, -4.987, 2.63, 0.793, 0.104, tiles, 0.445)
      for (const [y, h] of [
        [0.177, 0.39],
        [0.568, 0.069],
        [2.213, 0.059],
        [2.375, 0.053],
      ])
        box(station, x, y, -5.098, 2.63, h, 0.08, colour)
      if (j % 3 === 0) {
        box(station, x, 1.412, -5.033, 2.235, 1.353, 0.101, steel)
        box(station, x, 1.412, -4.973, 2.161, 1.283, 0.034, roundel)
      } else {
        box(station, x, 1.623, -5.055, 2.38, 0.223, 0.042, band)
        box(station, x, 0.436, -4.769, 1.913, 0.111, 0.485, steel)
        box(station, x, 0.704, -4.989, 1.913, 0.493, 0.093, steel)
        for (const s of [-1, 1]) box(station, x + s * 0.706, 0.204, -4.77, 0.084, 0.426, 0.24, ink)
      }
    }
    for (const x of [-5, 3.18, 9]) {
      box(station, x, 2.35, -3.473, 1.593, 0.298, 0.058, out)
      for (const s of [-1, 1]) box(station, x + s * 0.53, 2.786, -3.473, 0.04, 0.619, 0.04, ink)
    }
    if (avatar) {
      const adult = person(station, avatar, name === 'Knightsbridge' ? 'Hispanic_F_1_Casual' : 'Hispanic_M_1_Casual')
      adult.root.position.set(-1.562, -0.03, -3.615)
      adult.root.rotation.y = pi - 0.37
      adult.pose(0.16, 0, 0, 0)
    }
  }
  box(track, 48, 1.2, -5.4, 132, 4, 0.04, 0x11171d)
  box(track, 48, 1.2, 2.1, 132, 4, 0.07, 0x12131b)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 4; j++) box(track, 48, 0.7 + j * 0.13, side * 1.86, 72, 0.069, 0.06, 0x313742)
    for (let i = 0; i < 48; i++) {
      const x = 12.3 + i * 1.51
      box(track, x, 1.1, side * 1.917, 0.14, 3, 0.174, 0x303843)
      if (i % 5 === 0) box(track, x, 1.67, side * 1.806, 0.79, 0.095, 0.042, luminous)
    }
  }
  for (const { parent, shape, material, parts } of batches.values()) {
    const mesh = new T.InstancedMesh(shape, material, parts.length)
    parts.forEach(([matrix, colour], i) => {
      mesh.setMatrixAt(i, matrix)
      if (!colour.isMaterial) mesh.setColorAt(i, new T.Color(colour))
    })
    parent.add(mesh)
  }
  return { scene, track, stations, doors, fill, led }
}

export function tubeRide(avatar) {
  let model,
    elapsed = 0,
    running = false,
    destination,
    notice = ''
  const view = new T.PerspectiveCamera(66, 1, 0.033, 42)
  function start(fromName, toName) {
    model ??= build(avatar)
    destination = toName
    model.stations.get(fromName).position.x = 0
    model.stations.get(toName).position.x = 96
    elapsed = 0
    running = true
    rainfall(0, 1)
    fx('busBell')
  }
  function skip() {
    running = false
    roll()
  }
  function frame(dt, aspect, render) {
    if (!running) return
    const before = elapsed
    elapsed += dt
    const t = elapsed
    for (const event of [0.65, 10.27]) if (before < event && t >= event) fx('busDoors')
    const doors = 1 - smooth(t, 0.65, 1.43) + smooth(t, 10.27, 11.06)
    for (const { leaf, side } of model.doors) leaf.position.x = side * (0.376 + 0.756 * doors)
    const u = T.MathUtils.clamp((t - 1.52) / 8.63, 0, 1)
    const distance = 48 * (1 - Math.cos(pi * u))
    model.track.position.x = -distance
    const speed = Math.sin(pi * u)
    roll(4.66 * speed)
    const tunnel = smooth(distance, 10, 16) - smooth(distance, 80, 86)
    model.fill.intensity = 2.24 - 0.64 * tunnel
    const title = (t < 8 ? 'Next station   ' : 'Now arriving   ') + destination
    if (title !== notice) {
      notice = title
      const canvas = model.led.map.image,
        c = canvas.getContext('2d')
      c.fillStyle = '#101a22'
      c.fillRect(0, 0, canvas.width, canvas.height)
      c.fillStyle = '#ffbb53'
      c.font = '650 66px Inter'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(title, 512, 59, 968)
      model.led.map.needsUpdate = true
    }
    if (view.aspect !== aspect) {
      view.aspect = aspect
      view.fov = aspect < 0.86 ? 77 : 66
      view.updateProjectionMatrix()
    }
    const glance = smooth(t, 2.51, 5.26) - smooth(t, 6.28, 9.29)
    const step = smooth(t, 11.06, 12.35)
    view.position.set(
      0.023 * speed * Math.cos(distance * 0.7),
      1.516 + 0.009 * speed * Math.sin(distance * 1.37) + 0.018 * Math.sin(step * 3 * pi),
      0.526 - 0.578 * glance - 2.79 * step,
    )
    view.rotation.set(
      -0.077 - 0.061 * glance,
      -1.457 * glance,
      0.009 * speed * Math.sin(distance * 0.39),
      'YXZ',
    )
    render(model.scene, view)
    if (t >= 12.35) skip()
  }
  return {
    start,
    frame,
    skip,
    get active() {
      return running
    },
  }
}
