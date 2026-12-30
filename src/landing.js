import * as T from 'three'
import { joinery } from './terraces.js'

// The stairs and the apartment use the same floor datum. The camera passes
// through the real doorway, so the kitchen is visible as the hinges turn.
export function landing({ scene, box, oval, texture, walnut, brass, warm, plaster, brick }) {
  const cream = 0xeee1c6,
    green = 0x244440
  const cube = new T.BoxGeometry(),
    sphere = new T.SphereGeometry(0.5, 20, 12)
  const paint = new Map()
  function leaf(y, z, body, edge) {
    const pivot = new T.Group()
    pivot.position.set(-0.595, y, z)
    scene.add(pivot)
    const mesh = (shape) => (x, h, d, w, b, l, color) => {
      if (!paint.has(color)) paint.set(color, new T.MeshStandardMaterial({ color }))
      const m = new T.Mesh(shape, color.isMaterial ? color : paint.get(color))
      m.position.set(0.595 + x, h, d)
      m.scale.set(w, b, l)
      pivot.add(m)
    }
    joinery(mesh(cube), mesh(sphere), body, edge, brass)
    const number = new T.Mesh(
      new T.PlaneGeometry(0.228, 0.126),
      texture(256, 128, (c) => {
        c.fillStyle = '#241a10'
        c.textAlign = 'center'
        c.font = 'bold 109px Georgia'
        c.fillText('18', 128, 103)
      }),
    )
    number.position.set(0.595, 1.65, 0.071)
    pivot.add(number)
    for (const s of [-1, 1])
      for (const v of [0.55, 1.63]) {
        mesh(cube)(s * 0.263, v, -0.042, 0.459, 0.923, 0.041, edge)
        mesh(cube)(s * 0.263, v, -0.064, 0.378, 0.835, 0.029, body)
      }
    mesh(sphere)(0.44, 1.083, -0.105, 0.088, 0.088, 0.117, brass)
    for (const k of [-1, 1]) {
      box(k * 0.699, y + 1.138, z, 0.205, 2.276, 0.256, cream)
      box(k * 0.69, y + 1.137, z + 0.142, 0.114, 2.274, 0.047, 0xcab99b)
    }
    box(0, y + 2.33, z, 1.705, 0.172, 0.32, cream)
    box(0, y + 2.43, z, 1.806, 0.06, 0.371, cream)
    return pivot
  }
  const lower = leaf(-2.7, 11, 0xc05a1d, 0xda722c)
  const upper = leaf(0, 4.09, 0x173936, 0x285550)
  const rug = new T.MeshStandardMaterial({
    map: texture(384, 128, (c, w, h) => {
      c.fillStyle = '#243c39'
      c.fillRect(0, 0, w, h)
      for (let j = 0; j < w; j += 2) {
        c.fillStyle = j % 4 ? '#ffffff0f' : '#00000014'
        c.fillRect(j, 0, 1, h)
      }
      for (const k of [14, 20, 37, 42, 342, 347, 364, 370]) {
        c.fillStyle = '#b9915b'
        c.fillRect(k, 0, 2, h)
      }
      for (let j = 0; j < h; j += 4) {
        c.fillStyle = '#03091025'
        c.fillRect(0, j, w, 1)
      }
    }).map,
  })
  box(0, -2.763, 11.65, 2.3, 0.124, 3.22, walnut)
  box(0, -0.06, 4.879, 2.12, 0.116, 1.761, walnut)
  box(0, -0.005, 4.9, 1.12, 0.02, 1.49, rug)
  box(0, 3.14, 7.64, 2.34, 0.12, 7.08, cream)
  box(0, 1.32, 11, 8, 3.58, 0.186, brick)
  box(0, 1.32, 10.89, 2.09, 3.58, 0.04, plaster)
  for (const y of [-0.33, 2.96]) box(0, y, 10.84, 2.09, 0.1, 0.08, cream)
  const opal = new T.MeshBasicMaterial({ color: 0xffedc6 })
  box(0, -0.297, 11.14, 1.44, 0.25, 0.1, green)
  for (let i = -2; i <= 2; i++) box(i * 0.231, -0.296, 11.203, 0.208, 0.195, 0.05, warm)
  box(0, -0.09, 11.14, 1.87, 0.143, 0.41, cream)
  box(0, -2.72, 12.7, 8, 0.032, 4.1, plaster)
  box(0, -2.693, 11.363, 0.914, 0.022, 0.496, 0x936b41)
  for (const s of [-1, 1]) {
    box(s * 2.19, -1.586, 11, 2.8, 2.27, 0.181, brick)
    box(s * 0.69, -0.71, 11.199, 0.115, 0.41, 0.19, green)
    box(s * 0.69, -0.71, 11.287, 0.139, 0.231, 0.151, warm)
    for (const y of [-0.843, -0.585]) box(s * 0.69, y, 11.287, 0.176, 0.042, 0.184, green)
  }
  for (const s of [-1, 1]) {
    box(s * 0.943, -1.54, 11, 0.312, 2.5, 0.19, plaster)
    box(s * 1.117, 0.06, 7.62, 0.16, 6.16, 7.22, plaster)
    box(s * 0.946, 1.54, 4.145, 0.309, 3.08, 0.133, cream)
    for (const [y, z] of [
      [1.88, 5.1],
      [0.64, 7.33],
      [-0.67, 9.48],
    ]) {
      box(s * 1.02, y, z, 0.04, 0.44, 0.128, brass)
      oval(s * 0.886, y, z, 0.214, 0.287, 0.214, opal)
      box(s * 0.942, y - 0.148, z, 0.174, 0.031, 0.118, brass)
      if (s > 0) {
        const light = new T.PointLight(0xffd397, 3.3, 3.84)
        light.position.set(0, y, z)
        scene.add(light)
      }
    }
    for (const [y, h, w, m] of [
      [0.522, 0.98, 0.03, green],
      [0.99, 0.047, 0.054, brass],
      [1.04, 0.07, 0.075, walnut],
      [0.084, 0.168, 0.06, walnut],
    ]) {
      box(s * 1.017, y, 4.93, w, h, 1.53, m)
      box(s * 1.017, y - 1.35, 7.81, w, h, 5.02, m, 0, 0.57)
      box(s * 1.017, y - 2.7, 10.53, w, h, 0.964, m)
    }
    box(s * 0.862, -0.38, 7.81, 0.078, 0.072, 5.18, walnut, 0, 0.57)
  }
  for (let i = 0; i < 16; i++) {
    const y = -2.7 + i * 0.18,
      z = 9.991 - i * 0.281
    box(0, y - 0.099, z, 2.08, 0.196, 0.287, walnut)
    box(0, y - 0.084, z, 1.108, 0.182, 0.304, rug)
    box(0, y + 0.019, z - 0.115, 1.184, 0.021, 0.019, brass)
    for (const s of [-1, 1]) {
      box(s * 0.862, y + 0.475, z, 0.033, 0.96, 0.033, green)
      for (const h of [0.15, 0.76]) box(s * 0.862, y + h, z, 0.052, 0.061, 0.052, brass)
    }
  }
  const swing = (a, b, t) => 1.56 * T.MathUtils.smoothstep(t, a, b)
  return (time) => {
    lower.rotation.y = swing(0.06, 0.86, time)
    upper.rotation.y = swing(3.74, 4.62, time) - swing(5.68, 6.4, time)
  }
}
