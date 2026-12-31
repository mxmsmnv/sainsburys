import * as T from 'three'
import { bevelBox } from './shapes.js'
import { baluster, soften, timber } from './interior.js'
import { joinery } from './terraces.js'

// The stairs and the apartment use the same floor datum. The camera passes
// through the real doorway, so the kitchen is visible as the hinges turn.
export function landing({ scene, box, cyl, oval, put, finishes, texture, walnut, brass, warm, plaster, brick, stand }) {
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
  hallTiles()
  box(0, -0.06, 4.879, 2.12, 0.116, 1.761, walnut)
  box(0, -0.005, 4.9, 1.12, 0.02, 1.49, rug)
  box(0, 3.14, 7.64, 2.34, 0.12, 7.08, cream)
  box(0, 1.32, 11, 8, 3.58, 0.186, brick)
  box(0, 1.32, 10.89, 2.09, 3.58, 0.04, plaster)
  for (const y of [-0.33, 2.96]) box(0, y, 10.84, 2.09, 0.1, 0.08, cream)
  const opal = new T.MeshBasicMaterial({ color: 0xfff4df })
  const chimney = new T.MeshStandardMaterial({ color: 0xffefd2, transparent: true, opacity: 0.24, roughness: 0.05, emissive: 0xffc987, emissiveIntensity: 0.35, depthWrite: false })
  const post = baluster()
  rug.bumpMap = rug.map
  rug.bumpScale = 1.2
  const oak = timber(finishes, new T.Color(0.62, 0.52, 0.44), 0.42)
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
      // Brass wall light with a clear glass chimney.
      const lamp = stand('sconce', s * 0.955, y - 0.2, z, (-s * Math.PI) / 2)
      lamp.scale.setScalar(1.25)
      lamp.traverse((m) => {
        if (m.material?.name === 'sconce1') m.material = chimney
        m.castShadow = false
      })
      oval(s * 0.893, y + 0.04, z, 0.034, 0.12, 0.034, opal)
      if (s > 0) {
        const light = new T.PointLight(0xffe3c2, 2.7, 4)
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
  wallpaper()
  furnish()
  // Victorian encaustic floor: octagons and small dark squares inside a border.
  function hallTiles() {
    const tiles = texture(1024, 512, (c, w, h) => {
      c.fillStyle = '#d9c9a6'
      c.fillRect(0, 0, w, h)
      const u = 64
      for (let j = 0; j <= h / u; j++)
        for (let i = 0; i <= w / u; i++) {
          const x = i * u,
            y = j * u,
            v = Math.sin(i * 12.9 + j * 78.2) * 5
          c.fillStyle = `hsl(41 ${40 + v}% ${77 + v / 2}%)`
          c.fillRect(x + 1, y + 1, u - 2, u - 2)
          c.save()
          c.translate(x, y)
          c.rotate(Math.PI / 4)
          c.fillStyle = (i + j) % 2 ? '#25302d' : '#8f3f2a'
          c.fillRect(-15, -15, 30, 30)
          c.restore()
        }
      for (const [e, t, color] of [[0, 40, '#25302d'], [40, 16, '#c9a35c'], [56, 10, '#8f3f2a']]) {
        c.fillStyle = color
        c.fillRect(0, e, w, t)
        c.fillRect(0, h - e - t, w, t)
        c.fillRect(e, e, t, h - 2 * e)
        c.fillRect(w - e - t, e, t, h - 2 * e)
      }
      for (let i = 0; i < 2600; i++) {
        c.fillStyle = i % 2 ? '#ffffff18' : '#00000014'
        c.fillRect((i * 7919) % w, (i * 4271) % h, 2, 2)
      }
    })
    const floor = new T.MeshStandardMaterial({ map: tiles.map, roughness: 0.3, envMapIntensity: 0.9 })
    put(new T.PlaneGeometry(), 0, -2.6995, 10.44, 2.07, 0.9, 1, floor, 0, -Math.PI / 2)
  }
  // Block-printed paper above the dado, a picture rail and a moulded cornice.
  function wallpaper() {
    const paper = texture(256, 256, (c, w, h) => {
      c.fillStyle = '#cfccbb'
      c.fillRect(0, 0, w, h)
      for (const [x, y] of [[64, 64], [192, 192]]) {
        c.save()
        c.translate(x, y)
        c.strokeStyle = c.fillStyle = '#b7b9a6'
        c.lineWidth = 3
        for (const s of [-1, 1]) {
          c.beginPath()
          c.moveTo(0, 62)
          c.bezierCurveTo(s * 58, 30, s * 50, -22, 0, -58)
          c.stroke()
          for (let i = 0; i < 4; i++) {
            c.save()
            c.translate(s * (12 + i * 3), 34 - i * 24)
            c.rotate(s * 0.9)
            c.beginPath()
            c.ellipse(0, 0, 5, 14 - i, 0, 0, 7)
            c.fill()
            c.restore()
          }
        }
        c.beginPath()
        c.arc(0, -4, 6, 0, 7)
        c.fill()
        c.restore()
      }
      for (let i = 0; i < 1400; i++) {
        c.fillStyle = i % 2 ? '#ffffff22' : '#00000010'
        c.fillRect((i * 7919) % w, (i * 6271) % h, 1, 2)
      }
    }).map
    paper.wrapS = paper.wrapT = T.RepeatWrapping
    const covered = new T.MeshStandardMaterial({ map: paper, roughness: 0.92 })
    for (const s of [-1, 1]) {
      const sheet = new T.PlaneGeometry(6.65, 5.8),
        uv = sheet.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 22, uv.getY(i) * 19.2)
      put(sheet, s * 1.0355, 0.2, 7.52, 1, 1, 1, covered, (-s * Math.PI) / 2)
      for (const [y, h, d] of [[3.03, 0.1, 0.1], [2.95, 0.06, 0.05], [2.6, 0.035, 0.022]]) box(s * (1.037 - d / 2), y, 7.52, d, h, 6.66, cream)
    }
  }
  function furnish() {
    // Coir mat, umbrellas in a cast-iron stand and the morning's post.
    const coir = texture(256, 160, (c, w, h) => {
      c.fillStyle = '#a57b45'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 9000; i++) {
        c.fillStyle = ['#6d4a2333', '#d9b27644', '#8a602f55'][i % 3]
        c.fillRect((i * 7919) % w, (i * 6271) % h, 1, 3)
      }
      c.strokeStyle = '#2c2a26'
      c.lineWidth = 6
      c.strokeRect(12, 12, w - 24, h - 24)
      c.fillStyle = '#2c2a26'
      c.font = 'bold 62px Georgia'
      c.textAlign = 'center'
      c.fillText('No. 18', w / 2, 101)
    })
    const mat = new T.MeshStandardMaterial({ map: coir.map, bumpMap: coir.map, bumpScale: 2, roughness: 1 })
    box(0, -2.69, 10.5, 0.86, 0.018, 0.5, 0x8d6a3c)
    put(new T.PlaneGeometry(), 0, -2.6805, 10.5, 0.86, 0.5, 1, mat, 0, -Math.PI / 2)
    stand('umbrella', 0.78, -2.7, 10.7, 0.4).scale.setScalar(0.86)
    const furled = new T.ConeGeometry(0.03, 0.6, 14).rotateX(Math.PI),
      crook = new T.TorusGeometry(0.036, 0.007, 8, 18, Math.PI)
    for (const [i, color] of [0x1f2a33, 0x7a2f2b, 0x2f4a3f].entries()) {
      const a = i * 2.1 + 0.4,
        x = 0.78 + 0.085 * Math.cos(a),
        z = 10.7 + 0.085 * Math.sin(a)
      put(furled, x, -2.33, z, 1, 1, 1, color, 0, 0.07 * Math.sin(a), -0.07 * Math.cos(a))
      cyl(x, -1.99, z, 0.01, 0.12, brass)
      put(crook, x + 0.036, -1.93, z, 1, 1, 1, walnut)
    }
    for (const [x, z, r] of [[-0.42, 10.28, 0.4], [-0.36, 10.33, -0.5]]) box(x, -2.691, z, 0.22, 0.004, 0.11, 0xf6f1e4, r)
  }
  const swing = (a, b, t) => 1.56 * T.MathUtils.smoothstep(t, a, b)
  return (time) => {
    lower.rotation.y = swing(0.06, 0.86, time)
    upper.rotation.y = swing(3.74, 4.62, time) - swing(5.68, 6.4, time)
  }
}
