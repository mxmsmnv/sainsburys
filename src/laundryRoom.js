import * as T from 'three'

export function laundryRoom({
  scene,
  box,
  soft,

  cyl,
  put,
  flat,
  marble,
  brass,
  solid,
  action,
  motions,
  surface,
  fabric,
  contact,
  warm,
  plant,
}) {
  const pi = Math.PI,
    milk = 0xf6f3e7,
    oak = 0xa06a43,
    sage = 0x527568,
    navy = 0x244456
  const tiles = (floor) =>
    surface(
      1024,
      512,
      (c, w, h) => {
        c.fillStyle = floor ? '#978f80' : '#b2ada0'
        c.fillRect(0, 0, w, h)
        const dx = w / (floor ? 9 : 14),
          dy = h / (floor ? 8 : 13)
        for (let j = 0; j < h / dy; j++)
          for (let i = -1; i < w / dx; i++) {
            const x = i * dx + (floor ? 0 : ((j % 2) * dx) / 2),
              y = j * dy
            c.fillStyle = (floor ? ['#bcb9af', '#ccc6b9', '#c8c3b5'] : ['#eae8dc', '#dedfd3', '#f3ede0'])[
              (i * i + j * 7 + i * j + 30) % 3
            ]
            c.fillRect(x + 1, y + 1, dx - 2, dy - 2)
            c.fillStyle = '#ffffff70'
            c.fillRect(x + 2, y + 1, dx - 4, 2)
            c.fillStyle = '#41382824'
            c.fillRect(x + 2, y + dy - 3, dx - 4, 2)
          }
      },
      floor ? 0.68 : 0.29,
    )
  put(flat, 3.1, 0.006, 5.79, 3.78, 3.21, 1, tiles(true), 0, -pi / 2)
  put(flat, 3.1, 1.77, 7.386, 3.78, 1.7, 1, tiles(false), pi)
  const runner = surface(512, 192, (c, w, h) => {
    c.fillStyle = '#456466'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = ['#eee1c3', '#dfa86e', '#ddd1ad', '#e5c096'][i]
      c.lineWidth = i === 1 ? 5 : 2
      const a = 6 + 6 * i
      c.strokeRect(a, a, w - a * 2, h - a * 2)
    }
    for (let x = 0; x < w; x += 3) {
      c.fillStyle = '#ffffff24'
      c.fillRect(x, 0, 1, h)
    }
    for (let y = 0; y < h; y += 3) {
      c.fillStyle = '#11111126'
      c.fillRect(0, y, w, 1)
    }
  })
  put(flat, 3.38, 0.013, 5.9, 2.22, 0.83, 1, runner, 0, -pi / 2)
  solid(3.1, 7, 3.78, 0.82)
  box(3.1, 0.057, 7.035, 3.76, 0.103, 0.645, 0x302c26)
  box(3.11, 0.485, 7.3, 0.65, 0.802, 0.18, 0x212527)
  function front(x, y, w, h, z, m, handle) {
    box(x, y, z, w, h, 0.043, m)
    for (const s of [-1, 1]) {
      box(x + s * (w / 2 - 0.031), y, z - 0.029, 0.062, h, 0.022, m)
      box(x, y + s * (h / 2 - 0.032), z - 0.029, w - 0.124, 0.064, 0.022, m)
    }
    const a = x + handle * (w / 2 - 0.087),
      b = y + (y < 1 ? 0.28 : -h / 2 + 0.161)
    for (const d of [-0.065, 0.065]) box(a, b + d, z - 0.056, 0.014, 0.014, 0.04, brass)
    cyl(a, b, z - 0.08, 0.019, 0.159, brass)
  }
  for (const [x, w] of [
    [1.995, 1.57],
    [4.21, 1.54],
  ]) {
    box(x, 0.393, 7.03, w, 0.606, 0.68, sage)
    for (const s of [-1, 1]) front(x + (s * w) / 4, 0.49, w / 2 - 0.009, 0.783, 6.66, sage, -s)
  }
  // Stone worktop wraps the recessed utility basin.
  for (const [x, z, w, d] of [
    [2.5, 6.98, 2.56, 0.82],
    [4.75, 6.98, 0.46, 0.82],
    [4.15, 6.65, 0.74, 0.16],
    [4.15, 7.285, 0.74, 0.21],
  ])
    box(x, 0.91, z, w, 0.06, d, marble)
  box(4.15, 0.717, 6.955, 0.74, 0.054, 0.45, milk)
  box(4.15, 0.744, 6.955, 0.709, 0.005, 0.421, 0xb6c7c6)
  cyl(4.15, 0.749, 7.03, 0.091, 0.005, 0x878b89)
  for (let i = -2; i <= 2; i++) box(4.15 + i * 0.012, 0.752, 7.03, 0.005, 0.002, 0.045, navy)
  for (const s of [-1, 1]) {
    box(4.15 + s * 0.367, 0.838, 6.955, 0.03, 0.22, 0.461, milk)
    box(4.15, 0.838, 6.955 + s * 0.221, 0.74, 0.22, 0.024, milk)
  }
  const arch = new T.CatmullRomCurve3(
    [
      [0.945, 7.256],
      [1.29, 7.256],
      [1.375, 7.19],
      [1.375, 7.04],
      [1.26, 6.988],
    ].map(([y, z]) => new T.Vector3(4.15, y, z)),
  )
  put(new T.TubeGeometry(arch, 28, 0.017, 10), 0, 0, 0, 1, 1, 1, brass)
  cyl(4.15, 1.012, 7.256, 0.059, 0.145, brass)
  cyl(4.15, 1.257, 6.988, 0.043, 0.05, brass)
  box(4.087, 1.061, 7.256, 0.109, 0.015, 0.022, brass)
  const stream = new T.Mesh(
    new T.CylinderGeometry(0.012, 0.009, 0.49, 10),
    new T.MeshBasicMaterial({ color: 0xb8edff, transparent: true, opacity: 0.68 }),
  )
  stream.position.set(4.15, 0.989, 6.988)
  stream.visible = false
  scene.add(stream)
  let remaining = 0
  action(
    4.15,
    6.55,
    'Tap',
    () => (stream.visible ? 'Turn off' : 'Turn on'),
    () => {
      stream.visible = !stream.visible
      remaining = 8
    },
    1.06,
  )
  motions.push((dt) => {
    if (stream.visible && (remaining -= dt) <= 0) stream.visible = false
  })
  for (const [x, w, m] of [
    [4.2, 1.56, sage],
    [1.66, 0.88, sage],
  ]) {
    box(x, 2.136, 7.185, w, 1.016, 0.403, m)
    for (const s of [-1, 1]) front(x + (s * w) / 4, 2.135, w / 2 - 0.008, 1.002, 6.96, m, -s)
    box(x, 1.617, 7.012, w - 0.09, 0.02, 0.037, warm)
  }
  box(3.1, 2.666, 7.148, 3.77, 0.06, 0.47, oak)
  for (const y of [1.64, 2.142]) {
    box(2.76, y, 7.17, 1.32, 0.041, 0.43, oak)
    box(2.76, y - 0.024, 7.017, 1.23, 0.011, 0.026, warm)
  }
  const weave = surface(512, 256, (c, w, h) => {
    c.fillStyle = '#784727'
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 24; j++)
      for (let i = -1; i < 22; i++) {
        const x = (i + (j % 2) * 0.5) * 24,
          y = (j * h) / 24
        c.fillStyle = ['#cf9760', '#bc8049', '#dfa873'][(i + 2 * j + 3) % 3]
        c.beginPath()
        c.roundRect(x, y, 23, 9, 3)
        c.fill()
        c.fillStyle = '#ffffff47'
        c.fillRect(x + 2, y + 1, 19, 2)
      }
  })
  function basket(x, y, z, w, h, d) {
    soft(x, y + h / 2, z, w, h, d, weave)
    soft(x, y + h - 0.02, z, w + 0.014, 0.04, d + 0.01, oak)
    soft(x, y + h, z, w - 0.042, 0.014, d - 0.041, 0x553321)
    soft(x, y + h - 0.084, z - d / 2 - 0.005, 0.135, 0.039, 0.012, 0x503525)
  }
  basket(2.46, 2.163, 7.16, 0.55, 0.31, 0.345)
  plant(3.084, 2.164, 7.125, 0.405)
  const linens = [0x87a79b, 0xf5e4c6, 0xce7954, navy]
  function stack(x, y, z, n) {
    for (let i = 0; i < n; i++) {
      const a = x + 0.014 * Math.sin(i * 5),
        b = y + 0.036 + i * 0.069
      soft(a, b, z, 0.43, 0.077, 0.321, linens[i % 4], 0.021 * Math.sin(i))
      for (const dx of [0.118, 0.134]) box(a + dx, b, z - 0.161, 0.006, 0.052, 0.01, milk)
    }
  }
  stack(3.1, 1.661, 7.152, 4)
  stack(2.114, 0.94, 6.889, 3)
  function bottle(x, y, z, m, title, s) {
    soft(x, y + 0.132 * s, z, 0.151 * s, 0.264 * s, 0.111 * s, m)
    cyl(x, y + 0.271 * s, z, 0.075 * s, 0.065 * s, m)
    cyl(x, y + 0.315 * s, z, 0.084 * s, 0.047 * s, milk)
    const label = surface(256, 192, (c) => {
      c.fillStyle = '#f8efdd'
      c.fillRect(0, 0, 256, 192)
      c.fillStyle = '#244c4e'
      c.textAlign = 'center'
      c.font = '750 51px Inter'
      c.fillText(title, 128, 100, 235)
      c.font = '600 23px Inter'
      c.fillText('LAUNDRY', 128, 148)
      c.fillStyle = '#d6864f'
      c.fillRect(90, 28, 76, 7)
    })
    put(flat, x, y + 0.128 * s, z - 0.057 * s, 0.124 * s, 0.095 * s, 1, label, pi)
  }
  bottle(2.68, 1.661, 7.135, 0x276d73, 'Fresh', 1.1)
  bottle(2.477, 1.661, 7.137, 0xe4a45b, 'Soft', 0.91)
  bottle(2.28, 1.661, 7.118, milk, 'Pure', 0.82)
  bottle(3.597, 0.94, 7.1, 0x427b6b, 'Wool', 1.14)
  bottle(3.399, 0.94, 7.06, 0xd6864f, 'Silk', 0.84)
  plant(4.736, 0.941, 7.106, 0.405)
  basket(1.805, 0.01, 6.06, 0.695, 0.632, 0.568)
  solid(1.805, 6.06, 0.695, 0.568)
  contact(1.805, 6.06, 1.04, 0.97)
  // Ripples across the pile continue down the front of the hamper.
  for (let j = 0; j < 3; j++) {
    const cloth = new T.PlaneGeometry(1, 1, 26, 32),
      p = cloth.attributes.position
    const mat = fabric.clone()
    mat.color.setHex(linens[[3, 0, 1][j]])
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i),
        v = p.getY(i) + 0.5
      const t = j === 2 ? Math.min(1, v * 1.65) : v
      const fold = 0.018 * Math.sin(22 * u + 4 * v) + 0.012 * Math.cos(40 * u - 7 * v)
      const fall = Math.max(0, v - 0.6)
      p.setXYZ(
        i,
        1.805 + (j - 1) * 0.16 + u * 0.32 + 0.033 * Math.sin(8 * v),
        0.654 + 0.031 * j + 0.08 * Math.sin(t * pi) + fold - (j === 2 ? 0.78 * fall : 0),
        6.295 - (j === 2 ? 0.54 : 0.47) * t + (j === 2 ? fold : 0),
      )
    }
    cloth.computeVertexNormals()
    scene.add(new T.Mesh(cloth, mat))
  }
  // Wall-mounted airer with fabric folded over the rail.
  solid(1.395, 5.025, 0.39, 1.46)
  for (const z of [4.412, 5.622]) {
    box(1.23, 1.92, z, 0.044, 0.231, 0.06, brass)
    box(1.393, 1.96, z, 0.376, 0.032, 0.032, brass)
  }
  cyl(1.558, 1.96, 5.017, 0.036, 1.34, brass, 0, pi / 2)
  for (let j = 0; j < 3; j++) {
    const cloth = new T.PlaneGeometry(1, 1, 28, 20),
      p = cloth.attributes.position
    const mat = fabric.clone()
    mat.color.setHex(linens[j])
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i),
        v = p.getY(i)
      p.setXYZ(
        i,
        1.558 + Math.sin(v * pi) * (0.038 + 0.019 * Math.cos(u * 22)),
        1.991 - Math.abs(v) * (v > 0 ? 1.47 + j * 0.22 : 1.21) + 0.009 * Math.sin(13 * u),
        4.624 + j * 0.398 + u * 0.365,
      )
    }
    cloth.computeVertexNormals()
    scene.add(new T.Mesh(cloth, mat))
  }
}
