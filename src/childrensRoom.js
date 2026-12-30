import * as T from 'three'

const pi = Math.PI,
  cream = 0xfff4da,
  oak = 0xce935b,
  navy = 0x273f56,
  ochre = 0xea9d37,
  teal = 0x568582,
  red = 0xc35640
const paints = [ochre, red, teal, navy, cream]
function disc(c, x, y, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, 2 * pi)
  c.fill()
}
function star(c, x, y, r, color) {
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (i * pi) / 5,
      d = i % 2 ? r * 0.42 : r
    c.lineTo(x + Math.sin(a) * d, y - Math.cos(a) * d)
  }
  c.closePath()
  c.fill()
}
function weave(c, w, h) {
  c.fillStyle = '#ffffff23'
  for (let i = 0; i < w; i += 3) c.fillRect(i, 0, 1, h)
  c.fillStyle = '#24190f18'
  for (let i = 0; i < h; i += 3) c.fillRect(0, i, w, 1)
}
function quilt(surface, put) {
  const cloth = surface(512, 512, (c, w, h) => {
    c.fillStyle = '#326775'
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 9; i++) {
        const x = i * 64 + 32 * (j % 2),
          y = j * 64
        if ((i + j * 2) % 4 === 1) {
          disc(c, x, y, 13, '#f8d89b')
          disc(c, x - 5, y - 5, 12, '#326775')
        } else star(c, x, y, 6 + ((i * 17 + j) % 6), '#eee4c8')
        disc(c, x + 21, y + 17, 2, '#f9ca72')
      }
    weave(c, w, h)
  })
  cloth.side = T.DoubleSide
  cloth.bumpMap = cloth.map
  cloth.bumpScale = 0.002
  // Fold the duvet over the sides and foot of the mattress, retaining the print along the drop.
  const duvet = new T.PlaneGeometry(1, 1, 56, 56),
    p = duvet.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 1.48,
      v = p.getY(i) + 0.5
    const side = Math.max(0, Math.abs(u) - 0.51),
      foot = Math.max(0, v * 1.52 - 1.34)
    const x = Math.sign(u) * (Math.min(0.51, Math.abs(u)) + 0.093 * Math.sin(Math.min(pi / 2, side * 11)))
    const z = 6.71 - Math.min(1.34, v * 1.52) - 0.114 * Math.sin(Math.min(pi / 2, foot * 11))
    const y =
      0.652 -
      Math.hypot(side, foot) * 1.12 +
      0.013 * Math.sin(22 * u + 5 * v) +
      0.008 * Math.cos(43 * u - 9 * v) +
      0.012 * Math.cos(v * 18 + u)
    p.setXYZ(i, x, y, z)
  }
  duvet.computeVertexNormals()
  put(duvet, -4.21, 0, 0, 1, 1, 1, cloth)
}
function drawing(c, w, h) {
  c.fillStyle = '#fff9e9'
  c.fillRect(0, 0, w, h)
  c.lineWidth = 5
  c.lineJoin = 'round'
  for (let i = 0; i < 20; i++) star(c, (i * 47) % w, (i * i * 33) % h, 7, '#e9b844')
  c.save()
  c.translate(w * 0.54, h * 0.46)
  c.rotate(0.53)
  c.fillStyle = '#da5338'
  c.beginPath()
  c.moveTo(0, -83)
  c.lineTo(52, 58)
  c.lineTo(0, 28)
  c.lineTo(-52, 57)
  c.closePath()
  c.fill()
  c.fillStyle = '#88c6cb'
  c.fillRect(-24, -27, 48, 66)
  disc(c, 0, -6, 14, '#285576')
  disc(c, -3, -10, 5, 'white')
  c.strokeStyle = '#eb9129'
  for (let i = -3; i <= 3; i++) {
    c.beginPath()
    c.moveTo(i * 5, 46)
    c.lineTo(i * 6, 87 - i * i * 3)
    c.stroke()
  }
  c.restore()
  disc(c, w * 0.19, h * 0.22, 24, '#f0a545')
  c.strokeStyle = '#c95242'
  c.beginPath()
  c.ellipse(w * 0.19, h * 0.22, 40, 8, -0.3, 0, pi * 2)
  c.stroke()
}
export function childrensRoom({
  scene,
  box,
  soft,
  oval,
  cyl,
  put,
  flat,
  brass,
  solid,
  action,
  surface,
  fabric,
  contact,
}) {
  const timber = surface(512, 128, (c, w, h) => {
    c.fillStyle = '#cf9965'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 155; i++) {
      c.strokeStyle = i % 3 ? '#572d1514' : '#fff1c530'
      c.beginPath()
      for (let x = 0; x <= w; x += 8)
        c.lineTo(x, i + Math.sin(i * 4 + x * 0.028) * 1.2 + Math.sin(x * 0.02 + i * 0.05) * 4)
      c.stroke()
    }
  })
  // Painted tongue-and-groove panels and a picture rail.
  box(-3.1, 0.625, 7.38, 3.8, 1.25, 0.036, 0x608882)
  for (let i = 0; i < 26; i++) box(-1.24 - i * 0.146, 0.62, 7.357, 0.012, 1.23, 0.018, 0x496f6d)
  box(-3.1, 1.255, 7.341, 3.8, 0.042, 0.104, teal)
  box(-3.1, 2.968, 7.354, 3.8, 0.099, 0.091, cream)
  cyl(-4.86, 2.688, 5.8, 0.032, 2.62, brass, 0, pi / 2)
  const loop = new T.TorusGeometry(0.035, 0.005, 5, 12)
  for (const side of [-1, 1]) {
    const curtain = new T.PlaneGeometry(1, 1, 48, 12),
      points = curtain.attributes.position
    for (let i = 0; i < points.count; i++) {
      const u = points.getX(i) + 0.5,
        v = points.getY(i) + 0.5
      const wave = Math.cos(u * 12 * pi + 0.34 * Math.sin(6 * v))
      const width = 0.515 - 0.16 * Math.exp(-48 * (v - 0.27) ** 2)
      points.setXYZ(
        i,
        -4.866 + 0.052 * wave,
        0.95 + 1.69 * v + 0.008 * wave,
        5.8 + side * (0.95 + (u - 0.5) * width),
      )
    }
    curtain.computeVertexNormals()
    put(curtain, 0, 0, 0, 1, 1, 1, fabric)
    for (let i = 0; i < 7; i++) put(loop, -4.86, 2.668, 5.8 + side * (0.7 + i * 0.083), 1, 1, 1, brass)
    soft(-4.807, 1.41, 5.8 + side * 0.95, 0.023, 0.063, 0.384, teal)
  }
  box(-4.21, 0.044, 6.31, 1.02, 0.088, 1.97, navy)
  solid(-4.21, 6.31, 1.21, 2.13)
  contact(-4.21, 6.31, 2.12, 3)
  box(-4.21, 0.243, 6.31, 1.16, 0.335, 2.07, timber)
  for (const z of [5.8, 6.81]) {
    soft(-3.62, 0.228, z, 0.036, 0.245, 0.972, cream)
    box(-3.59, 0.265, z, 0.035, 0.021, 0.18, brass)
  }
  soft(-4.21, 0.67, 7.248, 1.21, 1.16, 0.14, teal)
  for (let i = 0; i < 6; i++) soft(-4.696 + i * 0.194, 0.94, 7.163, 0.192, 0.618, 0.125, 0x416765)
  soft(-4.21, 0.46, 6.24, 1.14, 0.24, 1.94, cream)
  const pillow = new T.BoxGeometry(1, 1, 1, 18, 16, 2),
    foam = pillow.attributes.position
  for (let i = 0; i < foam.count; i++) {
    const x = foam.getX(i),
      y = foam.getY(i),
      z = foam.getZ(i)
    const puff = Math.max(0, (1 - 4 * x * x) * (1 - 4 * y * y))
    foam.setXYZ(i, x * (0.96 + 0.16 * y * y), y * (0.96 + 0.16 * x * x), z * (0.09 + 0.95 * Math.sqrt(puff)))
  }
  pillow.computeVertexNormals()
  put(pillow, -4.23, 0.829, 6.98, 0.895, 0.525, 0.272, fabric, -0.054, 0.36)
  put(pillow, -4.43, 0.835, 6.736, 0.431, 0.406, 0.184, ochre, 0.14, 0.19, 0.13)
  quilt(surface, put)
  soft(-4.21, 0.656, 6.61, 1.16, 0.084, 0.185, fabric, 0.02)
  // Teddy with sewn ears, paw pads and bow.
  for (const s of [-1, 1]) {
    oval(-3.96 + s * 0.115, 1.001, 6.79, 0.104, 0.108, 0.09, oak)
    oval(-3.96 + s * 0.115, 1.001, 6.758, 0.067, 0.071, 0.032, 0xf5c28d)
    oval(-3.96 + s * 0.047, 0.947, 6.671, 0.023, 0.026, 0.019, 0x251f21)
    oval(-3.96 + s * 0.099, 0.739, 6.634, 0.111, 0.126, 0.146, oak)
    oval(-3.96 + s * 0.099, 0.738, 6.57, 0.078, 0.081, 0.028, cream)
    oval(-3.96 + s * 0.135, 0.826, 6.704, 0.082, 0.156, 0.087, oak, 0, 0, s * 0.48)
    oval(-3.96 + s * 0.035, 0.841, 6.639, 0.068, 0.045, 0.023, red, 0, 0, s * 0.27)
  }
  oval(-3.96, 0.795, 6.77, 0.24, 0.26, 0.207, oak)
  oval(-3.96, 0.931, 6.79, 0.28, 0.232, 0.246, oak)
  oval(-3.96, 0.894, 6.659, 0.121, 0.077, 0.066, cream)
  oval(-3.96, 0.914, 6.626, 0.042, 0.031, 0.019, navy)
  contact(-3.96, 6.711, 0.49, 0.37, 0.675)
  // A set of framed astronomy prints and a child's rocket sketch.
  const art = surface(768, 512, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#12223e')
    sky.addColorStop(1, '#467582')
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 216; i++) star(c, (i * 161) % w, (i * i * 7) % h, i % 9 ? 2 : 6, '#feebb7')
    disc(c, 156, 133, 64, '#ffca6d')
    for (let i = 0; i < 3; i++) {
      c.strokeStyle = '#fff1cd45'
      c.beginPath()
      c.arc(156, 133, 86 + i * 57, 0, 2 * pi)
      c.stroke()
    }
    disc(c, 298, 319, 29, '#83c2bb')
    c.save()
    c.translate(528, 227)
    c.rotate(-0.35)
    c.strokeStyle = '#ffe8bf'
    c.lineWidth = 15
    c.beginPath()
    c.ellipse(0, 0, 172, 32, 0, 0, pi * 2)
    c.stroke()
    c.save()
    disc(c, 0, 0, 107, '#d37752')
    c.clip()
    for (let i = 0; i < 12; i++) {
      c.fillStyle = ['#e6a877', '#da815a', '#be5a46'][i % 3]
      c.fillRect(-120, i * 19 - 109, 240, 7 + i)
    }
    c.restore()
    c.beginPath()
    c.ellipse(0, 0, 172, 32, 0, 0, pi)
    c.stroke()
    c.restore()
    c.fillStyle = '#fbedd6'
    c.font = '600 24px Inter'
    c.textAlign = 'center'
    c.fillText('T H E    S O L A R    S Y S T E M', 384, 465)
  })
  box(-2.442, 1.899, 7.364, 1.49, 1.018, 0.058, timber)
  box(-2.442, 1.899, 7.33, 1.427, 0.953, 0.012, cream)
  put(flat, -2.442, 1.899, 7.318, 1.335, 0.875, 1, art, pi)
  const paper = surface(256, 320, drawing)
  put(flat, -3.61, 1.79, 7.381, 0.412, 0.515, 1, paper, pi, 0, 0.083)
  box(-3.61, 2.036, 7.37, 0.123, 0.046, 0.005, 0xdec19b, 0, 0, -0.09)
  const bulbs = new T.MeshBasicMaterial({ color: 0xffdb80 })
  const cord = new T.CatmullRomCurve3(
    Array.from(
      { length: 15 },
      (_, i) => new T.Vector3(-4.92 + i * 0.225, 2.66 - 0.232 * Math.abs(Math.sin((i * pi) / 7)), 7.283),
    ),
  )
  put(new T.TubeGeometry(cord, 42, 0.006, 5), 0, 0, 0, 1, 1, 1, navy)
  for (let i = 0; i < 15; i++) {
    const v = cord.getPoint(i / 14)
    cyl(v.x, v.y - 0.022, v.z, 0.022, 0.046, brass)
    oval(v.x, v.y - 0.064, v.z, 0.064, 0.076, 0.064, bulbs)
  }
  solid(-2.37, 7, 1.47, 0.68)
  contact(-2.37, 7, 2.13, 1.28)
  soft(-2.37, 0.685, 7, 1.47, 0.061, 0.68, timber)
  box(-2.91, 0.351, 7, 0.341, 0.67, 0.58, cream)
  for (let i = 0; i < 3; i++) {
    soft(-2.91, 0.154 + i * 0.205, 6.7, 0.323, 0.192, 0.038, 0xe5e4d7)
    oval(-2.91, 0.177 + i * 0.205, 6.67, 0.053, 0.053, 0.033, oak)
  }
  for (const z of [6.75, 7.25]) cyl(-1.73, 0.335, z, 0.064, 0.66, oak)
  box(-2.25, 0.599, 6.99, 0.92, 0.104, 0.534, cream)
  const paperTilt = 0.146
  box(-2.4, 0.721, 6.946, 0.325, 0.009, 0.258, cream, paperTilt)
  const sketch = surface(256, 192, (c, w, h) => {
    c.fillStyle = '#fffdf0'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#65a157'
    c.lineWidth = 4
    for (let i = 0; i < 60; i++) {
      c.beginPath()
      c.moveTo(i * 5, 183)
      c.lineTo(i * 5 - 4, 166 + 9 * Math.cos(i))
      c.stroke()
    }
    disc(c, 44, 37, 22, '#ffba35')
    c.strokeStyle = '#3b7da3'
    c.strokeRect(96, 91, 90, 72)
    c.strokeRect(107, 106, 23, 24)
    c.strokeRect(149, 114, 23, 49)
    c.strokeStyle = '#d7553a'
    for (let i = 0; i < 13; i++) {
      c.beginPath()
      c.moveTo(84 + i * 4, 90)
      c.lineTo(142, 37 + i * 4)
      c.lineTo(199 - i * 4, 90)
      c.stroke()
    }
  })
  put(flat, -2.4, 0.727, 6.946, 0.319, 0.249, 1, sketch, 0, -pi / 2, pi + paperTilt)
  cyl(-1.919, 0.79, 7.151, 0.122, 0.15, teal)
  cyl(-1.919, 0.866, 7.151, 0.123, 0.008, navy)
  for (let i = 0; i < 6; i++)
    cyl(-1.968 + i * 0.019, 0.904, 7.151, 0.013, 0.214 + i * 0.006, paints[i % 5], 0, 0, (3 - i) * 0.135)
  for (let i = 0; i < 3; i++) {
    cyl(-2.091 + i * 0.041, 0.727, 6.887, 0.015, 0.168, paints[i], -0.29 + i * 0.06, pi / 2)
    box(-2.88, 0.745 + i * 0.057, 7.122, 0.261, 0.055, 0.22, paints[i], -0.06 * i)
    box(-2.88, 0.745 + i * 0.057, 7.01, 0.235, 0.039, 0.01, cream, -0.06 * i)
  }
  // A chair pulled out just enough to leave a walking line along the bed.
  solid(-2.36, 6.359, 0.48, 0.52)
  contact(-2.36, 6.359, 0.94, 0.87, 0.046)
  soft(-2.36, 0.399, 6.359, 0.456, 0.084, 0.444, teal)
  for (const s of [-1, 1]) {
    for (const k of [-1, 1])
      cyl(-2.36 + s * 0.17, 0.206, 6.359 + k * 0.163, 0.036, 0.381, oak, 0, k * 0.132, -s * 0.118)
    cyl(-2.36 + s * 0.158, 0.567, 6.152, 0.034, 0.399, oak, 0, -0.171)
  }
  soft(-2.36, 0.707, 6.119, 0.452, 0.187, 0.059, timber, 0, -0.155)
  // Separate reading light, independent of the wall switches.
  cyl(-2.965, 0.735, 6.841, 0.209, 0.039, ochre)
  cyl(-2.965, 0.927, 6.841, 0.021, 0.362, brass)
  cyl(-2.864, 1.127, 6.841, 0.026, 0.243, navy, 0, 0, -1.26)
  oval(-2.968, 1.099, 6.841, 0.06, 0.06, 0.06, navy)
  put(new T.CylinderGeometry(0.046, 0.117, 0.144, 24), -2.718, 1.093, 6.841, 1, 1, 1, ochre, 0, 0, 0.53)
  const lens = new T.MeshBasicMaterial({ color: 0xffedbf })
  cyl(-2.679, 1.029, 6.841, 0.204, 0.009, lens, 0, 0, 0.53)
  const lamp = new T.PointLight(0xffd088, 0.44, 1.45)
  lamp.position.set(-2.606, 0.983, 6.847)
  scene.add(lamp)
  action(
    -2.96,
    6.843,
    'Desk lamp',
    () => (lamp.intensity ? 'Switch off' : 'Switch on'),
    () => {
      lamp.intensity = lamp.intensity ? 0 : 0.44
      lens.color.setHex(lamp.intensity ? 0xffedbf : 0x716652)
    },
    1.42,
  )
  const rug = surface(512, 512, (c, w, h) => {
    c.fillStyle = '#e9cf99'
    c.fillRect(0, 0, w, h)
    for (const [r, color] of [
      [247, '#c16b42'],
      [235, '#f1e1bc'],
      [225, '#507979'],
      [219, '#f2dfbb'],
    ])
      disc(c, 256, 256, r, color)
    for (let i = 0; i < 24; i++) {
      const a = (i * pi) / 12
      star(c, 256 + 190 * Math.sin(a), 256 + 190 * Math.cos(a), 12, i % 2 ? '#c16b42' : '#426c72')
    }
    for (let i = 0; i < 38; i++) {
      c.save()
      c.translate(256, 256)
      c.rotate((i * pi) / 19)
      c.fillStyle = '#d99b4d'
      c.fillRect(-4, 93, 8, i % 2 ? 42 : 57)
      c.restore()
    }
    disc(c, 256, 256, 84, '#e1a34e')
    weave(c, w, h)
  })
  cyl(-2.74, 0.017, 5.61, 1.73, 0.026, 0xc07544)
  put(new T.CircleGeometry(0.86, 64), -2.74, 0.032, 5.61, 1, 1, 1, rug, 0, -pi / 2)
  // A height chart and hand-marked milestones on the wall beside the shelves.
  box(-1.23, 1.14, 6.31, 0.037, 1.44, 0.175, timber)
  for (let i = 0; i < 69; i++) box(-1.252, 0.45 + i * 0.02, 6.354, 0.008, 0.004, i % 5 ? 0.031 : 0.076, navy)
  for (const y of [1.04, 1.13, 1.195, 1.264]) box(-1.252, y, 6.266, 0.008, 0.009, 0.072, red)
  for (const z of [4.54, 5.98]) box(-1.42, 0.05, z, 0.317, 0.105, 0.081, oak)
  solid(-1.42, 5.26, 0.4, 1.64)
  contact(-1.42, 5.26, 1, 2.1)
  for (const y of [0.12, 0.49, 0.86]) box(-1.42, y, 5.26, 0.4, 0.043, 1.64, timber)
  for (const z of [4.47, 5.26, 6.05]) box(-1.42, 0.49, z, 0.4, 0.74, 0.05, timber)
  for (const j of [0, 1])
    for (let i = 0; i < (j ? 12 : 6); i++) {
      const h = 0.19 + ((i * 7) % 5) * 0.03,
        z = 4.589 + 0.098 * i + (i >= 6 ? 0.19 : 0),
        y = 0.144 + 0.37 * j
      box(-1.41, y + h / 2, z, 0.245, h, 0.083, paints[(i + j) % 5])
      for (const f of [0.13, 0.85]) box(-1.535, y + h * f, z, 0.009, 0.012, 0.081, brass)
    }
  soft(-1.43, 0.282, 5.652, 0.342, 0.263, 0.637, fabric)
  soft(-1.606, 0.329, 5.652, 0.015, 0.046, 0.163, navy)
  // Wooden train and a toy rocket on the bookcase.
  for (let i = 0; i < 3; i++) {
    const z = 4.69 + i * 0.26
    box(-1.439, 0.959, z, 0.124, 0.068, 0.235, paints[i])
    box(-1.439, 1.036, z + 0.04, 0.127, 0.093, 0.121, paints[i + 1])
    if (!i) cyl(-1.44, 1.035, z - 0.069, 0.055, 0.097, navy)
    for (const s of [-1, 1])
      for (const k of [-1, 1]) cyl(-1.439 + s * 0.071, 0.929, z + k * 0.071, 0.089, 0.024, oak, 0, 0, pi / 2)
  }
  cyl(-1.429, 1.094, 5.757, 0.171, 0.296, cream)
  put(new T.ConeGeometry(0.086, 0.175, 20), -1.429, 1.33, 5.757, 1, 1, 1, red)
  for (const s of [-1, 1]) soft(-1.429, 0.985, 5.757 + s * 0.09, 0.049, 0.208, 0.069, red, 0, -s * 0.35)
  cyl(-1.516, 1.139, 5.757, 0.092, 0.016, navy, 0, 0, pi / 2)
}
