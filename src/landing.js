import * as T from 'three'
import { bevelBox } from './shapes.js'
import { baluster, soften, timber } from './interior.js'
import { joinery } from './terraces.js'

// The stairs and the apartment use the same floor datum. The camera passes
// through the real doorway, so the kitchen is visible as the hinges turn.
export function landing({ scene, box, cyl, oval, put, finishes, texture, walnut, brass, warm, plaster, brick }) {
  const cream = 0xeee1c6,
    green = 0x244440
  const cube = bevelBox(),
    sphere = new T.SphereGeometry(0.5, 32, 20)
  const paint = new Map()
  function leaf(y, z, body, edge) {
    const pivot = new T.Group()
    pivot.position.set(-0.595, y, z)
    scene.add(pivot)
    const mesh = (shape) => (x, h, d, w, b, l, color) => {
      if (!paint.has(color)) paint.set(color, soften(new T.MeshStandardMaterial({ color, roughness: 0.36, envMapIntensity: 1.6 })))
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
    roughness: 0.96,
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
  const post = baluster()
  const oak = timber(finishes, new T.Color(0.95, 0.68, 0.45), 0.5)
  const cup = new T.CylinderGeometry(0.052, 0.022, 0.05, 24)
  const collar = new T.TorusGeometry(0.044, 0.008, 8, 28)
  const roll = new T.CylinderGeometry(0.0105, 0.0105, 1, 12)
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
      // Turned brass wall light: back plate, curved arm, cup and an opal globe.
      cyl(s * 1.026, y - 0.1, z, 0.15, 0.022, brass, 0, 0, Math.PI / 2)
      oval(s * 1.012, y - 0.1, z, 0.05, 0.07, 0.07, brass)
      put(roll, s * 0.955, y - 0.142, z, 1, 0.13, 1, brass, 0, 0, s * 1.2)
      put(cup, s * 0.9, y - 0.128, z, 1, 1, 1, brass)
      put(collar, s * 0.9, y - 0.1, z, 1, 1, 1, brass, 0, Math.PI / 2)
      oval(s * 0.9, y, z, 0.205, 0.205, 0.205, opal)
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
    // A moulded handrail with a rounded top, ending in newel posts.
    box(s * 0.862, -0.4, 7.81, 0.05, 0.036, 5.18, walnut, 0, 0.57)
    put(roll, s * 0.862, -0.365, 7.81, 3, 5.18, 2.5, walnut, 0, 0.57 + Math.PI / 2)
    for (const [y, z] of [[-2.16, 10.42], [0.52, 5.3]]) {
      box(s * 0.862, y, z, 0.088, 1.12, 0.088, walnut)
      box(s * 0.862, y + 0.575, z, 0.118, 0.034, 0.118, walnut)
      oval(s * 0.862, y + 0.638, z, 0.096, 0.1, 0.096, brass)
      box(s * 0.862, y - 0.44, z, 0.108, 0.2, 0.108, walnut)
    }
  }
  for (let i = 0; i < 16; i++) {
    const y = -2.7 + i * 0.18,
      z = 9.991 - i * 0.281
    box(0, y - 0.112, z, 2.08, 0.176, 0.276, 0xeee1c6)
    box(0, y - 0.017, z + 0.012, 2.08, 0.032, 0.318, oak)
    box(0, y - 0.09, z + 0.022, 1.02, 0.18, 0.304, rug)
    box(0, y + 0.003, z + 0.012, 1.02, 0.014, 0.33, rug)
    put(roll, 0, y + 0.017, z - 0.122, 1, 1.12, 1, brass, 0, 0, Math.PI / 2)
    for (const s of [-1, 1]) oval(s * 0.565, y + 0.017, z - 0.122, 0.032, 0.032, 0.032, brass)
    for (const s of [-1, 1]) {
      put(post, s * 0.862, y + 0.452, z, 1, 0.905, 1, 0xf3ead6)
    }
  }
  const swing = (a, b, t) => 1.56 * T.MathUtils.smoothstep(t, a, b)
  return (time) => {
    lower.rotation.y = swing(0.06, 0.86, time)
    upper.rotation.y = swing(3.74, 4.62, time) - swing(5.68, 6.4, time)
  }
}
