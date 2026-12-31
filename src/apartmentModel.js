import { flatDetails } from './flatDetails.js'
import { landing } from './landing.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Interior is built on first entry. Repeated components share one draw per geometry and finish.
export function apartmentModel(texture, finishes, avatar, trees) {
  const scene = new T.Scene(),
    walls = [],
    batches = new Map()
  scene.userData.apartment = true
  const cube = new T.BoxGeometry(),
    cushion = new RoundedBoxGeometry(1, 1, 1, 3, 0.13)
  const tube = new T.CylinderGeometry(0.5, 0.5, 1, 32)
  const globe = new T.SphereGeometry(0.5, 16, 10)
  const flat = new T.PlaneGeometry(),
    shade = new T.CylinderGeometry(0.32, 0.5, 1, 28)
  const white = new T.MeshStandardMaterial({ roughness: 0.78 })
  const brass = new T.MeshStandardMaterial({ color: 0xc79650, metalness: 0.25, roughness: 0.31 })
  const warm = new T.MeshBasicMaterial({ color: 0xffe7ae })
  const shadeLight = warm.clone()
  const steel = new T.MeshStandardMaterial({ color: 0xa2a8ac, metalness: 0.34, roughness: 0.25 })
  const chalk = 0xf8f0df,
    ink = 0x252525,
    oak = 0x613c2a,
    moss = 0x315245,
    linen = 0xdbc8ab
  const pi = Math.PI
  let seed = 111
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const dummy = new T.Object3D()
  let hallway = false
  function put(shape, x, y, z, w, h, d, finish, ry = 0, rx = 0, rz = 0) {
    if (hallway) {
      const local = x - 1.85
      x = 1.065 + z - 4
      z = 2.66 - local
      ry += Math.PI / 2
    }
    const mat = finish.isMaterial ? finish : white
    const id = shape.id + '-' + mat.id
    if (!batches.has(id)) batches.set(id, { shape, mat, parts: [] })
    dummy.position.set(x, y, z)
    dummy.scale.set(w, h, d)
    dummy.rotation.set(rx, ry, rz)
    dummy.updateMatrix()
    batches.get(id).parts.push([dummy.matrix.clone(), finish])
  }
  const box = (...v) => put(cube, ...v),
    soft = (...v) => put(cushion, ...v)
  const oval = (...v) => put(globe, ...v),
    cyl = (x, y, z, w, h, m, ...r) => put(tube, x, y, z, w, h, w, m, ...r)
  const solid = (x, z, w, d) => walls.push({ x, z, w, d })
  const surface = (w, h, draw, roughness = 0.74) =>
    new T.MeshStandardMaterial({ map: texture(w, h, draw).map, roughness })
  const shadow = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#17090099')
    g.addColorStop(0.63, '#17090055')
    g.addColorStop(1, '#17090000')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  shadow.depthWrite = false
  shadow.alphaTest = 0
  const contact = (x, z, w, d, y = 0.018) => put(flat, x, y, z, w, d, 1, shadow, 0, -pi / 2)
  const parquet = surface(
    1600,
    1280,
    (c, w, h) => {
      c.fillStyle = '#5a3926'
      c.fillRect(0, 0, w, h)
      c.translate(w / 2, h / 2)
      c.rotate(pi / 4)
      function plank(x, y, angle) {
        c.save()
        c.translate(x, y)
        c.rotate(angle)
        c.fillStyle = 'hsl(' + (26 + rand() * 6) + ' 38% ' + (38 + rand() * 17) + '%)'
        c.fillRect(0.4, 0.4, 119.2, 23.2)
        c.globalAlpha = 0.22
        c.globalCompositeOperation = 'soft-light'
        c.drawImage(finishes.get(0x87462a).map.image, 0, 0, 120, 24)
        c.globalCompositeOperation = 'source-over'
        c.globalAlpha = 1
        for (let i = 0; i < 15; i++) {
          c.fillStyle = i % 2 ? '#451c1112' : '#ffe7bf21'
          c.fillRect(rand() * 40, rand() * 22 + 1, rand() * 79, 0.4 + rand())
        }
        c.restore()
      }
      for (let i = -11; i <= 11; i++)
        for (let j = -46; j <= 46; j++) {
          const x = 120 * i + 24 * j,
            y = 120 * i - 24 * j
          plank(x, y, 0)
          plank(x + 144, y, pi / 2)
        }
    },
    0.49,
  )
  const walnut = surface(256, 512, (c, w, h) => {
    c.fillStyle = '#593526'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 530; i++) {
      const x = rand() * w
      c.strokeStyle = i % 2 ? '#e59e682b' : '#19090744'
      c.beginPath()
      c.moveTo(x, 0)
      c.bezierCurveTo(x + 9, h * 0.48, x - 6, h * 0.63, x + rand() * 8, h)
      c.stroke()
    }
  })
  const marble = surface(
    1024,
    384,
    (c, w, h) => {
      c.fillStyle = '#f5f1e8'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 72; i++) {
        let x = rand() * w * 1.45
        c.beginPath()
        c.moveTo(x, 0)
        for (let y = 0; y <= h + 10; y += 9) {
          x -= 7 + 14 * rand() - 6
          c.lineTo(x, y)
        }
        c.lineWidth = i % 4 ? 1 : rand() * 14
        c.strokeStyle = i % 4 ? '#8e837634' : '#b1998212'
        c.stroke()
      }
    },
    0.27,
  )
  const plaster = new T.MeshStandardMaterial({
    color: 0xe3d9c7,
    bumpMap: finishes.get(0xebe5d7).map,
    bumpScale: 0.009,
    roughness: 0.91,
  })
  walnut.bumpMap = finishes.get(0x87462a).map
  walnut.bumpScale = 0.004
  walnut.roughness = 0.42
  parquet.bumpMap = parquet.map
  parquet.bumpScale = 0.007
  marble.roughnessMap = marble.map
  const brick = new T.MeshStandardMaterial({
    map: finishes.get(0x945336).map,
    color: 0x98492b,
    roughness: 0.91,
  })
  const doors = landing({ scene, box, oval, texture, walnut, brass, warm, plaster, brick })
  put(flat, 0, 0, 0, 10, 8, 1, parquet, 0, -pi / 2)
  box(0, 3.14, 0, 10.4, 0.12, 8.4, chalk)
  for (const s of [-1, 1]) {
    if (s < 0) box(0, 1.54, -4.09, 10.3, 3.08, 0.18, plaster)
    else {
      solid(0, 4.09, 1.22, 0.18)
      box(0, 2.66, 4.09, 1.21, 0.84, 0.18, plaster)
    }
    if (s < 0) solid(0, s * 4.09, 10.3, 0.18)
    solid(5.09 * s, 0, 0.18, 8.3)
    for (const [y, h, d] of [
      [0.09, 0.18, 0.065],
      [2.92, 0.06, 0.07],
      [3.031, 0.103, 0.17],
    ]) {
      if (s < 0 || y >= 1) box(0, y, s * (4 - d / 2), 10, h, d, chalk)
      box(s * (5 - d / 2), y, 0, d, h, 8, chalk)
    }
    for (const [y, h] of [
      [0.295, 0.59],
      [2.876, 0.408],
    ])
      box(5.09 * s, y, 0, 0.18, h, 8, chalk)
    for (const z of [-3.57, 0, 3.57]) box(5.09 * s, 1.63, z, 0.18, 2.09, z === 0 ? 1.86 : 0.86, chalk)
    for (const z of [-2.035, 2.035]) {
      box(4.945 * s, 0.59, z, 0.24, 0.069, 2.4, chalk)
      // The lower sash slides behind this fixed upper frame.
      for (let j = -3; j <= 3; j++)
        box(5.054 * s, 2.15, z + j * 0.369, 0.072, 1.06, j % 3 ? 0.029 : 0.107, chalk)
      for (let j = 0; j <= 2; j++)
        box(5.054 * s, 1.63 + j * 0.514, z, 0.072, j === 0 ? 0.089 : 0.041, 2.3, chalk)
      box(4.804 * s, 2.906, z, 0.055, 0.049, 3.07, brass)
    }
  }
  // A short street of red brick terraces outside the sash windows gives parallax.
  const sky = new T.Color()
  scene.background = sky
  const litWindows = new T.MeshBasicMaterial()
  for (const s of [-1, 1]) {
    for (let i = -3; i <= 3; i++) {
      const z = 5 * i,
        x = s * (14 + rand())
      box(x, -1, z, 3, 10.1, 4.97, i % 2 ? 0xa55c3e : 0x904b37)
      box(x, 4.22, z, 3, 1.16, 4.81, 0x535359)
      box(x - s * 0.81, 5.12, z + 1.6, 0.52, 1.4, 0.81, 0x994936)
      for (let k = -2; k <= 1; k++) {
        const y = k * 2.51
        box(x - s * 1.53, y + 1.34, z, 0.28, 0.15, 5, linen)
        for (const dz of [-1.58, 0, 1.58]) {
          box(x - s * 1.54, y, z + dz, 0.17, 1.82, 1.17, chalk)
          box(x - s * 1.64, y, z + dz, 0.06, 1.63, 1.01, rand() < 0.43 ? litWindows : 0x30424a)
          box(x - s * 1.69, y, z + dz, 0.04, 0.063, 1.02, chalk)
          box(x - s * 1.69, y, z + dz, 0.04, 1.64, 0.054, chalk)
        }
      }
    }
    for (const z of [-5.5, 0.7, 6.4]) trees.plant(scene, s * 11.54, z, 1, 0.6, -2.61)
  }
  // Soft light through the sash windows, projected onto the oak boards.
  const sunlight = texture(512, 512, (ctx, w, h) => {
    ctx.filter = 'blur(5px)'
    const fade = ctx.createLinearGradient(0, 0, w, 0)
    fade.addColorStop(0, '#ffe5ad00')
    fade.addColorStop(1, '#fff1c3cc')
    ctx.fillStyle = fade
    for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) ctx.fillRect(12 + i * 121, 18 + j * 79, 111, 72)
  })
  sunlight.depthWrite = false
  sunlight.alphaTest = 0
  sunlight.blending = T.AdditiveBlending
  put(flat, -2.76, 0.022, 1.5, 4.46, 2.15, 1, sunlight, 0, -pi / 2, Math.PI - 0.24)
  put(flat, -2.76, 0.022, -2.53, 4.46, 2.15, 1, sunlight, 0, -pi / 2, Math.PI - 0.24)
  // Entry console, key tray, framed mirror and coat pegs.
  box(0, 0.01, 3.58, 1.32, 0.018, 0.74, 0x8c6948)
  for (const z of [3.27, 3.83]) box(0, 0.022, z, 1.26, 0.005, 0.021, linen)
  solid(0.829, 2.66, 0.406, 1.39)
  hallway = true
  box(1.85, 0.83, 3.765, 1.38, 0.201, 0.4, walnut)
  box(1.85, 0.945, 3.764, 1.41, 0.034, 0.427, marble)
  for (const k of [-1, 1]) {
    box(1.85 + k * 0.57, 0.374, 3.774, 0.042, 0.75, 0.301, brass)
    box(1.85 + k * 0.329, 0.822, 3.556, 0.634, 0.16, 0.033, walnut)
    oval(1.85 + k * 0.329, 0.822, 3.525, 0.044, 0.044, 0.038, brass)
  }
  contact(1.85, 3.685, 2, 0.62)
  cyl(1.625, 0.967, 3.724, 0.264, 0.023, brass)
  stack(2.242, 0.972, 3.781, 2)
  oval(1.85, 1.74, 3.952, 0.99, 1.19, 0.083, brass)
  hallway = false
  for (const x of [-4.4, -1.37, 1.83, 4.27]) {
    for (const edge of [-1, 1]) box(x + edge * 0.51, 1.52, 3.979, 0.032, 2.395, 0.036, chalk)
    for (const y of [0.33, 2.7]) box(x, y, 3.979, 1.049, 0.036, 0.036, chalk)
  }
  // Walnut kitchen and induction hob. Top of the glass is the cooking datum.
  solid(0, -3.56, 4.52, 0.88)
  box(0, 0.45, -3.591, 4.51, 0.899, 0.79, ink)
  box(0, 0.907, -3.559, 4.57, 0.046, 0.861, marble)
  box(0, 1.36, -3.948, 4.52, 0.855, 0.079, marble)
  for (let i = -3; i <= 3; i++) {
    if (i === -1) continue
    const x = i * 0.643
    box(x, 0.498, -3.182, 0.636, 0.769, 0.049, walnut)
    if (!i) box(x, 2.179, -3.788, 0.635, 1.029, 0.412, walnut)
    for (const y of [0.793]) box(x, y, y < 1 ? -3.129 : -3.56, 0.29, 0.018, 0.039, brass)
  }
  box(0, 1.648, -3.76, 4.4, 0.018, 0.324, warm)
  box(0, 1.654, -3.647, 0.964, 0.134, 0.641, steel)
  box(0, 1.609, -3.315, 0.952, 0.036, 0.036, ink)
  box(0, 0.515, -3.131, 0.623, 0.705, 0.071, ink)
  box(0, 0.446, -3.091, 0.536, 0.405, 0.021, 0x3c3936)
  box(0, 0.697, -3.06, 0.584, 0.033, 0.064, steel)
  for (const x of [-0.228, 0.228]) cyl(x, 0.777, -3.078, 0.069, 0.055, steel, 0, pi / 2)
  box(0, 0.935, -3.55, 0.811, 0.01, 0.635, 0x191b1d)
  put(new T.RingGeometry(0.203, 0.206, 48), 0, 0.941, -3.55, 1, 1, 1, steel, 0, -pi / 2)
  for (let j = 0; j < 5; j++) box(0.19 + j * 0.035, 0.941, -3.274, 0.018, 0.002, 0.006, chalk)
  box(-1.31, 0.934, -3.541, 0.841, 0.009, 0.576, steel)
  soft(-1.31, 0.941, -3.541, 0.751, 0.008, 0.509, 0x4a4c4b)
  cyl(-1.31, 0.948, -3.541, 0.105, 0.006, steel)
  for (let j = 0; j < 8; j++)
    cyl(
      -1.31 + 0.035 * Math.cos((j * pi) / 4),
      0.952,
      -3.541 + 0.035 * Math.sin((j * pi) / 4),
      0.01,
      0.003,
      ink,
    )
  for (let i = 0; i < 7; i++) box(-0.827 + i * 0.039, 0.935, -3.53, 0.015, 0.009, 0.44, steel)
  cyl(-1.31, 1.081, -3.882, 0.041, 0.304, brass)
  cyl(-1.31, 1.226, -3.776, 0.042, 0.255, brass, 0, pi / 2)
  cyl(-1.31, 1.186, -3.665, 0.041, 0.103, brass)
  soft(1.168, 0.955, -3.48, 0.717, 0.041, 0.434, oak, 0.11)
  for (let i = 0; i < 3; i++) {
    const print = surface(256, 128, (c, w, h) => {
      c.fillStyle = '#284a43'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#dbb36a'
      c.lineWidth = 4
      c.strokeRect(6, 6, w - 12, h - 12)
      c.fillStyle = '#fff8ec'
      c.textAlign = 'center'
      c.font = '650 43px Inter'
      c.fillText(['TEA', 'COFFEE', 'SUGAR'][i], 128, 80)
    })
    put(
      new T.CylinderGeometry(0.0725, 0.0725, 0.076, 28, 1, true, -1.07, 2.14),
      1.73 + i * 0.162,
      1.049,
      -3.71,
      1,
      1,
      1,
      print,
    )
    cyl(1.73 + i * 0.162, 1.049, -3.71, 0.143, 0.232, chalk)
    cyl(1.73 + i * 0.162, 1.173, -3.71, 0.149, 0.024, oak)
    oval(1.73 + i * 0.162, 1.197, -3.71, 0.04, 0.035, 0.04, brass)
  }
  for (let i = 0; i < 5; i++)
    oval(
      1.15 + 0.082 * Math.cos(i * 2.4),
      1.023,
      -3.49 + 0.084 * Math.sin(i * 2.4),
      0.096,
      0.089,
      0.09,
      i % 2 ? 0xc34824 : 0xe7b338,
    )
  for (let i = 0; i < 5; i++) {
    const x = 1.15 + 0.082 * Math.cos(i * 2.4),
      z = -3.49 + 0.084 * Math.sin(i * 2.4)
    cyl(x, 1.068, z, 0.006, 0.028, oak)
    oval(x + 0.019, 1.078, z, 0.054, 0.01, 0.025, moss, i * 0.9, 0, 0.3)
  }
  function lamp(x, y, z, size) {
    cyl(x, y + 0.02, z, size * 0.56, 0.04, brass)
    cyl(x, y + size * 0.51, z, 0.029, size, brass)
    put(shade, x, y + size, z, size, 0.69 * size, size, warm)
  }
  function plant(x, y, z, s) {
    put(shade, x, y + 0.18 * s, z, 0.428 * s, 0.36 * s, 0.428 * s, 0xb16b48, 0, pi)
    cyl(x, y + 0.36 * s, z, 0.396 * s, 0.019, 0x3e291e)
    for (let i = 0; i < 23; i++) {
      const a = i * 2.4,
        h = 0.45 + 0.49 * rand()
      const dx = Math.sin(a),
        dz = Math.cos(a)
      cyl(
        x + dx * s * 0.078,
        y + s * (h * 0.5 + 0.16),
        z + dz * s * 0.078,
        0.013 * s,
        s * (h - 0.27),
        moss,
        a,
        0.24,
      )
      oval(
        x + 0.191 * s * dx,
        y + s * h,
        z + 0.191 * s * dz,
        0.211 * s,
        0.432 * s,
        0.052 * s,
        [0x416641, 0x25472e, 0x778140][i % 3],
        a,
        0.77,
      )
    }
  }
  function stack(x, y, z, n = 3) {
    for (let i = 0; i < n; i++) {
      const a = 0.13 * Math.sin(i * 3.9)
      box(x, y + 0.018 + i * 0.036, z, 0.342, 0.034, 0.233, [moss, 0xa95437, 0xa68b64, 0x475c63][i % 4], a)
      box(x, y + 0.018 + i * 0.036, z + 0.005, 0.332, 0.023, 0.23, chalk, a)
    }
  }
  function art(x, z, w, h, ry = 0) {
    const canvas = surface(384, 480, (c, W, H) => {
      c.fillStyle = '#f4debc'
      c.fillRect(0, 0, W, H)
      c.fillStyle = '#e77843'
      c.beginPath()
      c.arc(232, 164, 87, 0, pi * 2)
      c.fill()
      for (let i = 0; i < 6; i++) {
        c.fillStyle = ['#d39964', '#93654f', '#584c43', '#577565', '#325449', '#192f2a'][i]
        c.beginPath()
        c.moveTo(0, H)
        for (let j = 0; j <= W; j += 3)
          c.lineTo(j, 171 + i * 46 + 47 * Math.sin(j * 0.012 + i * 2.43) + rand() * 5)
        c.lineTo(W, H)
        c.fill()
      }
      for (let i = 0; i < 3700; i++) {
        c.fillStyle = i % 2 ? '#fff3ed28' : '#100f1020'
        c.fillRect(rand() * W, rand() * H, 2, 2)
      }
    })
    box(x, 1.8, z, w, h, 0.054, oak, ry)
    box(x, 1.8, z + 0.031 * Math.cos(ry), w - 0.056, h - 0.056, 0.018, chalk, ry)
    put(flat, x, 1.8, z + 0.042 * Math.cos(ry), w - 0.193, h - 0.193, 1, canvas, ry)
  }
  plant(-2, 0.938, -3.623, 0.49)
  // Bed set into the west alcove, with a slatted screen and cotton quilt.
  solid(-3.29, -2.84, 1.46, 2.11)
  box(-3.29, 0.198, -2.84, 1.46, 0.354, 2.11, walnut)
  contact(-3.29, -2.68, 2.46, 3.79)
  soft(-3.29, 0.425, -2.81, 1.45, 0.27, 2.04, chalk)
  for (let i = 0; i < 10; i++) soft(-3.947 + 0.146 * i, 0.722, -3.844, 0.147, 0.978, 0.117, 0x9f7351)
  for (const x of [-3.64, -2.94]) {
    soft(x, 0.687, -3.425, 0.655, 0.204, 0.525, 0xf7f1de, 0.062, 0.264)
    soft(x, 0.687, -3.096, 0.56, 0.172, 0.409, linen, -0.08, 0.18)
  }
  soft(-3.29, 0.584, -2.351, 1.49, 0.162, 1.213, 0xebe1cc)
  soft(-3.29, 0.668, -2.836, 1.49, 0.091, 0.253, chalk)
  soft(-3.29, 0.673, -2.11, 1.49, 0.043, 0.512, moss)
  for (let i = 0; i < 29; i++) cyl(-3.99 + i * 0.05, 0.685, -1.84, 0.011, 0.117, linen, 0, pi * 0.5)
  art(-3.29, -3.933, 0.928, 1.047)
  // Low sideboard on the dining side of the bedroom partition.
  solid(-4.26, -0.255, 1.32, 0.46)
  box(-4.26, 0.45, -0.255, 1.32, 0.9, 0.46, walnut)
  box(-4.26, 0.91, -0.255, 1.34, 0.043, 0.49, marble)
  for (const x of [-4.58, -3.94]) {
    box(x, 0.49, -0.018, 0.608, 0.746, 0.035, walnut)
    box(x, 0.72, 0.009, 0.174, 0.018, 0.025, brass)
  }
  lamp(-4.56, 0.933, -0.242, 0.411)
  stack(-3.97, 0.935, -0.22)
  art(-4.25, -0.507, 1.05, 0.92)
  // Breakfast table and bentwood dining chairs.
  const tx = -3.43,
    tz = 1.921
  solid(tx, tz, 1.35, 1.35)
  contact(tx, tz, 2.66, 2.66)
  cyl(tx, 0.746, tz, 1.324, 0.071, walnut)
  cyl(tx, 0.379, tz, 0.173, 0.712, oak)
  cyl(tx, 0.059, tz, 0.72, 0.091, brass)
  plant(tx, 0.785, tz, 0.447)
  for (const s of [-1, 1]) {
    const z = tz + s * 0.894
    solid(tx, z, 0.563, 0.573)
    soft(tx, 0.468, z, 0.528, 0.092, 0.475, 0xbd7648)
    soft(tx, 0.744, z + s * 0.227, 0.536, 0.503, 0.084, 0xbd7648, 0, 0.069 * s)
    for (const dx of [-0.192, 0.192])
      for (const dz of [-0.18, 0.18]) cyl(tx + dx, 0.23, z + dz, 0.04, 0.46, oak)
    cyl(tx, 0.794, tz + s * 0.449, 0.327, 0.023, chalk)
    cyl(tx, 0.811, tz + s * 0.449, 0.244, 0.012, linen)
    cyl(tx - 0.246 * s, 0.845, tz + s * 0.358, 0.082, 0.118, moss)
    box(tx + 0.21, 0.803, tz + s * 0.449, 0.022, 0.015, 0.267, steel)
  }
  art(-4.25, 3.933, 1.05, 1.3, pi)
  // Sitting room. Woven rug, low sofa, stone coffee table and console.
  const rug = surface(512, 512, (c, w, h) => {
    c.fillStyle = '#c6a887'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 512; i += 2) {
      c.fillStyle = i % 4 ? '#98754d3a' : '#ffffff3a'
      c.fillRect(i, 0, 1, h)
      c.fillRect(0, i, w, 1)
    }
    for (const d of [9, 15, 23, 488, 496, 502]) {
      c.fillStyle = '#74462f'
      c.fillRect(0, d, w, 3)
      c.fillRect(d, 0, 3, h)
    }
    c.translate(256, 256)
    c.rotate(pi / 4)
    c.strokeStyle = '#f8e2bc88'
    c.lineWidth = 5
    for (let i = -320; i <= 320; i += 64) for (let j = -320; j <= 320; j += 64) c.strokeRect(i, j, 64, 64)
  })
  put(flat, 2.967, 0.011, 1.12, 3.424, 3.187, 1, rug, 0, -pi / 2)
  solid(2.66, 2.15, 2.41, 1.073)
  contact(2.66, 2.15, 4.169, 1.919)
  soft(2.66, 0.278, 2.15, 2.41, 0.352, 1.073, moss)
  soft(2.66, 0.649, 2.553, 2.39, 0.789, 0.278, moss)
  for (const s of [-1, 1]) {
    soft(2.66 + s * 1.07, 0.565, 2.111, 0.265, 0.54, 1.037, moss)
    soft(2.66 + s * 0.47, 0.48, 2.074, 0.928, 0.188, 0.816, 0x406052)
    soft(2.66 + s * 0.47, 0.818, 2.32, 0.92, 0.626, 0.231, 0x406052, 0, 0.173)
    soft(
      2.66 + s * 0.73,
      0.798,
      2.104,
      0.509,
      0.495,
      0.188,
      s < 0 ? 0xb15e3e : linen,
      -0.18 * s,
      0.279,
      0.261 * s,
    )
  }
  solid(2.918, 0.271, 1.424, 0.821)
  contact(2.918, 0.271, 2.289, 1.36)
  soft(2.918, 0.401, 0.271, 1.424, 0.095, 0.821, marble)
  for (const x of [2.457, 3.379]) cyl(x, 0.184, 0.271, 0.354, 0.342, walnut)
  stack(2.665, 0.451, 0.276, 2)
  cyl(3.281, 0.522, 0.296, 0.129, 0.14, linen)
  cyl(3.281, 0.595, 0.296, 0.099, 0.01, warm)
  const rooms = flatDetails({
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
  })
  art(1.83, 3.931, 1.04, 1.3, pi)
  solid(4.57, 3.63, 0.57, 0.59)
  cyl(4.57, 0.041, 3.63, 0.461, 0.071, brass)
  cyl(4.57, 0.661, 3.63, 0.034, 1.291, brass)
  put(shade, 4.57, 1.486, 3.63, 0.6, 0.443, 0.6, shadeLight)
  for (const [x, z] of [
    [-3.1, 5.8],
    [3.1, 5.8],
    [-3.66, -2.2],
    [tx, tz],
    [2.914, 0.285],
    [0, -1.494],
    [0, 2.75],
    [4.22, -2.29],
  ]) {
    cyl(x, 2.76, z, 0.016, 0.653, brass)
    cyl(x, 3.035, z, 0.178, 0.071, brass)
    cyl(x, 2.444, z, 0.126, 0.116, brass)
    oval(x, 2.302, z, 0.349, 0.349, 0.349, warm)
  }
  for (const { shape, mat, parts } of batches.values()) {
    const group = new T.InstancedMesh(shape, mat, parts.length)
    parts.forEach(([matrix, finish], i) => {
      group.setMatrixAt(i, matrix)
      if (mat === white) group.setColorAt(i, new T.Color(finish))
    })
    scene.add(group)
  }
  const ambient = new T.HemisphereLight(0xfff5e8, 0xc9a889)
  const sun = new T.DirectionalLight(0xffedd5)
  sun.position.set(-5, 6, 3)
  scene.add(ambient, sun)
  const lights = [
    [0, 1.53, -3.329, 1.54, 4],
    [-3.1, 2.1, 5.8, 4, 3.4],
    [3.1, 2.1, 5.8, 4, 3.4],
    [tx, 2.136, tz, 3.75, 5],
    [2.94, 2.142, 0.28, 4, 5],
    [-4, 1.8, -2.48, 2.36, 4],
    [4.24, 2.15, -2.32, 2.19, 3.12],
  ].map(([x, y, z, power, range]) => {
    const bulb = new T.PointLight(0xffce92, power, range)
    bulb.position.set(x, y, z)
    scene.add(bulb)
    return { bulb, power }
  })
  const floorLamp = new T.PointLight(0xffc082, 3.5, 4)
  floorLamp.position.set(4.57, 1.46, 3.63)
  scene.add(floorLamp)
  let lampOn = true,
    lightsOn = true,
    hour = 12
  function toggleLights() {
    lightsOn = !lightsOn
    setHour(hour)
  }
  rooms.actions.push({
    x: 4.57,
    z: 3.63,
    name: 'Floor lamp',
    range: 1.58,
    label: () => (lampOn ? 'Switch off' : 'Switch on'),
    run: () => {
      lampOn = !lampOn
      floorLamp.intensity = lampOn ? 3.5 : 0
      shadeLight.color.set(lampOn ? 0xffe7ae : 0x837760)
    },
  })
  function setHour(value) {
    hour = value
    const day = T.MathUtils.smoothstep(Math.sin(((hour - 6) * pi) / 12), -0.19, 0.39)
    rooms.lighting(day, lightsOn)
    sunlight.opacity = 0.32 * day
    sky.setHex(0x132136).lerp(new T.Color(0xc5deee), day)
    litWindows.color.setHex(0xffc780).lerp(new T.Color(0x637888), day)
    ambient.intensity = (lightsOn ? 1.02 : 0.22) + day * 1.21
    warm.color.set(lightsOn ? 0xffe7ae : 0x827a6a)
    sun.intensity = 0.161 + day * 1.289
    for (const { bulb, power } of lights) bulb.intensity = lightsOn ? power * (1 - 0.493 * day) : 0
  }
  setHour(12)
  const outside = new T.Mesh(flat, new T.MeshBasicMaterial())
  outside.scale.set(24, 12, 1)
  outside.position.set(0, -1.09, 18)
  outside.rotation.y = Math.PI
  outside.visible = false
  scene.add(outside)
  function showStreet(map) {
    outside.material.map = map
    outside.visible = true
  }
  return {
    scene,
    walls,
    setHour,
    doors,
    rooms,
    showStreet,
    toggleLights,
    get lightsOn() {
      return lightsOn
    },
  }
}
