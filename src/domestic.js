import { laundryRoom } from './laundryRoom.js'
import { childrensRoom } from './childrensRoom.js'
import * as T from 'three'

// Two rear rooms flank the stairs. Both doors slide into the partition.
export function domestic({
  scene,
  box,
  soft,
  oval,
  cyl,
  put,
  flat,
  parquet,
  warm,
  plant,
  marble,
  brass,
  plaster,
  solid,
  partition,
  action,
  motions,
  texture,
  surface,
  fabric,
  contact,
  toggleLights,
}) {
  const cream = 0xf7f4e9,
    ink = 0x202f3b
  const pi = Math.PI
  for (const s of [-1, 1]) {
    put(flat, s * 3.1, 0, 5.75, 3.8, 3.5, 1, parquet, 0, -pi / 2)
    box(s * 3.1, 3.14, 5.75, 4, 0.12, 3.5, cream)
    solid(s * 1.12, 5.8, 0.16, 3.5)
    partition(s * 3.1, 7.49, 3.98, 0.18)
    solid(s * 5.09, 5.8, 0.18, 3.5)
    for (const [y, h] of [
      [0.44, 0.88],
      [2.8, 0.56],
    ])
      box(s * 5.09, y, 5.8, 0.18, h, 3.5, plaster)
    for (const z of [4.57, 7.03]) box(s * 5.09, 1.7, z, 0.18, 1.64, 0.86, plaster)
    box(s * 4.99, 0.89, 5.8, 0.33, 0.068, 1.78, cream)
    for (const z of [5, 5.8, 6.6]) box(s * 5.02, 1.7, z, 0.1, 1.64, 0.05, cream)
    box(s * 5.02, 1.7, 5.8, 0.1, 0.065, 1.64, cream)
    for (let j = 0; j < 6; j++) box(s * 4.94, 2.57 - j * 0.045, 5.8, 0.07, 0.055, 1.79, 0xdacbad, 0, 0.22)
    for (const x of [1.21, 4.99]) box(s * x, 0.09, 5.8, 0.04, 0.18, 3.3, cream)
  }
  childrensRoom({ scene, box, soft, oval, cyl, put, flat, brass, solid, action, surface, fabric, contact })
  laundryRoom({
    scene,
    box,
    soft,
    oval,
    cyl,
    put,
    flat,
    marble,
    brass,
    solid,
    action,
    motions,
    texture,
    surface,
    fabric,
    contact,
    warm,
    plant,
  })
  function machine(x, z, name, washer) {
    const direction = washer ? -1 : 1
    const steel = 0xb6bec2
    soft(x, 0.49, z, 0.626, 0.79, 0.068, washer ? cream : steel)
    box(x, 0.792, z + direction * 0.036, 0.603, 0.126, 0.013, ink)
    cyl(x - 0.036, 0.792, z + direction * 0.058, 0.094, 0.042, steel, 0, pi / 2)
    box(x - 0.036, 0.823, z + direction * 0.081, 0.006, 0.021, 0.004, ink)
    box(x - 0.193, 0.797, z + direction * 0.05, 0.15, 0.018, 0.021, steel)
    if (washer) {
      for (const [d, off, col] of [
        [0.478, 0.046, steel],
        [0.431, 0.066, ink],
        [0.361, 0.082, 0x385366],
        [0.29, 0.09, 0x192b35],
      ])
        cyl(x, 0.415, z - off, d, 0.027, col, 0, pi / 2)
      const lens = new T.MeshStandardMaterial({
        color: 0x203648,
        transparent: true,
        opacity: 0.44,
        roughness: 0.19,
        metalness: 0.3,
        depthWrite: false,
      })
      oval(x, 0.415, z - 0.141, 0.357, 0.357, 0.054, lens)
      for (const [r, t, d, col] of [
        [0.228, 0.009, 0.065, steel],
        [0.195, 0.018, 0.11, ink],
        [0.177, 0.005, 0.136, steel],
      ])
        put(new T.TorusGeometry(r, t, 8, 56), x, 0.415, z - d, 1, 1, 1, col)
      put(new T.TorusGeometry(0.152, 0.005, 6, 24, 0.83), x, 0.415, z - 0.158, 1, 1, 1, 0xc1cfd3, 0, 0, 0.43)
      soft(x + 0.226, 0.231, z - 0.042, 0.112, 0.108, 0.008, steel)
      soft(x + 0.226, 0.231, z - 0.048, 0.105, 0.1, 0.006, cream)
      for (let j = 0; j < 10; j++) {
        const angle = 0.32 + j * 0.282
        box(
          x - 0.036 + 0.055 * Math.cos(angle),
          0.792 + 0.055 * Math.sin(angle),
          z - 0.044,
          0.004,
          0.005,
          0.004,
          steel,
        )
      }
      const badge = surface(384, 128, (c, w, h) => {
        c.fillStyle = '#f7f4e9'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#192933'
        c.font = '750 46px Inter'
        c.fillText('EcoWash', 18, 54)
        c.font = '500 34px Inter'
        c.fillText('8 kg   ·   1400 rpm', 18, 107)
      })
      put(flat, x + 0.198, 0.682, z - 0.037, 0.173, 0.057, 1, badge, pi)
      box(x, 0.154, z + direction * 0.037, 0.57, 0.008, 0.012, steel)
    } else {
      box(x, 0.674, z + direction * 0.052, 0.466, 0.069, 0.043, ink)
      box(x, 0.701, z + direction * 0.079, 0.487, 0.026, 0.033, steel)
      for (let i = 0; i < 6; i++) box(x, 0.132 + i * 0.012, z + direction * 0.037, 0.55, 0.005, 0.009, ink)
    }
    const display = texture(256, 96, () => {})
    const c = display.map.image.getContext('2d')
    put(flat, x + 0.152, 0.792, z + direction * 0.046, 0.187, 0.078, 1, display, washer ? pi : 0)
    let drum
    if (washer) {
      drum = new T.Group()
      drum.position.set(x, 0.415, z - 0.108)
      scene.add(drum)
      for (let i = 0; i < 7; i++) {
        const a = (i * 2 * pi) / 7
        const cloth = new T.Mesh(
          new T.SphereGeometry(1, 10, 6),
          new T.MeshStandardMaterial({ color: [0x789ab7, 0xb4b7b5, 0x405a69, 0x476770][i % 4] }),
        )
        cloth.scale.set(0.073, 0.038 + (i % 3) * 0.013, 0.011)
        cloth.position.set(0.086 * Math.sin(a), 0.089 * Math.cos(a), i * 0.001)
        cloth.rotation.z = -a
        drum.add(cloth)
      }
    }
    let left = 0
    function draw() {
      c.fillStyle = '#12212d'
      c.fillRect(0, 0, 256, 96)
      c.fillStyle = '#98fbe0'
      c.font = washer ? '650 45px Inter' : '650 58px Inter'
      c.textAlign = 'center'
      c.fillText(left ? '0:' + String(Math.ceil(left)).padStart(2, '0') : 'Ready', 128, washer ? 48 : 70)
      if (washer) {
        c.font = '600 24px Inter'
        const phase = left > 12 ? 'Wash' : left > 6 ? 'Rinse' : left ? 'Spin' : 'Cotton'
        c.fillText(phase + '   40°C', 128, 81)
      }
      display.map.needsUpdate = true
    }
    draw()
    motions.push((dt) => {
      if (!left) return
      if (drum) drum.rotation.z += dt * (left > 6 ? 3 * Math.sin(left * 1.7) : Math.min(10, left * 6))
      const prev = Math.ceil(left)
      left = Math.max(0, left - dt)
      if (Math.ceil(left) !== prev) draw()
    })
    action(
      x,
      z + direction * 0.1,
      name,
      () => (left ? 'Stop wash' : 'Start wash'),
      () => {
        left = left ? 0 : 30
        draw()
      },
      1.16,
    )
  }
  machine(3.11, 6.592, 'Washing machine', true)
  machine(-0.643, -3.166, 'Dishwasher', false)
  // Two-way wall controls share the master circuit with L and the touch button.
  const rockers = []
  let enabled = true
  for (const [x, z, side] of [
    [-0.81, 3.982, -1],
    [-2.14, -0.502, 1],
    [1.65, -0.515, 1],
    [1.43, -0.708, -1],
    [-3.78, -0.715, -1],
    [-2.11, 4.194, 1],
    [2.22, 4.194, 1],
    [3.56, -0.71, -1],
  ]) {
    soft(x, 1.24, z, 0.14, 0.158, 0.026, cream)
    for (const d of [-0.053, 0.053]) cyl(x + d, 1.24, z + side * 0.014, 0.009, 0.005, brass, 0, pi / 2)
    const rocker = new T.Mesh(
      new T.BoxGeometry(0.06, 0.098, 0.022),
      new T.MeshStandardMaterial({ color: 0xeee9de }),
    )
    rocker.position.set(x, 1.24, z + side * 0.022)
    scene.add(rocker)
    rockers.push({ rocker, side })
    action(x, z + side * 0.049, 'Lights', () => (enabled ? 'Switch off' : 'Switch on'), toggleLights, 1.07)
  }
  return (on) => {
    enabled = on
    for (const { rocker, side } of rockers) rocker.rotation.x = side * (on ? 0.24 : -0.24)
  }
}
