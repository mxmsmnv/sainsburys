import * as T from 'three'

// The quiet room on the ground floor: a wall of books, a sofa and a low cabinet under the window.
export function library({ box, soft, cyl, oval, put, flat, solid, contact, surface, stand, walnut, brass, marble, curtainCloth, warm }) {
  const pi = Math.PI,
    chalk = 0xf8f0df
  const covers = [0x9b4c36, 0x315245, 0xe7dcc6, 0x475c63, 0xb98a3f, 0x2f3438, 0x7c5a4a, 0x8a9a8c, 0x5e2f33]
  let seed = 23
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const rug = surface(512, 512, (c, w, h) => {
    c.fillStyle = '#6d3b33'
    c.fillRect(0, 0, w, h)
    for (const [e, color, line] of [[14, '#d9b98a', 5], [30, '#2d3f45', 14], [48, '#d9b98a', 3]]) {
      c.strokeStyle = color
      c.lineWidth = line
      c.strokeRect(e, e, w - 2 * e, h - 2 * e)
    }
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 6; i++) {
        c.save()
        c.translate(92 + i * 65.6, 92 + j * 65.6)
        c.rotate(pi / 4)
        c.fillStyle = (i + j) % 2 ? '#d9b98a' : '#2d3f45'
        c.fillRect(-13, -13, 26, 26)
        c.fillStyle = '#6d3b33'
        c.fillRect(-6, -6, 12, 12)
        c.restore()
      }
    for (let i = 0; i < w; i += 2) {
      c.fillStyle = i % 4 ? '#00000018' : '#ffffff14'
      c.fillRect(i, 0, 1, h)
      c.fillRect(0, i, w, 1)
    }
  }, 0.96)
  put(flat, -3.05, 0.011, 5.6, 2.3, 2.3, 1, rug, 0, -pi / 2)
  // Bookcase from wall to wall, with cupboards below and a lit alcove in the middle.
  const back = 7.39,
    bays = 5,
    w = 3.74 / bays
  solid(-3.1, back - 0.18, 3.78, 0.36)
  box(-3.1, 1.24, back - 0.012, 3.74, 2.4, 0.02, walnut)
  box(-3.1, 2.46, back - 0.18, 3.78, 0.05, 0.38, walnut)
  box(-3.1, 2.77, back - 0.16, 3.74, 0.58, 0.3, chalk)
  box(-3.1, 0.04, back - 0.17, 3.74, 0.08, 0.3, 0x2a2320)
  for (let i = 0; i <= bays; i++) box(-4.97 + i * w, 1.24, back - 0.18, 0.026, 2.4, 0.35, walnut)
  for (let i = 0; i < bays; i++) {
    const x = -4.97 + (i + 0.5) * w,
      middle = i === 2
    box(x, 0.39, back - 0.352, w - 0.032, 0.6, 0.022, walnut)
    cyl(x + (i % 2 ? -1 : 1) * (w / 2 - 0.08), 0.52, back - 0.375, 0.024, 0.026, brass, 0, pi / 2)
    box(x, 0.71, back - 0.18, w - 0.026, 0.028, 0.37, walnut)
    for (const y of middle ? [1.62, 2.04] : [1.12, 1.52, 1.94]) box(x, y, back - 0.18, w - 0.026, 0.024, 0.34, walnut)
    box(x, 2.425, back - 0.31, w - 0.05, 0.009, 0.014, warm)
    if (middle) {
      box(x, 1.6, back - 0.31, w - 0.05, 0.009, 0.014, warm)
      stand('globe', x - 0.14, 0.724, back - 0.19, -2.4)
      stand('vase', x + 0.2, 0.724, back - 0.17)
      stand('bowl', x, 1.632, back - 0.18)
    }
    for (const y of middle ? [2.052] : [0.724, 1.132, 1.532, 1.952]) {
      let u = x - w / 2 + 0.02
      const end = x + w / 2 - 0.02 - (rnd() < 0.4 ? 0.2 * rnd() : 0)
      while (u < end - 0.05) {
        const thick = 0.018 + rnd() * 0.026,
          h = 0.2 + rnd() * 0.1,
          run = rnd() < 0.3 ? 4 : 1
        const color = covers[Math.floor(rnd() * covers.length)]
        for (let k = 0; k < run && u + thick < end; k++) {
          box(u + thick / 2, y + h / 2, back - 0.17, thick - 0.0015, h, 0.2, color)
          if (h > 0.23) box(u + thick / 2, y + h * 0.78, back - 0.2706, thick * 0.7, 0.016, 0.001, brass)
          u += thick
        }
      }
    }
  }
  // Sofa facing the window, with a low table.
  stand('sofa', -1.76, 0, 5.72, -pi / 2).scale.set(0.9, 1, 1)
  solid(-1.76, 5.72, 1, 2.36)
  contact(-1.76, 5.72, 1.7, 3.1)
  for (const [z, color] of [[4.98, 0x406052], [6.46, 0xbd7648]]) soft(-1.66, 0.62, z, 0.16, 0.4, 0.44, color, 0.12, 0, 0.22)
  stand('coffee', -3.12, 0, 5.72)
  solid(-3.12, 5.72, 0.96, 0.96)
  contact(-3.12, 5.72, 1.5, 1.5)
  stand('teapot', -3.2, 0.386, 5.58, 0.6)
  for (const [x, z] of [[-2.9, 5.62], [-3.05, 5.98]]) {
    stand('saucer', x, 0.386, z)
    stand('cup', x, 0.394, z, x * 9)
  }
  // Cabinet under the window.
  box(-4.76, 0.36, 5.8, 0.42, 0.56, 1.7, walnut)
  box(-4.76, 0.65, 5.8, 0.44, 0.03, 1.74, marble)
  for (const s of [-1, 1]) {
    box(-4.541, 0.36, 5.8 + s * 0.42, 0.018, 0.53, 0.83, walnut)
    cyl(-4.525, 0.42, 5.8 + s * 0.07, 0.022, 0.022, brass, 0, 0, pi / 2)
    for (const e of [-1, 1]) cyl(-4.76 + e * 0.16, 0.04, 5.8 + s * 0.78, 0.03, 0.08, brass)
  }
  solid(-4.76, 5.8, 0.44, 1.74)
  stand('philo', -4.76, 0.665, 6.4, 1).scale.setScalar(0.62)
  stand('aloe', -4.76, 0.665, 5.18)
  // Roman blind-style curtains either side of the window.
  cyl(-4.86, 2.688, 5.8, 0.032, 2.62, brass, 0, pi / 2)
  for (const side of [-1, 1]) {
    const curtain = new T.PlaneGeometry(1, 1, 48, 10),
      p = curtain.attributes.position
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5,
        v = p.getY(i) + 0.5
      const wave = Math.cos(u * 12 * pi + 0.3 * Math.sin(6 * v))
      p.setXYZ(i, -4.87 + 0.04 * wave, 0.72 + 1.92 * v, 5.8 + side * (1.02 + (u - 0.5) * 0.36))
    }
    curtain.computeVertexNormals()
    put(curtain, 0, 0, 0, 1, 1, 1, curtainCloth)
  }
  // Reading lamp by the sofa.
  cyl(-1.5, 0.02, 4.38, 0.26, 0.036, brass)
  cyl(-1.5, 0.74, 4.38, 0.02, 1.44, brass)
  put(new T.CylinderGeometry(0.11, 0.17, 0.2, 28, 1, true), -1.5, 1.5, 4.38, 1, 1, 1, warm)
  oval(-1.5, 1.61, 4.38, 0.03, 0.03, 0.03, brass)
  solid(-1.5, 4.38, 0.24, 0.24)
}
