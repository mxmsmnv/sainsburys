import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { mobile } from './mobile.js'

const pi = Math.PI

// Tiled surfaces keep their scale in metres, whatever the size of the wall.
function tiler({ surface, put }) {
  const speckle = (c, w, h, n, tone) => {
    for (let i = 0; i < n; i++) {
      c.fillStyle = tone(i)
      c.fillRect((i * 7919) % w, (i * 6271) % h, 1 + (i % 3), 1)
    }
  }
  const vein = (c, x, y, len, color, seed) => {
    c.strokeStyle = color
    c.lineWidth = 0.7 + (seed % 3) * 0.6
    c.beginPath()
    c.moveTo(x, y)
    for (let i = 1; i < 9; i++) c.lineTo(x + (len * i) / 8, y + Math.sin(seed + i * 1.7) * 13 + i * 5)
    c.stroke()
  }
  // White metro tiles, laid half over, each with its own shade and a pillowed edge.
  const metro = surface(512, 512, (c, w, h) => {
    c.fillStyle = '#c9c5bb'
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 8; j++)
      for (let i = -1; i < 4; i++) {
        const x = i * 128 + (j % 2) * 64,
          y = j * 64,
          v = Math.sin((((i + 4) % 4) + 1) * 37 + j * 91) * 5
        const shade = c.createLinearGradient(0, y, 0, y + 64)
        shade.addColorStop(0, `rgb(${250 + v},${249 + v},${244 + v})`)
        shade.addColorStop(1, `rgb(${236 + v},${234 + v},${227 + v})`)
        c.fillStyle = shade
        c.beginPath()
        c.roundRect(x + 1.5, y + 1.5, 125, 61, 4)
        c.fill()
      }
  }, 0.16)
  // Honed marble squares, white and dark green, with veins that stop at the joints.
  const checks = (dark, light) =>
    surface(1024, 1024, (c, w, h) => {
      c.fillStyle = '#8f8b82'
      c.fillRect(0, 0, w, h)
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          const odd = (i + j) % 2
          c.save()
          c.beginPath()
          c.rect(i * 256 + 1.5, j * 256 + 1.5, 253, 253)
          c.clip()
          c.fillStyle = odd ? dark : light
          c.fillRect(i * 256, j * 256, 256, 256)
          for (let k = 0; k < 9; k++)
            vein(c, i * 256 - 30, j * 256 + ((k * 71 + i * 53 + j * 29) % 256), 330, odd ? '#ffffff20' : '#8c877c2e', k + i * 3 + j * 7)
          c.restore()
        }
      speckle(c, w, h, 5000, (i) => (i % 2 ? '#ffffff14' : '#0000000d'))
    }, 0.24)
  const slab = surface(1024, 1024, (c, w, h) => {
    c.fillStyle = '#efece5'
    c.fillRect(0, 0, w, h)
    for (let k = 0; k < 46; k++) vein(c, ((k * 211) % w) - 200, (k * 97) % h, 520, k % 6 ? '#8c877c26' : '#7b766c55', k)
    speckle(c, w, h, 4000, (i) => (i % 2 ? '#ffffff22' : '#00000009'))
  }, 0.14)
  const all = { metro, slab, green: checks('#3f5a50', '#eeebe3'), grey: checks('#8d8f8c', '#f1eee8') }
  for (const [name, m] of Object.entries(all)) {
    m.map.wrapS = m.map.wrapT = T.RepeatWrapping
    m.envMapIntensity = 1
    m.color.setScalar(name === 'metro' ? 0.95 : 0.88)
    if (name !== 'slab') {
      m.bumpMap = m.map
      m.bumpScale = name === 'metro' ? 0.9 : 0.25
    }
  }
  // Metres covered by one repeat of each picture.
  const size = { metro: 0.6, slab: 1.6, green: 0.8, grey: 1.2 }
  return (name, x, y, z, w, h, ry = 0, rx = 0) => {
    const g = new T.PlaneGeometry(w, h),
      uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / size[name], (uv.getY(i) * h) / size[name])
    put(g, x, y, z, 1, 1, 1, all[name], ry, rx)
  }
}

// Things both bathrooms share. `y` lifts the parts that are not placed through the batches.
function plumbing({ scene, stand, action, motions, brass, box, y = 0 }) {
  const water = new T.MeshBasicMaterial({ color: 0xd9f1f8, transparent: true, opacity: 0.7, depthWrite: false })
  const jet = new T.CylinderGeometry(0.0065, 0.0045, 1, 10)
  function running(mesh, x, z, name, range, on = 'Turn on', off = 'Turn off', time = 10) {
    let left = 0
    mesh.visible = false
    action(x, z, name, () => (left ? off : on), () => {
      left = left ? 0 : time
      mesh.visible = !!left
    }, range)
    motions.push((dt) => {
      if (!left) return
      left = Math.max(0, left - dt)
      mesh.visible = !!left
      mesh.userData.flow?.(time - left)
    })
  }
  return {
    // The British three-hole mixer: hot and cold levers feed a single swan neck.
    mixer(x, h, z, ry, { k = 1, fall, at, name = 'Basin tap', range = 1.05 }) {
      const model = stand('mixer', x, h, z, ry)
      model.scale.setScalar(k)
      const reach = 0.053 * k,
        stream = new T.Mesh(jet, water)
      stream.scale.y = fall
      stream.position.set(x + Math.sin(ry) * reach, y + h + 0.138 * k - fall / 2, z + Math.cos(ry) * reach)
      scene.add(stream)
      running(stream, ...at, name, range)
      for (const [s, color] of [[-1, 0xb23a32], [1, 0x2f62a8]])
        box(x + Math.cos(ry) * s * 0.146 * k, h + 0.0712 * k, z - Math.sin(ry) * s * 0.146 * k, 0.009 * k, 0.003, 0.009 * k, color, ry)
    },
    shower(x, h, z, ry, floor, at) {
      stand('shower', x, h, z, ry)
      const drops = new T.InstancedMesh(new T.CylinderGeometry(0.0017, 0.0017, 1, 5), water, 110),
        spot = new T.Object3D()
      const top = y + h + 1.08,
        run = top - y - floor
      const cx = x + Math.sin(ry) * 0.2,
        cz = z + Math.cos(ry) * 0.2
      drops.frustumCulled = false
      drops.userData.flow = (t) => {
        for (let i = 0; i < 110; i++) {
          const r = 0.105 * Math.sqrt((i + 0.5) / 110),
            a = i * 2.4,
            v = (i * 0.7549 + t * 2.3) % 1
          spot.position.set(cx + r * Math.cos(a) * (1 + v * 0.35), top - v * run, cz + r * Math.sin(a) * (1 + v * 0.35))
          spot.scale.y = Math.min(0.1 + v * 0.16, 2 * (run - v * run) + 0.01)
          spot.updateMatrix()
          drops.setMatrixAt(i, spot.matrix)
        }
        drops.instanceMatrix.needsUpdate = true
      }
      drops.userData.flow(0)
      scene.add(drops)
      running(drops, ...at, 'Shower', 1.3, 'Turn on', 'Turn off', 25)
    },
    toilet(x, z, ry, at) {
      stand('toilet', x, 0.01, z, ry)
      const [u, v] = [Math.sin(ry), Math.cos(ry)]
      const swirl = new T.Mesh(new T.CircleGeometry(0.1, 24).rotateX(-pi / 2), water)
      swirl.position.set(x + u * 0.1, y + 0.3, z + v * 0.1)
      scene.add(swirl)
      running(swirl, ...at, 'Toilet', 1.15, 'Flush', 'Flush', 3)
    },
    brass,
  }
}

function mirror({ scene, silver, box, brass, y = 0 }, x, h, z, w, tall, ry, inFront) {
  const glass = new Reflector(new T.PlaneGeometry(w, tall), {
    textureWidth: mobile ? 256 : 768,
    textureHeight: mobile ? 256 : 512,
    multisample: 0,
    clipBias: 0.002,
    color: 0x8b8b89,
  })
  const [u, v] = [Math.sin(ry), Math.cos(ry)]
  glass.position.set(x + u * 0.026, y + h, z + v * 0.026)
  glass.rotation.y = ry
  silver(glass, inFront, y)
  scene.add(glass)
  box(x + u * 0.01, h, z + v * 0.01, w + 0.02, tall + 0.02, 0.02, 0x2b2a28, ry)
  for (const s of [-1, 1]) {
    box(x + v * s * (w / 2 + 0.008) + u * 0.02, h, z - u * s * (w / 2 + 0.008) + v * 0.02, 0.018, tall + 0.034, 0.034, brass, ry)
    box(x + u * 0.02, h + s * (tall / 2 + 0.008), z + v * 0.02, w + 0.034, 0.018, 0.034, brass, ry)
  }
}

const clear = () =>
  new T.MeshPhysicalMaterial({ color: 0xdfeeea, transparent: true, opacity: 0.16, roughness: 0.03, metalness: 0, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.6 })

function wallLight({ stand, warm, oval }, x, h, z, ry) {
  const lamp = stand('sconce', x, h, z, ry)
  lamp.traverse((m) => {
    if (m.material?.name === 'sconce1') m.material = wallLight.glass ??= new T.MeshStandardMaterial({ color: 0xffefd2, transparent: true, opacity: 0.24, roughness: 0.05, emissive: 0xffc987, emissiveIntensity: 0.3, depthWrite: false })
    if (m.isMesh) m.castShadow = false
  })
  oval(x + 0.05 * Math.sin(ry), h + 0.19, z + 0.05 * Math.cos(ry), 0.028, 0.1, 0.028, warm)
}

// Ground floor. The room is 1.6 m wide and 3.3 m deep, with the bath across the far end.
export function familyBathroom(tools) {
  const { box, solid, contact, stand, marble, walnut, brass, cyl, soft } = tools
  const tile = tools.tile ?? tiler(tools),
    pipes = plumbing(tools)
  const west = 3.403,
    east = 5,
    north = -4,
    south = -0.675,
    cream = 0xf5f1e6
  tile('green', (west + east) / 2, 0.009, (north + south) / 2, east - west, south - north, 0, -pi / 2)
  // Tiles to the ceiling round the bath, and to the height of the dado elsewhere.
  tile('metro', (west + east) / 2, 1.2, north + 0.021, east - west, 2.4, 0)
  tile('metro', west + 0.021, 1.2, -3.66, 0.68, 2.4, pi / 2)
  tile('metro', east - 0.004, 1.2, -3.66, 0.68, 2.4, -pi / 2)
  tile('metro', west + 0.021, 0.6, -2.85, 0.94, 1.2, pi / 2)
  tile('metro', west + 0.021, 0.6, -0.97, 0.585, 1.2, pi / 2)
  tile('metro', (west + east) / 2, 0.6, south - 0.021, east - west, 1.2, pi)
  for (const [x, y, z, w, d] of [
    [(west + east) / 2, 2.41, north + 0.014, east - west, 0.036],
    [west + 0.014, 2.41, -3.66, 0.036, 0.68],
    [east - 0.012, 2.41, -3.66, 0.036, 0.68],
    [west + 0.016, 1.212, -2.85, 0.04, 0.94],
    [west + 0.016, 1.212, -0.97, 0.04, 0.585],
    [(west + east) / 2, 1.212, south - 0.016, east - west, 0.04],
  ])
    box(x, y, z, w, 0.026, d, 0x35564a)
  // Claw-foot bath with a shower over it and a folding glass screen.
  const tub = stand('bath', 4.2, 0.01, -3.6)
  tub.scale.setScalar(0.955)
  solid(4.2, -3.62, 1.6, 0.74)
  pipes.shower(west + 0.022 + 0.32, 0.98, -3.6, pi / 2, 0.3, [4.05, -3.5])
  box(3.83, 1.38, -3.262, 0.8, 1.36, 0.008, tools.glass ?? (tools.glass = clear()))
  box(west + 0.032, 1.38, -3.262, 0.02, 1.38, 0.024, brass)
  box(3.83, 2.065, -3.262, 0.8, 0.012, 0.016, brass)
  stand('shampoo', 4.62, 0.735, -3.915, 0.05).scale.setScalar(0.94)
  box(4.62, 0.727, -3.925, 0.4, 0.014, 0.1, marble)
  // Toilet between the bath and the door.
  pipes.toilet(west + 0.325, -2.78, pi / 2, [west + 0.4, -2.78])
  solid(west + 0.31, -2.78, 0.62, 0.4)
  contact(west + 0.36, -2.78, 0.8, 0.56)
  stand('paper', west + 0.088, 0.68, -2.45, pi / 2)
  stand('brush', west + 0.1, 0.01, -3.1)
  // Pedestal basin under a mirror.
  const basin = stand('pedestal', 4.2, 0.01, south - 0.25, pi)
  basin.scale.x = 0.82
  solid(4.2, south - 0.24, 0.66, 0.47)
  contact(4.2, south - 0.24, 0.6, 0.5)
  pipes.mixer(4.2, 0.858, south - 0.1, pi, { k: 0.92, fall: 0.15, at: [4.2, -1.1] })
  stand('soap', 3.93, 0.862, south - 0.12, pi - 0.5).scale.setScalar(0.86)
  stand('tumbler', 4.47, 0.862, south - 0.1).scale.setScalar(0.86)
  mirror(tools, 4.2, 1.72, south, 0.6, 0.78, pi, (p) => p.x >= 3.33 && p.z <= -0.73)
  for (const s of [-1, 1]) wallLight(tools, 4.2 + s * 0.52, 1.62, south - 0.076, pi)
  // Towels: a column radiator with a rail, and a spare pair on the sill.
  const rail = stand('rail', west + 0.12, 0.01, -0.975, pi / 2)
  rail.scale.setScalar(0.74)
  solid(west + 0.12, -0.975, 0.22, 0.56)
  stand('towels', 4.9, 0.625, -1.2, pi / 2).scale.setScalar(0.62)
  stand('aloe', 4.88, 0.625, -2.7).scale.setScalar(0.7)
  // Linen roller blind in place of floor-length curtains.
  cyl(4.86, 2.72, -2.035, 0.05, 2.36, cream, 0, pi / 2)
  box(4.86, 2.5, -2.035, 0.006, 0.42, 2.3, 0xe5dccb)
  box(4.86, 2.285, -2.035, 0.018, 0.026, 2.3, walnut)
  soft(4.25, 0.02, -2.75, 0.8, 0.022, 0.52, 0x8ea297)
}

// Upper floor, over the laundry room. It opens from the main bedroom.
export function ensuite(tools) {
  const { box, cyl, solid, contact, stand, marble, walnut, brass, soft, plaster, put, flat } = tools
  const tile = tiler(tools),
    pipes = plumbing(tools)
  const west = 1.2,
    east = 5,
    north = 4.18,
    south = 7.4,
    mx = (west + east) / 2,
    mz = (north + south) / 2
  box(1.12, 1.54, 5.8, 0.16, 3.08, 3.5, plaster)
  tile('grey', mx, 0.009, mz, east - west, south - north, 0, -pi / 2)
  // Painted plaster above the stone.
  const paint = new T.MeshStandardMaterial({ color: 0x9fb0a2, roughness: 0.9 })
  for (const [x, z, w, ry] of [[west + 0.004, 5.28, 2.2, pi / 2], [3.61, south - 0.004, 2.78, pi], [3.735, north + 0.006, 2.53, 0]])
    put(flat, x, 2.0, z, w, 1.68, 1, paint, ry)
  // Marble dado with a brass line. The shower is lined to the ceiling.
  const dado = 1.14
  tile('slab', west + 0.022, dado / 2, 5.28, 2.2, dado, pi / 2)
  tile('slab', west + 0.022, 1.52, 6.89, 1.02, 3.04, pi / 2)
  tile('slab', 1.71, 1.52, south - 0.022, 1.02, 3.04, pi)
  tile('slab', 3.61, dado / 2, south - 0.022, 2.78, dado, pi)
  tile('slab', 3.735, dado / 2, north + 0.022, 2.53, dado, 0)
  tile('slab', east - 0.022, 0.42, mz, south - north, 0.84, -pi / 2)
  for (const [x, z, w, d] of [
    [west + 0.016, 5.28, 0.034, 2.2],
    [3.61, south - 0.016, 2.78, 0.034],
    [3.735, north + 0.016, 2.53, 0.034],
  ]) {
    box(x, dado + 0.012, z, w, 0.026, d, marble)
    box(x, dado - 0.012, z, w + 0.004, 0.006, d + 0.004, brass)
  }
  // Claw-foot bath under the window. Its mixer stands on the sill.
  const tub = stand('bath', 4.56, 0.01, 5.8, pi / 2)
  tub.scale.setScalar(1.04)
  solid(4.6, 5.8, 0.8, 1.7)
  pipes.mixer(4.885, 0.925, 5.8, -pi / 2, { k: 1.35, fall: 0.62, at: [4.25, 5.8], name: 'Bath tap', range: 1.2 })
  box(4.56, 0.768, 6.12, 0.86, 0.02, 0.15, walnut)
  stand('dish', 4.66, 0.779, 6.12).scale.setScalar(0.8)
  soft(4.66, 0.8, 6.12, 0.062, 0.024, 0.042, 0xe9dcc0)
  const cloth = stand('roll', 4.42, 0.779, 6.12, 0.2)
  cloth.scale.setScalar(0.42)
  soft(3.83, 0.022, 5.8, 0.56, 0.026, 0.92, 0xd9d3c4)
  // Walk-in shower in the corner.
  stand('tray', 1.72, 0.005, 6.88, 0).scale.set(1.13, 1, 1.13)
  pipes.shower(1.72, 1.0, south - 0.022 - 0.32, pi, 0.05, [1.72, 7.0])
  const glass = clear()
  box(2.24, 1.08, 6.88, 0.01, 2.06, 1.0, glass)
  box(1.33, 1.08, 6.375, 0.26, 2.06, 0.01, glass)
  for (const [x, y, z, w, h, d] of [
    [2.24, 2.118, 6.88, 0.024, 0.018, 1.03],
    [2.24, 0.055, 6.88, 0.024, 0.018, 1.03],
    [1.72, 2.118, 6.375, 1.05, 0.018, 0.024],
    [1.33, 0.055, 6.375, 0.26, 0.018, 0.024],
    [2.24, 1.08, 6.375, 0.026, 2.09, 0.026],
  ])
    box(x, y, z, w, h, d, brass)
  solid(2.24, 6.88, 0.05, 1.04)
  solid(1.33, 6.375, 0.26, 0.05)
  box(1.29, 1.18, 7.31, 0.14, 0.016, 0.14, marble)
  const bottles = stand('shampoo', 1.3, 1.188, 7.18, pi / 2)
  bottles.scale.setScalar(0.8)
  box(1.275, 1.18, 7.18, 0.11, 0.016, 0.32, marble)
  // Toilet.
  pipes.toilet(2.86, south - 0.325, pi, [2.86, 7.0])
  solid(2.86, south - 0.31, 0.4, 0.62)
  contact(2.86, south - 0.36, 0.56, 0.8)
  stand('paper', 2.52, 0.7, south - 0.088, pi)
  stand('brush', 3.18, 0.01, south - 0.12)
  // Heated towel rail, laundry and a stool of clean towels.
  stand('rail', 3.86, 0.01, south - 0.16, pi)
  solid(3.86, south - 0.15, 0.76, 0.3)
  stand('laundry', 4.66, 0.01, 7.08, pi / 2)
  solid(4.66, 7.08, 0.46, 0.58)
  contact(4.66, 7.08, 0.7, 0.8)
  cyl(4.62, 0.43, 4.52, 0.36, 0.03, walnut)
  for (let i = 0; i < 3; i++) cyl(4.62 + 0.12 * Math.cos(i * 2.1), 0.21, 4.52 + 0.12 * Math.sin(i * 2.1), 0.022, 0.42, brass)
  stand('towels', 4.62, 0.446, 4.52, 0.2).scale.setScalar(0.86)
  stand('roll', 4.62, 0.536, 4.52, 0.35).scale.setScalar(0.76)
  solid(4.62, 4.52, 0.34, 0.34)
  // Double vanity: walnut drawers, a marble top and two bowls, each with its own mixer.
  const vx = 3.36
  box(vx, 0.52, north + 0.27, 1.46, 0.5, 0.48, walnut)
  box(vx, 0.79, north + 0.275, 1.52, 0.034, 0.53, marble)
  box(vx, 0.18, north + 0.27, 1.4, 0.024, 0.44, walnut)
  for (const s of [-1, 1]) {
    for (const d of [0.06, 0.48]) box(vx + s * 0.7, 0.14, north + d, 0.034, 0.28, 0.034, brass)
    for (const j of [0, 1]) {
      box(vx + s * 0.363, 0.4 + j * 0.245, north + 0.517, 0.712, 0.234, 0.02, walnut)
      box(vx + s * 0.363, 0.46 + j * 0.245, north + 0.538, 0.2, 0.012, 0.022, brass)
    }
    stand('basin', vx + s * 0.37, 0.807, north + 0.32).scale.set(0.96, 0.72, 0.92)
    pipes.mixer(vx + s * 0.37, 0.807, north + 0.085, 0, { k: 1.18, fall: 0.11, at: [vx + s * 0.37, 4.75] })
    stand('roll', vx + s * 0.42, 0.194, north + 0.27, pi / 2 + s * 0.05).scale.setScalar(0.9)
    wallLight(tools, vx + s * 0.86, 1.58, north + 0.076, 0)
  }
  stand('towels', vx, 0.194, north + 0.27).scale.setScalar(0.9)
  solid(vx, north + 0.27, 1.5, 0.56)
  contact(vx, north + 0.28, 1.8, 0.8)
  stand('soap', vx - 0.02, 0.807, north + 0.2)
  stand('tumbler', vx + 0.07, 0.807, north + 0.16).scale.setScalar(0.9)
  mirror(tools, vx, 1.68, north, 1.42, 0.84, 0, (p) => p.x > 1.2 && p.z > 4.2)
  stand('aloe', 4.9, 0.925, 6.42).scale.setScalar(0.8)
}
