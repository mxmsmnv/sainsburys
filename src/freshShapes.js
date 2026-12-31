import * as T from 'three'

// Goods sold over the counters of the food hall. Like the rest of the loose range, each shape
// fills a unit cube and the size in millimetres scales it.
const pi = Math.PI
const line = (name, price, colour, w, h, d, model, row = 1) => [name, price, colour, null, 'loose', w, h, d, { model, row }]
export const fresh = [
  line('Salmon side', 1250, '#ee7f4a', 420, 38, 145, 'salmon'),
  line('Cod loin', 575, '#eee7da', 230, 40, 95, 'cod', 2),
  line('Whole sea bass', 650, '#8d9aa0', 360, 52, 120, 'bass', 2),
  line('Raw king prawn', 75, '#b9a79b', 96, 34, 74, 'prawn', 3),
  line('Scottish mussel', 12, '#1d2230', 66, 28, 36, 'mussel', 3),
  line('Rump steak', 625, '#a8262a', 215, 30, 135, 'steak', 2),
  line('Lamb cutlet', 295, '#b23a3a', 175, 27, 82, 'cutlet', 2),
  line('Cumberland sausage', 85, '#c98074', 138, 34, 34, 'sausage', 3),
  line('Topside joint', 1450, '#8f2024', 260, 130, 135, 'joint'),
  line('Whole free range chicken', 795, '#ecc9a0', 270, 140, 205, 'chicken'),
  line('Vintage Cheddar wedge', 385, '#efb84e', 150, 74, 105, 'cheddar', 2),
  line('Blue Stilton wedge', 420, '#e9e0c0', 150, 80, 105, 'stilton', 2),
  line('Brie de Meaux', 450, '#f2ead6', 155, 36, 110, 'brie', 2),
  line('Milano salami', 890, '#8a3430', 330, 66, 66, 'salami', 2),
  line('Wiltshire ham', 1600, '#c66a58', 300, 150, 175, 'ham'),
  line('Hand raised pork pie', 325, '#bd7a33', 104, 62, 104, 'porkpie', 2),
  line('Scotch egg', 160, '#a8642a', 74, 68, 74, 'scotchegg', 2),
  line('Rotisserie chicken', 850, '#a85a1f', 270, 140, 205, 'roast'),
  line('Margherita, stone baked', 700, '#d8a24a', 300, 24, 300, 'margherita'),
  line('Pepperoni, stone baked', 795, '#c2482c', 300, 24, 300, 'pepperoni'),
  line('Sausage roll', 125, '#c78636', 150, 42, 52, 'sausageroll', 2),
  line('Iced ring doughnut', 95, '#e58ba6', 88, 32, 88, 'doughnut'),
  line('Chocolate éclair', 165, '#4a2616', 150, 44, 48, 'eclair'),
  line('Vanilla cupcake', 190, '#f3e4c4', 72, 82, 72, 'cupcake'),
  line('Raspberry tart', 275, '#c02340', 92, 42, 92, 'tart'),
  line('Reserve Claret 750ml', 1100, '#3a0f1a', 76, 300, 76, 'claret'),
  line('Sauvignon Blanc 750ml', 925, '#9fb05a', 74, 305, 74, 'sauvignon'),
  line('Brut Champagne 750ml', 2400, '#2c3a22', 90, 310, 90, 'champagne'),
  line('London dry gin 700ml', 1850, '#7fb8c4', 84, 262, 84, 'gin'),
  line('Highland whisky 700ml', 2950, '#b86a1c', 84, 270, 84, 'whisky'),
]

export function freshShapes({ body, mix, noise, add, R, hash }) {
  const wet = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.24 })
  const dry = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 })
  const glass = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.05 })
  const step = T.MathUtils.smoothstep
  // A flat cut. `edge(a)` is the outline, `k` runs from the middle to the rim.
  const slab = (edge, high, tint, { rings = 26, sides = 46, dome = 0, lip = 0.1, bump = () => 0 } = {}) =>
    body(
      R(rings),
      R(sides),
      (t, a) => {
        const [x, z] = edge(a)
        let k, y
        if (t < 0.6) {
          k = (t / 0.6) * (1 - lip)
          y = high / 2 + dome * (1 - k * k)
        } else if (t < 0.88) {
          const u = ((t - 0.6) / 0.28) * pi
          k = 1 - lip + lip * Math.sin(u)
          y = (high / 2) * Math.cos(u) + dome * (1 - k * k) * Math.max(0, Math.cos(u))
        } else {
          k = ((1 - t) / 0.12) * (1 - lip)
          y = -high / 2
        }
        return [x * k, y + (t < 0.75 ? bump(x * k, z * k) : 0), z * k]
      },
      (t, a, p) => {
        const k = t < 0.6 ? (t / 0.6) * (1 - lip) : 1
        return tint(p[0], p[2], k, t < 0.6 ? 'top' : t < 0.88 ? 'rim' : 'base', p[1])
      },
    )
  const oval = (w, power = 1) => (a) => {
    const c = Math.cos(a),
      s = Math.sin(a)
    return [Math.sign(c) * Math.abs(c) ** power, -Math.sign(s) * Math.abs(s) ** power * w]
  }
  // Polar outline of a triangle with rounded corners.
  const wedge = (a) => {
    const half = 0.36
    const c = Math.cos(a),
      s = Math.sin(a)
    const sides = [c * 1.35, -c * half + Math.abs(s) * 0.93]
    const r = 1 / (sides.reduce((n, v) => n + Math.max(0, v) ** 12, 0) ** (1 / 12) || 1)
    return [c * r, -s * r * 0.86]
  }
  const rod = (r, tint, rings, sides, bend = () => 0) =>
    body(
      R(rings),
      R(sides),
      (t, a) => {
        const s = r(t, a)
        return [1 - 2 * t, s * Math.cos(a) + bend(t), -s * Math.sin(a)]
      },
      tint,
    )
  const ring = (r, y, tint, rings, sides) =>
    body(R(rings), R(sides), (t, a) => [r(t, a) * Math.cos(a), y(t, a), -r(t, a) * Math.sin(a)], tint)
  const ball = (x, y, z, r, c, flat = 1) =>
    body(
      6,
      8,
      (t, a) => [x + r * Math.sin(t * pi) * Math.cos(a), y + r * flat * Math.cos(t * pi), z - r * Math.sin(t * pi) * Math.sin(a)],
      () => mix(c, c, 0),
    )

  // Fish
  const side = (a) => {
    const [x, z] = oval(0.33, 0.8)(a)
    return [x, z * (0.72 - 0.34 * x)]
  }
  add(
    'salmon',
    [
      slab(
        side,
        0.1,
        (x, z, k, zone) => {
          if (zone === 'base') return mix(0x8f9698, 0x5d666a, noise(x * 9, z * 9, 1))
          const wave = Math.abs((((x * 8 + Math.abs(z - 0.02) * 9) % 1) + 1) % 1 - 0.5)
          return mix(0xe8622c, 0xf7c3a0, step(wave, 0.32, 0.5) * 0.9 + 0.5 * step(k, 0.9, 1)).multiplyScalar(0.94 + 0.12 * noise(x * 14, z * 14, 3))
        },
        { rings: 40, sides: 70, dome: 0.06 },
      ),
    ],
    wet,
  )
  add(
    'cod',
    [
      slab(
        oval(0.42, 0.7),
        0.22,
        (x, z, k, zone) => {
          const flake = Math.abs((((x * 5 + Math.abs(z) * 3) % 1) + 1) % 1 - 0.5)
          return zone === 'base' ? mix(0x9b9a8c, 0x6c6e66, noise(x * 8, z * 8, 2)) : mix(0xf7f3ea, 0xd3cbbb, step(flake, 0.38, 0.5) * 0.8)
        },
        { dome: 0.09, rings: 30, sides: 50 },
      ),
    ],
    wet,
  )
  add(
    'bass',
    [
      rod(
        (t) => 0.31 * Math.sin(Math.min(1, t * 1.06 + 0.03) * pi) ** 0.62 * (1 - 0.42 * t) + 0.02,
        (t, a) => {
          const back = 0.5 + 0.5 * Math.sin(a)
          const gill = Math.exp(-(((t - 0.24 - 0.03 * Math.cos(2 * a)) / 0.012) ** 2))
          return mix(0xe3e5e0, 0x4c5a62, step(back, 0.35, 0.95)).multiplyScalar(
            (0.86 + 0.2 * hash(Math.round(t * 60), Math.round(a * 9), 1)) * (1 - 0.55 * gill),
          )
        },
        34,
        26,
      ).scale(0.82, 0.42, 1).translate(0.14, 0, 0),
      // Tail, back and belly fins
      body(3, 10, (t, a) => [-0.66 - 0.36 * t, 0.018 * Math.cos(a) * (1 - t), (0.05 + 0.24 * t) * Math.sin(a)], (t) => mix(0x66747a, 0x39444a, t)),
      body(3, 10, (t, a) => [0.1 + 0.34 * Math.cos(a), 0.016 * (1 - t) * Math.sin(a), -0.2 - 0.17 * t * (0.6 + 0.4 * Math.sin(a + 1))], () => mix(0x4c5a60, 0, 0)),
      ball(0.78, 0.075, -0.045, 0.042, 0xe9e2c4, 0.5),
      ball(0.785, 0.09, -0.045, 0.024, 0x0b0c0e, 0.6),
    ],
    wet,
  )
  add(
    'prawn',
    [
      body(
        R(26),
        R(12),
        (t, a) => {
          const turn = -0.5 + t * 4.1
          const r = 0.2 * Math.sin(Math.min(1, 0.12 + t * 0.86) * pi) ** 0.5 * (1 - 0.55 * t) * (1 + 0.09 * Math.sin(t * 44))
          return [Math.cos(turn) * (0.62 + r * Math.cos(a)), r * Math.sin(a) * 0.95, -Math.sin(turn) * (0.62 + r * Math.cos(a))]
        },
        (t, a) => mix(0xc4b2a8, 0x7a6a72, 0.5 + 0.5 * Math.sin(t * 44)).lerp(new T.Color(0xe07a5c), 0.35 * step(t, 0.8, 1)),
      ),
      ...[-1, 1].map((s) => body(6, 5, (t, a) => [0.55 + 0.42 * t, 0.012 * Math.cos(a), 0.3 + 0.2 * t + s * 0.09 * t + 0.012 * Math.sin(a)], () => mix(0xb06a5a, 0, 0))),
    ],
    wet,
  )
  add(
    'mussel',
    [
      ring(
        (t, a) => Math.sin(t * pi) * (1 - 0.34 * Math.cos(a) ** 3 * (Math.cos(a) > 0 ? 1 : 0)) * (Math.abs(Math.cos(a)) * 0.45 + 0.62),
        (t) => Math.cos(t * pi) * 0.4,
        (t, a) => mix(0x10131d, 0x35405c, noise(t * 16, a * 0.6, 2) * 0.8).lerp(new T.Color(0x8d7350), 0.35 * step(Math.cos(a), 0.7, 1)),
        12,
        18,
      ),
    ],
    wet,
  )

  // Butchery
  const flesh = (x, z, scale = 1) => mix(0x9c1a20, 0xc4454a, noise(x * 5 * scale, z * 8 * scale, 4))
  const marble = (x, z) => step(noise(x * 9 + 2, z * 15, 7), 0.66, 0.8)
  add(
    'steak',
    [
      slab(
        (a) => {
          const [x, z] = oval(0.62, 0.86)(a)
          return [x * (1 + 0.05 * Math.sin(a * 3)), z * (0.92 - 0.14 * x)]
        },
        0.2,
        (x, z, k, zone) => {
          const rim = step(k, 0.86, 0.93) * step(-z, 0.0, 0.2)
          return flesh(x, z).lerp(new T.Color(0xf3e3d2), Math.max(rim, zone === 'top' ? marble(x, z) * 0.7 : 0))
        },
        { rings: 36, sides: 60, dome: 0.03 },
      ),
    ],
    wet,
  )
  add(
    'cutlet',
    [
      slab(oval(0.8, 0.9), 0.32, (x, z, k) => flesh(x, z).lerp(new T.Color(0xf3e1cd), step(k, 0.78, 0.9) * step(x, -0.3, 0.5)), { rings: 22, sides: 34, dome: 0.04 })
        .scale(0.5, 0.8, 0.58)
        .translate(0.45, 0, 0),
      rod((t) => 0.07 + 0.02 * Math.cos(t * 6), (t) => mix(0xefe2cb, 0xc99a86, step(t, 0.6, 0) * 0.7), 10, 10).scale(0.55, 1, 1.2).translate(-0.4, 0, 0.12),
    ],
    wet,
  )
  add(
    'sausage',
    [
      rod(
        (t) => 0.24 * Math.min(1, Math.sin(Math.min(1, 0.03 + t * 0.94) * pi) * 4.5) ** 0.5 + 0.004,
        (t, a) => mix(0xd18a7c, 0xa95c50, noise(t * 28, a * 2.4, 3) * 0.9).lerp(new T.Color(0x3a4a26), noise(t * 60, a * 6, 8) > 0.84 ? 0.55 : 0),
        22,
        14,
        (t) => 0.02 * Math.sin(t * pi),
      ),
    ],
    wet,
  )
  add('joint', [
    rod(
      (t, a) =>
        0.5 * Math.min(1, Math.sin(Math.min(1, 0.02 + t * 0.96) * pi) * 3.4) ** 0.5 *
        (1 - 0.09 * Math.exp(-((((t * 6) % 1) - 0.5) ** 2) / 0.006)) * (1 + 0.05 * noise(t * 5, Math.cos(a) * 2, Math.sin(a) * 2)),
      (t, a) => {
        const string = Math.exp(-((((t * 6) % 1) - 0.5) ** 2) / 0.004)
        const fat = step(Math.cos(a), 0.35, 0.75)
        return mix(0x86191d, 0xb03a38, noise(t * 12, a * 2.2, 6)).lerp(new T.Color(0xf0dfc6), Math.max(0.92 * fat, 0.9 * string))
      },
      44,
      26,
    ),
  ], wet)
  const bird = (skin, dark) => {
    const c = (p) => mix(skin, dark, noise(p[0] * 4 + 3, p[1] * 5, p[2] * 5) * 0.9)
    const part = (x, y, z, w, h, d, turn = 0, tilt = 0) =>
      body(R(16), R(18), (t, a) => [Math.sin(t * pi) ** 0.9 * Math.cos(a), Math.cos(t * pi), -(Math.sin(t * pi) ** 0.9) * Math.sin(a)], (t, a, p) => c(p))
        .scale(w, h, d)
        .rotateZ(tilt)
        .rotateY(turn)
        .translate(x, y, z)
    return [
      part(0, 0, 0, 0.78, 0.46, 0.52),
      part(0.2, 0.16, 0, 0.5, 0.36, 0.36),
      ...[-1, 1].flatMap((s) => [
        part(-0.36, 0.03, s * 0.42, 0.42, 0.24, 0.21, s * 0.24, 0.25),
        part(-0.76, 0.16, s * 0.27, 0.27, 0.1, 0.1, s * 0.5, 0.2),
        part(-0.97, 0.2, s * 0.15, 0.075, 0.07, 0.085),
        part(0.32, 0, s * 0.52, 0.32, 0.13, 0.11, s * -0.3, -0.2),
      ]),
    ]
  }
  add('chicken', bird(0xf3d3aa, 0xe2ae86), wet)
  add('roast', bird(0xc67a2a, 0x6f340f), wet)

  // Deli
  const cheese = (tint) => [slab(wedge, 0.62, tint, { rings: 34, sides: 48, lip: 0.05 })]
  add('cheddar', cheese((x, z, k, zone) => (x > 0.68 ? mix(0x54361c, 0x7a5230, noise(x * 9, z * 9, 2)) : mix(0xefb648, 0xf6cc72, noise(x * 5, z * 5, 1)))), dry)
  add(
    'stilton',
    cheese((x, z, k, zone, y) =>
      x > 0.67
        ? mix(0xb08d62, 0x7a5f40, noise(x * 9, z * 9, 2))
        : mix(0xf1e8cb, 0x4d6a72, step(Math.abs(noise(x * 7, (z + y) * 9, 5) - 0.5), 0.07, 0.02) * 0.85),
    ),
    dry,
  )
  add('brie', cheese((x, z, k, zone) => (zone === 'rim' && x < 0.62 ? mix(0xf3dd9c, 0xf9ecc4, noise(x * 7, z * 7, 4)) : mix(0xfaf6ea, 0xe6dcc4, noise(x * 11, z * 11, 3)))), dry)
  add(
    'salami',
    [
      rod(
        (t) => 0.2 * Math.min(1, Math.sin(Math.min(1, 0.015 + t * 0.97) * pi) * 5) ** 0.5,
        (t, a) => mix(0xe6d9cc, 0x8f4038, step(noise(t * 26, a * 2, 5), 0.42, 0.7)).lerp(new T.Color(0xefe5d2), Math.abs(Math.sin(t * 34 + a * 2)) > 0.97 ? 0.9 : 0),
        36,
        16,
      ),
    ],
    dry,
  )
  add(
    'ham',
    [
      rod(
        (t, a) => (t < 0.02 ? 0.0 : 0.56 * (1 - 0.5 * t ** 2) * Math.min(1, (1 - t) * 6 + 0.1) ** 0.5) * (1 + 0.05 * noise(t * 5, a, 1)),
        (t, a) => (t < 0.05 ? mix(0xdf8f86, 0xf2cdc2, noise(t * 90, a * 3, 2)) : mix(0xb5692a, 0x7a3a14, noise(t * 14, a * 3, 8)).lerp(new T.Color(0x2a1408), Math.abs(Math.sin(t * 20 + a * 3)) > 0.985 ? 0.8 : 0)),
        34,
        26,
      ),
    ],
    wet,
  )
  add(
    'porkpie',
    [
      ring(
        (t, a) => (t < 0.35 ? (t / 0.35) * 0.9 : t < 0.46 ? 0.9 + 0.12 * Math.sin(((t - 0.35) / 0.11) * pi) + 0.03 * Math.cos(16 * a) : t < 0.92 ? 0.9 - 0.06 * t : (1 - t) * 10),
        (t) => (t < 0.35 ? 0.42 + 0.1 * (1 - t / 0.35) - (t < 0.03 ? 0.1 : 0) : t < 0.92 ? 0.42 - ((t - 0.35) / 0.57) * 0.95 : -0.53),
        (t, a) => mix(0xd99a48, 0x8f5019, noise(Math.cos(a) * 3 + t * 5, Math.sin(a) * 3, 2) * 0.9 + (t < 0.03 ? 0.5 : 0)),
        24,
        36,
      ),
    ],
    dry,
  )
  add('scotchegg', [ring((t, a) => Math.sin(t * pi) * (0.94 + 0.1 * hash(Math.round(t * 24), Math.round(a * 8), 1)), (t) => Math.cos(t * pi) * 0.92, (t, a) => mix(0xb8722c, 0x74400f, hash(Math.round(t * 24), Math.round(a * 8), 2)), 22, 28)], dry)

  // Hot counter
  const pizza = (sausage) => {
    const spots = Array.from({ length: 14 }, (_, i) => {
      const r = i < 4 ? 0.28 : 0.64,
        a = i < 4 ? i * 1.57 + 0.4 : i * 0.628 + 0.2
      return [r * Math.cos(a), r * Math.sin(a)]
    })
    return [
      slab(
        oval(1),
        0.05,
        (x, z, k) => {
          if (k > 0.86) return mix(0xdca457, 0x9a5a20, noise(x * 9, z * 9, 3) * 1.1 - 0.1)
          const melt = step(noise(x * 5 + 4, z * 5, 6), 0.4, 0.62)
          const c = mix(0xb32a14, 0xf3d79a, melt).multiplyScalar(0.92 + 0.16 * noise(x * 20, z * 20, 2))
          const near = Math.min(...spots.map(([u, v]) => Math.hypot(u - x, v - z)))
          if (near < (sausage ? 0.13 : 0.07)) c.set(sausage ? 0x9b2a18 : 0x2e6a2a).multiplyScalar(near > 0.1 ? 0.75 : 1)
          return c
        },
        { rings: 46, sides: 80, lip: 0.05, bump: (x, z) => 0.05 * step(Math.hypot(x, z), 0.82, 0.92) + 0.014 * noise(x * 6, z * 6, 1) },
      ),
    ]
  }
  add('margherita', pizza(false), dry)
  add('pepperoni', pizza(true), dry)
  add(
    'sausageroll',
    [
      rod((t, a) => 0.3 * (t < 0.01 || t > 0.99 ? 0 : 1) * (1 + 0.04 * Math.cos(a * 2)), (t, a) => (t < 0.06 || t > 0.94 ? mix(0xb77a62, 0x8f5644, noise(a * 3, t * 40, 2)) : mix(0xdda04a, 0x9c5c1c, 0.5 + 0.5 * Math.sin(t * 70 + a) * 0.6)), 26, 16),
    ],
    wet,
  )

  // Patisserie
  const torus = (inner, icing) =>
    body(
      R(20),
      R(34),
      (t, a) => {
        const u = t * pi * 2
        const r = 0.68 + 0.32 * Math.sin(u)
        return [r * Math.cos(a), 0.34 * Math.cos(u), -r * Math.sin(a)]
      },
      (t, a) => {
        const up = Math.cos(t * pi * 2) + 0.12 * Math.sin(a * 7)
        if (up < 0.12) return mix(inner, 0x9a5a22, noise(t * 7, a, 1))
        const sprinkle = hash(Math.round(t * 26), Math.round(a * 11), 4)
        return sprinkle > 0.9 ? mix([0xffffff, 0xf5c22c, 0x55b7c9][Math.floor(sprinkle * 100) % 3], 0, 0) : mix(icing, 0xffffff, 0.08)
      },
    )
  add('doughnut', [torus(0xd59646, 0xee86a8)], wet)
  add(
    'eclair',
    [
      rod(
        (t) => 0.27 * Math.min(1, Math.sin(Math.min(1, 0.02 + t * 0.96) * pi) * 3) ** 0.5,
        (t, a) => (Math.cos(a) + 0.1 * Math.sin(t * 22) > 0.2 ? mix(0x34170b, 0x54291a, noise(t * 6, a, 2)) : mix(0xdca257, 0xb0702c, noise(t * 14, a * 2, 4))),
        24,
        20,
      ),
    ],
    wet,
  )
  add(
    'cupcake',
    [
      ring((t, a) => (t < 0.02 ? 0 : (0.94 - 0.28 * t) * (1 + 0.03 * Math.cos(22 * a)) * (t > 0.98 ? 0 : 1)), (t) => -0.1 - 0.9 * t, (t, a) => mix(0x3f7f86, 0xcfe6e2, 0.5 + 0.5 * Math.cos(22 * a)), 8, 60),
      ring(
        (t, a) => (0.05 + 0.95 * t ** 0.75) * (1 + 0.09 * Math.sin(t * 26 - a)) * (t > 0.97 ? 0.3 : 1),
        (t, a) => 1 - 1.08 * t,
        (t, a) => mix(0xfff6e2, 0xe9cf9f, 0.5 - 0.5 * Math.sin(t * 26 - a)),
        26,
        26,
      ),
      ball(0, 1.02, 0, 0.15, 0xb8142c),
    ],
    dry,
  )
  add(
    'tart',
    [
      ring((t, a) => (t < 0.5 ? 0.86 * (t / 0.5) : t < 0.6 ? 1 + 0.03 * Math.cos(24 * a) : t < 0.95 ? 0.98 - 0.16 * (t - 0.6) + 0.03 * Math.cos(24 * a) : 0), (t) => (t < 0.5 ? 0.24 : t < 0.6 ? 0.34 : t < 0.95 ? 0.34 - ((t - 0.6) / 0.35) * 0.7 : -0.36), (t, a) => (t < 0.48 ? mix(0xf0cf7c, 0xf8e4a8, 0.5) : mix(0xd89c4c, 0xa8671f, noise(a * 5, t * 6, 2))), 20, 60),
      ...Array.from({ length: 12 }, (_, i) => {
        const r = i < 1 ? 0 : i < 5 ? 0.33 : 0.66,
          a = i < 5 ? i * 1.57 : i * 0.898
        return ball(r * Math.cos(a), 0.36, r * Math.sin(a), 0.19, i % 3 ? 0xc01d3c : 0xa31230, 0.9)
      }),
    ],
    wet,
  )

  // Bottles. The label is a pale panel with a coloured band and a capsule over the cork.
  function bottle(name, glassy, label, band, capsule, { shoulder = 0.62, neck = 0.32, top = 0.98, slope = 0.12 } = {}) {
    add(
      name,
      [
        ring(
          (t) => {
            const y = 1 - t
            if (t < 0.004 || t > 0.985) return 0
            if (y > shoulder + slope) return y > top - 0.05 ? neck * 1.12 : neck
            if (y > shoulder) return neck + (1 - neck) * (1 - ((y - shoulder) / slope) ** 2) ** 0.5 * 1
            return y < 0.02 ? 0.92 : 1
          },
          (t) => 3.6 * (0.5 - Math.min(0.985, Math.max(0.004, t))),
          (t, a) => {
            const y = 1 - t
            const front = Math.abs(((a / pi + 1.5) % 2) - 1)
            if (y > shoulder + slope * 1.25) return mix(capsule, 0xffffff, 0.06)
            if (y > 0.17 && y < shoulder - 0.09 && front < 0.72) {
              const v = (y - 0.17) / (shoulder - 0.26)
              if ((v > 0.62 && v < 0.78) || Math.abs(v - 0.2) < 0.03) return mix(band, band, 0)
              return mix(label, 0xd8cfbb, 0.1)
            }
            return mix(glassy, 0xffffff, y < 0.03 ? 0.02 : 0.05)
          },
          60,
          26,
        ),
      ],
      glass,
    )
  }
  bottle('claret', 0x1c0d10, 0xf3ecdc, 0x7a1626, 0x5a0f1c)
  bottle('sauvignon', 0x8fa24e, 0xfaf8ef, 0x2f7d74, 0xd9d2b4, { shoulder: 0.5, slope: 0.26 })
  bottle('champagne', 0x18240f, 0xf2e2b0, 0x1a1712, 0xc99b3c, { shoulder: 0.46, slope: 0.3 })
  bottle('gin', 0x9ed0d8, 0xf6f8f6, 0x155a6a, 0x23282c, { shoulder: 0.7, slope: 0.07, neck: 0.4 })
  bottle('whisky', 0xb7651a, 0xefe3c6, 0x25303a, 0x1d1712, { shoulder: 0.66, slope: 0.1, neck: 0.36 })
}
