import { flatDetails } from './flatDetails.js'
import { appliance } from './appliances.js'
import { bounce, roomReflections } from './bounce.js'
import { radiators } from './comfort.js'
import { landing } from './landing.js'
import { pierced, spiral, STAIR, STOREY } from './spiral.js'
import { frontage, upstairs } from './upstairs.js'
import { mobile } from './mobile.js'
import { bevelBox } from './shapes.js'
import { soften, timber } from './interior.js'
import { roadSky } from './materials.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Interior is built on first entry. Repeated components share one draw per geometry and finish.
export function apartmentModel(texture, finishes, avatar, trees, sash) {
  const scene = new T.Scene(),
    walls = [],
    above = [],
    batches = new Map()
  scene.userData.apartment = true
  const cube = bevelBox(),
    cushion = new RoundedBoxGeometry(1, 1, 1, 4, 0.13)
  const tube = new T.CylinderGeometry(0.5, 0.5, 1, 32)
  const globe = new T.SphereGeometry(0.5, 28, 18)
  const flat = new T.PlaneGeometry(),
    shade = new T.CylinderGeometry(0.32, 0.5, 1, 28)
  const white = soften(new T.MeshStandardMaterial({ roughness: 0.72 }))
  const cloth = soften(new T.MeshStandardMaterial({ roughness: 0.95 }), { cloth: true })
  // Colours used for upholstery and bedding. Rounded appliances stay plain.
  const upholstery = new Set([0x315245, 0x406052, 0xdbc8ab, 0xbd7648, 0xb15e3e, 0xebe1cc, 0xf7f1de, 0x9f7351, 0xc56a40])
  const tinted = new Set([white, cloth])
  const brass = new T.MeshStandardMaterial({ color: 0xc9a05c, metalness: 0.5, roughness: 0.3 })
  soften(brass)
  const warm = new T.MeshBasicMaterial({ color: 0xffe7ae })
  const shadeLight = warm.clone()
  // Opal glass scatters its bulb, so the globe is brighter low down than at the collar.
  const globeGlass = new T.MeshStandardMaterial({ color: 0xf6efe2, emissive: 0xffd9a0, roughness: 0.24 })
  const steel = new T.MeshStandardMaterial({ color: 0xc4cacd, metalness: 0.5, roughness: 0.3 })
  soften(steel)
  const chalk = 0xf8f0df,
    ink = 0x252525,
    oak = 0x613c2a,
    moss = 0x315245,
    linen = 0xdbc8ab
  const pi = Math.PI
  let seed = 111,
    lightsOn = true,
    hour = 12
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const dummy = new T.Object3D()
  let hallway = false
  // Everything is placed relative to the floor being built. Models of both floors are kept apart,
  // so the one out of sight is not drawn.
  let base = 0,
    enclosed = false
  const floors = [new T.Group(), new T.Group()]
  scene.add(...floors)
  function put(shape, x, y, z, w, h, d, finish, ry = 0, rx = 0, rz = 0) {
    if (hallway) {
      const local = x - 1.85
      x = 1.065 + z - 4
      z = 2.66 - local
      ry += Math.PI / 2
    }
    const outdoors = finish.outside !== undefined
    const mat = finish.isMaterial ? finish : outdoors ? finish.mat : shape === cushion && upholstery.has(finish) ? cloth : white
    if (outdoors) tinted.add(mat)
    const id = shape.id + '-' + mat.id + enclosed
    if (!batches.has(id)) batches.set(id, { shape, mat, parts: [], parent: enclosed ? floors[1] : scene })
    dummy.position.set(x, y + base, z)
    dummy.scale.set(w, h, d)
    dummy.rotation.set(rx, ry, rz)
    dummy.updateMatrix()
    batches.get(id).parts.push([dummy.matrix.clone(), outdoors ? finish.outside : finish])
  }
  const box = (...v) => put(cube, ...v),
    soft = (...v) => put(cushion, ...v)
  const oval = (...v) => put(globe, ...v),
    cyl = (x, y, z, w, h, m, ...r) => put(tube, x, y, z, w, h, w, m, ...r)
  const solid = (x, z, w, d) => (base ? above : walls).push({ x, z, w, d })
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
    0.36,
  )
  const walnut = timber(finishes, new T.Color(0.5, 0.56, 0.6), 0.42)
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
    color: 0xe6e0d6,
    bumpMap: finishes.get(0xebe5d7).map,
    bumpScale: 0.009,
    roughness: 0.91,
  })
  soften(marble)

  parquet.bumpMap = parquet.map
  parquet.bumpScale = 0.007
  marble.roughnessMap = marble.map
  const brick = new T.MeshStandardMaterial({
    map: finishes.get(0x945336).map,
    color: 0x98492b,
    roughness: 0.91,
  })
  const doors = landing({ scene, box, cyl, oval, put, finishes, texture, walnut, brass, warm, plaster, brick, stand })
  put(flat, 0, 0, 0, 10, 8, 1, parquet, 0, -pi / 2)
  const deck = pierced(10, 8),
    soffit = pierced(10.4, 8.4).rotateX(pi)
  put(deck, 0, STOREY, 0, 1, 1, 1, parquet)
  // Turned over, the opening swaps sides, so the ceiling is mirrored back.
  const under = soffit.attributes.position
  for (let i = 0; i < under.count; i++) under.setZ(i, -under.getZ(i))
  const turned = soffit.index.array
  for (let i = 0; i < turned.length; i += 3) [turned[i], turned[i + 1]] = [turned[i + 1], turned[i]]
  soffit.computeVertexNormals()
  put(soffit, 0, 3.08, 0, 1, 1, 1, chalk)
  box(0, 3.14 + STOREY, 0, 10.4, 0.12, 8.4, chalk)
  for (const s of [-1, 1]) {
    box(s * 5.1, 3.19, 0, 0.2, 0.22, 8.4, chalk)
    box(0, 3.19, s * 4.1, 10.4, 0.22, 0.2, chalk)
  }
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
      if (s < 0 || z > 0) box(4.804 * s, 2.906, z, 0.055, 0.049, 3.07, brass)
    }
  }
  // Red brick terraces across the road, in the same materials as the street outside.
  const sky = new T.Color()
  scene.background = sky
  const across = (color) => ({ mat: finishes.get(color), outside: color })
  const [redBrick, slate, portland] = [0x945336, 0x39434b, 0xebe5d7].map(across)
  const glazing = { mat: sash, outside: 0xffffff }
  // A house front faces the road from x = face, looking towards the side given by s.
  function terrace(face, z, s, i) {
    const x = face + s * 1.5
    box(x, 0.255, z, 3, 12.61, 4.97, i % 2 ? redBrick : across(0xae6849))
    box(x, 6.73, z, 3.2, 0.22, 5, portland)
    box(x + s * 0.3, 7.3, z, 2.6, 1.1, 4.9, slate)
    box(x - s * 0.2, 8.1, z + 1.6, 0.6, 1.9, 0.9, redBrick)
    for (const dz of [-0.22, 0.22]) cyl(x - s * 0.2, 9.26, z + 1.6 + dz, 0.24, 0.5, 0xad5738)
    for (let k = -1; k <= 2; k++) {
      const y = k * 2.51
      box(x - s * 1.53, y + 1.34, z, 0.24, 0.13, 5, portland)
      for (const dz of [-1.58, 0, 1.58]) {
        box(x - s * 1.52, y, z + dz, 0.12, 1.86, 1.2, portland)
        box(x - s * 1.6, y, z + dz, 0.06, 1.7, 1.04, glazing)
        box(x - s * 1.6, y - 0.95, z + dz, 0.26, 0.09, 1.32, portland)
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let i = -8; i <= 8; i++) terrace(s * (12.5 + rand()), 5 * i, s, i)
    // Neighbours on this side of the road.
    for (let i = 0; i < 7; i++) for (const e of [-1, 1]) terrace(s * 5.22, e * (10.5 + 5 * i), -s, i + (e > 0 ? 1 : 0))
    for (const z of [-5.5, 0.7, 6.4, -17, 17.5, -29, 29.5]) trees.plant(scene, s * 11.2, z, z === 0.7 ? 'plane' : 'lime', 0.62, -4.4)
    for (const e of [-1, 1]) box(s * 9, 0, e * 44, 9, 12, 2, redBrick)
  }
  frontage({ box, cyl, brick: redBrick, stone: portland, slate, glazing, chalk })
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
  // Carcasses either side of the built-in oven and the dishwasher bay.
  box(-1.6025, 0.38, -3.591, 1.305, 0.76, 0.79, ink)
  box(-2.245, 0.82, -3.591, 0.02, 0.14, 0.79, ink)
  box(1.2835, 0.45, -3.591, 1.943, 0.899, 0.79, ink)
  box(-0.323, 0.45, -3.552, 0.048, 0.88, 0.82, ink)
  box(0, 0.45, -3.96, 1.9, 0.88, 0.05, ink)
  box(-0.32, 0.05, -3.42, 1.27, 0.09, 0.45, ink)
  // One slab of stone with the opening for the sink cut out of it.
  const slab = new T.Shape([[-2.285, -0.43], [2.285, -0.43], [2.285, 0.43], [-2.285, 0.43]].map(([x, y]) => new T.Vector2(x, y)))
  slab.holes.push(new T.Path([[-1.82, -0.2], [-1.82, 0.187], [-0.85, 0.187], [-0.85, -0.2]].map(([x, y]) => new T.Vector2(x, y))))
  const stone = new T.ExtrudeGeometry(slab, { depth: 0.038, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }).rotateX(-pi / 2),
    grain = stone.attributes.uv
  for (let i = 0; i < grain.count; i++) grain.setXY(i, grain.getX(i) / 2.4 + 0.5, grain.getY(i) / 0.9 + 0.5)
  put(stone, 0, 0.888, -3.559, 1, 1, 1, marble)
  box(0, 1.36, -3.948, 4.52, 0.855, 0.079, marble)
  for (let i = -3; i <= 3; i++) {
    if (i === -1) continue
    const x = i * 0.643
    if (i) box(x, 0.498, -3.182, 0.636, 0.769, 0.049, walnut)
    if (!i) box(x, 2.179, -3.788, 0.635, 1.029, 0.412, walnut)
    if (i) box(x, 0.793, -3.129, 0.29, 0.018, 0.039, brass)
  }
  for (const s of [-1, 1]) box(s * 1.27, 1.648, -3.76, 1.86, 0.018, 0.324, warm)
  function stand(name, x, y, z, ry = 0, rx = 0) {
    const model = appliance(name)
    model.position.set(x, y + base, z)
    model.rotation.set(rx, ry, 0, 'YXZ')
    floors[base ? 1 : 0].add(model)
    return model
  }
  stand('oven', 0, 0.262, -3.128).scale.y = 1.1
  box(0, 0.178, -3.182, 0.63, 0.145, 0.049, walnut)
  box(0, 0.178, -3.132, 0.29, 0.018, 0.039, brass)
  stand('hob', 0, 0.931, -3.55)
  // The extractor lies in the underside of the middle cupboard.
  stand('hood', 0, 1.6625, -3.9, 0, pi / 2)
  stand('kettle', 0.66, 0.93, -3.79, -0.6)
  stand('toaster', 1.62, 0.93, -3.71, 0.06)
  stand('microwave', 1.98, 0.93, -3.46)
  // A stainless sink let into the worktop, with a two-handle mixer.
  stand('sink', -1.33, 0.783, -3.55)
  stand('kitchentap', -1.58, 0.929, -3.83)
  soft(1.12, 0.955, -3.4, 0.56, 0.041, 0.36, walnut, 0.11)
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
      0.95 + i * 0.162,
      1.049,
      -3.78,
      1,
      1,
      1,
      print,
    )
    cyl(0.95 + i * 0.162, 1.049, -3.78, 0.143, 0.232, chalk)
    cyl(0.95 + i * 0.162, 1.173, -3.78, 0.149, 0.024, oak)
    oval(0.95 + i * 0.162, 1.197, -3.78, 0.04, 0.035, 0.04, brass)
  }
  // Vegetables waiting on the board.
  for (const [name, x, z, ry, k] of [
    ['pepper', 0.98, -3.45, 0.6, 1],
    ['tomato', 1.09, -3.5, 0, 1],
    ['tomato', 1.155, -3.46, 2, 0.94],
    ['tomato', 1.1, -3.43, 4, 1.02],
    ['broccoli', 1.27, -3.47, 1.1, 0.9],
    ['cucumber', 1.12, -3.33, 0.18, 0.95],
    ['carrot', 1.33, -3.36, 0.9, 1],
  ])
    stand(name, x, 0.976, z, ry).scale.setScalar(k)
  function lamp(x, y, z, size) {
    cyl(x, y + 0.02, z, size * 0.56, 0.04, brass)
    cyl(x, y + size * 0.51, z, 0.029, size, brass)
    put(shade, x, y + size, z, size, 0.69 * size, size, warm)
  }
  // Small pots stand on worktops, a leafy one on tables, a tall one on the floor.
  function plant(x, y, z, s) {
    const kind = s < 0.44 ? 'aloe' : s < 0.8 ? 'philo' : 'ficus'
    const model = stand(kind, x, y, z, x * 7 + z * 3)
    model.scale.setScalar(kind === 'aloe' ? s * 2.4 : kind === 'philo' ? s : 1)
    return model
  }
  function stack(x, y, z, n = 3) {
    for (let i = 0; i < n; i++) {
      const a = 0.13 * Math.sin(i * 3.9)
      box(x, y + 0.018 + i * 0.036, z, 0.342, 0.034, 0.233, [moss, 0xa95437, 0xa68b64, 0x475c63][i % 4], a)
      box(x, y + 0.018 + i * 0.036, z + 0.005, 0.332, 0.023, 0.23, chalk, a)
    }
  }
  let printed = 0
  const prints = [
    { paper: '#f4debc', sun: '#e77843', tones: ['#d39964', '#93654f', '#584c43', '#577565', '#325449', '#192f2a'] },
    { paper: '#f3ecdc', leaves: true, tones: ['#48664f', '#6f8a63', '#2f4d43'] },
    { paper: '#efe6d6', blocks: true, tones: ['#c9694a', '#6f8f96', '#d9a94e', '#3f4f56'] },
    { paper: '#dfe5e2', sun: '#f3efe2', at: 140, tones: ['#b9c9ca', '#94adb1', '#6f8f98', '#50727e', '#375562', '#223a47'] },
    { paper: '#efe4d3', leaves: true, tones: ['#8f5a3c', '#b98255', '#5f4232'] },
  ]
  function art(x, z, w, h, ry = 0, y = 1.8) {
    const scheme = prints[printed++ % prints.length]
    const canvas = surface(384, 480, (c, W, H) => {
      c.fillStyle = scheme.paper
      c.fillRect(0, 0, W, H)
      if (scheme.leaves) {
        // Botanical print: a stem with paired leaves.
        c.strokeStyle = c.fillStyle = scheme.tones[0]
        c.lineWidth = 4
        c.beginPath()
        c.moveTo(W * 0.5, H * 0.92)
        c.quadraticCurveTo(W * 0.42, H * 0.5, W * 0.53, H * 0.1)
        c.stroke()
        for (let i = 0; i < 9; i++)
          for (const e of [-1, 1]) {
            const y = H * (0.82 - i * 0.082)
            c.save()
            c.translate(W * (0.475 + 0.02 * Math.sin(i)), y)
            c.rotate(e * (1.05 - i * 0.06))
            c.fillStyle = scheme.tones[(i + (e > 0 ? 1 : 0)) % scheme.tones.length]
            c.beginPath()
            c.ellipse(0, -62 + i * 3, 19 - i, 58 - i * 4, 0, 0, pi * 2)
            c.fill()
            c.restore()
          }
      } else if (scheme.blocks) {
        // Overlapping cut-paper shapes.
        c.globalCompositeOperation = 'multiply'
        for (const [i, x, y, r] of [[0, 140, 170, 105], [1, 245, 225, 92], [2, 165, 330, 84], [3, 262, 366, 50]]) {
          c.fillStyle = scheme.tones[i]
          c.beginPath()
          if (i % 2) c.roundRect(x - r, y - r, r * 1.8, r * 1.8, 16)
          else c.arc(x, y, r, 0, pi * 2)
          c.fill()
        }
        c.globalCompositeOperation = 'source-over'
      } else {
        c.fillStyle = scheme.sun
        c.beginPath()
        c.arc(scheme.at || 232, 164, 87, 0, pi * 2)
        c.fill()
        for (let i = 0; i < 6; i++) {
          c.fillStyle = scheme.tones[i]
          c.beginPath()
          c.moveTo(0, H)
          for (let j = 0; j <= W; j += 3)
            c.lineTo(j, 171 + i * 46 + 47 * Math.sin(j * 0.012 + i * 2.43 + (scheme.at || 0)) + rand() * 5)
          c.lineTo(W, H)
          c.fill()
        }
      }
      for (let i = 0; i < 3700; i++) {
        c.fillStyle = i % 2 ? '#fff3ed28' : '#100f1020'
        c.fillRect(rand() * W, rand() * H, 2, 2)
      }
    })
    const out = (d) => [x + d * Math.sin(ry), y, z + d * Math.cos(ry)]
    box(x, y, z, w, h, 0.054, oak, ry)
    box(...out(0.031), w - 0.056, h - 0.056, 0.018, chalk, ry)
    put(flat, ...out(0.042), w - 0.193, h - 0.193, 1, canvas, ry)
  }
  // Pictures climb the wall beside the stairs from the street.
  for (const s of [-1, 1]) for (const [z, y] of [[6.2, 1.62], [8.4, 0.22]]) art(s * 1.02, z, 0.52, 0.64, (-s * pi) / 2, y)
  plant(-2.03, 0.93, -3.64, 0.42)
  // Bed set into the west alcove, with a slatted screen and cotton quilt.
  solid(-3.41, -2.99, 1.72, 1.96)
  contact(-3.41, -2.95, 2.5, 2.7)
  stand('bed', -3.41, 0, -3.0)
  stand('bedside', -4.52, 0, -3.72)
  stand('aloe', -4.62, 0.461, -3.78, 0.4).scale.setScalar(0.8)
  solid(-4.52, -3.74, 0.46, 0.38)
  lamp(-4.42, 0.461, -3.72, 0.3)
  // A bench rug beside the bed.
  box(-3.41, 0.009, -1.82, 2.1, 0.016, 1.15, linen)
  for (const z of [-2.37, -1.27]) box(-3.41, 0.018, z, 2.06, 0.006, 0.03, moss)
  stand('basket', -4.62, 0, -1.05, 0.2).scale.setScalar(1.15)
  soft(-4.62, 0.12, -1.05, 0.36, 0.13, 0.27, linen, 0.2)
  art(-3.41, -3.933, 0.928, 1.047)
  // Low sideboard on the dining side of the bedroom partition.
  solid(-4.26, -0.255, 1.32, 0.46)
  box(-4.26, 0.45, -0.255, 1.32, 0.9, 0.46, walnut)
  box(-4.26, 0.91, -0.255, 1.34, 0.043, 0.49, marble)
  for (const x of [-4.58, -3.94]) {
    box(x, 0.49, -0.018, 0.608, 0.746, 0.035, walnut)
    box(x, 0.72, 0.009, 0.174, 0.018, 0.025, brass)
  }
  lamp(-4.56, 0.933, -0.242, 0.411)
  art(-4.25, -0.507, 1.05, 0.92)
  // Breakfast table and bentwood dining chairs.
  const tx = -3.74,
    tz = 1.921
  solid(tx, tz, 1.35, 1.35)
  contact(tx, tz, 2.66, 2.66)
  cyl(tx, 0.746, tz, 1.324, 0.071, walnut)
  cyl(tx, 0.379, tz, 0.173, 0.712, oak)
  cyl(tx, 0.059, tz, 0.72, 0.091, brass)
  plant(tx + 0.12, 0.782, tz, 0.45)
  stand('teapot', tx - 0.33, 0.782, tz, 0.8)
  for (const s of [-1, 1]) {
    solid(tx + s * 0.85, tz, 0.56, 0.5)
    stand('chair', tx + s * 0.85, 0, tz, (-s * pi) / 2)
  }
  for (const s of [-1, 1]) {
    const z = tz + s * 0.894
    solid(tx, z, 0.5, 0.56)
    stand('chair', tx, 0, z, s > 0 ? pi + 0.05 : -0.07)
    stand('plate', tx, 0.782, tz + s * 0.449)
    stand('saucer', tx - 0.25, 0.782, tz + s * 0.33)
    stand('cup', tx - 0.25, 0.79, tz + s * 0.33, s)
    box(tx + 0.21, 0.803, tz + s * 0.449, 0.022, 0.015, 0.267, steel)
  }
  // Oak and steel shelving with books, crockery and a trailing plant.
  solid(-4.27, 3.73, 1.16, 0.5)
  contact(-4.27, 3.72, 1.7, 1)
  stand('shelves', -4.27, 0, 3.74, pi)
  stand('vase', -4.62, 1.754, 3.74)
  stand('philo', -3.98, 1.754, 3.74, 1).scale.setScalar(0.42)
  stand('bowl', -4.55, 1.45, 3.73, 0.6)
  stack(-4.0, 1.5, 3.74, 4)
  for (let i = 0; i < 11; i++) {
    const h = 0.19 + 0.05 * Math.abs(Math.sin(i * 2.3))
    box(-4.68 + i * 0.037, 1.153 + h / 2, 3.75, 0.031, h, 0.17, [moss, 0xa95437, 0xe7dcc6, 0x475c63, 0x2f3438][i % 5])
  }
  stand('teapot', -3.98, 1.153, 3.73, 2.3)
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
  put(flat, 2.9, 0.011, 1.3, 3.3, 2.9, 1, rug, 0, -pi / 2)
  solid(2.56, 2.3, 2.6, 1.0)
  contact(2.56, 2.3, 3.6, 2)
  stand('sofa', 2.56, 0, 2.3, pi)
  put(cushion, 3.5, 0.62, 2.33, 0.46, 0.42, 0.17, 0xb15e3e, pi + 0.3, -0.25)
  // The table top is round, so its corners leave room to walk past.
  solid(2.72, 0.86, 0.84, 0.56)
  contact(2.72, 0.86, 1.5, 1.5)
  stand('coffee', 2.72, 0, 0.86)
  stack(2.52, 0.386, 0.98, 2)
  stand('bowl', 2.96, 0.386, 0.72, 0.4)
  stand('saucer', 2.68, 0.386, 0.6)
  stand('cup', 2.68, 0.394, 0.6, 2.4)
  stand('bedside', 1.52, 0, 3.66).scale.setScalar(1.05)
  solid(1.52, 3.66, 0.48, 0.4)
  lamp(1.52, 0.484, 3.66, 0.36)
  plant(4.7, 0, 2.66, 1)
  solid(4.7, 2.66, 0.4, 0.4)
  contact(4.7, 2.66, 0.9, 0.9)
  stand('basket', 1.52, 0.21, 3.66).scale.setScalar(0.85)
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
    stand,
  })
  art(1.83, 3.931, 1.04, 1.3, pi)
  radiators({ stand, solid }, [[-1, -2.035], [-1, 2.035], [1, 1.84]])
  solid(4.57, 3.63, 0.3, 0.3)
  cyl(4.57, 0.041, 3.63, 0.461, 0.071, brass)
  cyl(4.57, 0.661, 3.63, 0.034, 1.291, brass)
  put(shade, 4.57, 1.486, 3.63, 0.6, 0.443, 0.6, shadeLight)
  const iron = soften(new T.MeshStandardMaterial({ color: 0x23272a, metalness: 0.55, roughness: 0.46 }))
  spiral({ put, box, cyl, oval, scene, walnut, brass, plaster, iron })
  const flightUp = { ...STAIR, r: STAIR.r + 0.03 },
    wellTop = { ...STAIR, r: STAIR.well + 0.06 }
  base = STOREY
  upstairs({
    scene, box, soft, oval, cyl, put, flat, solid, contact, stand, surface, cloth, plant, lamp, stack, art,
    walnut, brass, marble, plaster, iron, warm, parquet, steel, tube, toggleLights, rooms, texture,
    kit: rooms.kit,
    walls: above,
    finishes: { stone: portland },
    ring: new T.TorusGeometry(0.042, 0.006, 6, 20),
    rod: new T.CylinderGeometry(0.007, 0.007, 1, 8),
    lit: () => lightsOn,
    inRooms(build) {
      enclosed = true
      build()
      enclosed = false
    },
  })
  base = 0
  for (const [x, z, up] of [
    [3.25, -2.1, 1],
    [3.25, 2.1, 1],
    [-0.3, -1.95, 1],
    [-3.5, -2.1, 1],
    [-3.5, 1.8, 1],
    [0.45, 2.4, 1],
    [-3.1, 5.8, 1],
    [3.1, 5.8, 1],
    [-3.1, 5.8],
    [3.1, 5.8],
    [-3.66, -2.2],
    [tx, tz],
    [2.914, 0.285],
    [0, -1.494],
    [0, 2.75],
    [4.22, -2.29],
  ]) {
    base = up ? STOREY : 0
    const lamp = stand('pendant', x, 2.3, z)
    base = 0
    lamp.traverse((m) => {
      if (m.material?.name.endsWith('pendant0')) m.material = globeGlass
      m.castShadow = false
    })
  }
  for (const { shape, mat, parts, parent } of batches.values()) {
    const group = new T.InstancedMesh(shape, mat, parts.length)
    parts.forEach(([matrix, finish], i) => {
      group.setMatrixAt(i, matrix)
      if (tinted.has(mat)) group.setColorAt(i, new T.Color(finish))
    })
    // Lamps, glass and printed light neither block the sun nor receive it.
    const solidPart = !mat.isMeshBasicMaterial && !mat.transparent
    group.castShadow = group.receiveShadow = solidPart
    parent.add(group)
  }
  // The street panorama gives metal, marble and varnish something to reflect.
  scene.environment = roadSky()
  const ambient = new T.HemisphereLight(0xfff5e8, 0xc9a889)
  const sun = new T.DirectionalLight(0xffedd5)
  // Low sun reaches the floor through the west windows. The walls and ceiling block the rest.
  sun.position.set(-11, 9.4, 3.6)
  sun.castShadow = !mobile
  sun.shadow.mapSize.setScalar(2048)
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 11, bottom: -8, near: 1, far: 36 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.022
  sun.shadow.radius = 3
  scene.add(ambient, sun)
  // Lamps and daylight inside the rooms are traced in advance. See bounce.js.
  const reflections = roomReflections(scene)
  const indirect = bounce(scene)
  const floorLamp = new T.PointLight(0xffc082, 3.5, 4)
  floorLamp.position.set(4.57, 1.46, 3.63)
  scene.add(floorLamp)
  let lampOn = true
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
    sunlight.opacity = mobile ? 0.32 * day : 0
    sky.setHex(0x132136).lerp(new T.Color(0xc5deee), day)
    ambient.intensity = (lightsOn ? 0.82 : 0.2) + day * 1.12
    warm.color.set(lightsOn ? 0xffe7ae : 0x827a6a)
    globeGlass.emissiveIntensity = lightsOn ? 0.95 - 0.35 * day : 0
    sun.intensity = 0.08 + day * (mobile ? 1.3 : 3.6)
    const lamps = lightsOn ? 1 - 0.78 * day : 0.012,
      sunny = 0.74 * day
    indirect.mix([sunny + 0.012, sunny + 0.016, sunny + 0.03], [lamps, lamps, lamps])
    reflections.refresh(day, lightsOn)
  }
  indirect.cover()
  // One set of shaders for solid things, whether or not a model asked for shadows.
  scene.traverse((m) => {
    if (m.material?.isMeshStandardMaterial && !m.material.transparent && !m.material.emissive.getHex()) m.receiveShadow = true
  })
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
    walls: [walls, above],
    posts: [flightUp, wellTop],
    // 0 is the ground floor, 1 the upper floor. Both show while the player is on the stairs.
    show(level) {
      floors[0].visible = level !== 1
      floors[1].visible = level !== 0
    },
    setHour,
    cover: indirect.cover,
    doors,
    rooms,
    showStreet,
    toggleLights,
    get lightsOn() {
      return lightsOn
    },
  }
}
