// Local coordinates face the viewer. Reuse the same joinery on the street and the moving doors.
export function joinery(box, ball, paint, trim, brass) {
  box(0, 1.12, 0, 1.19, 2.24, 0.075, paint)
  for (const s of [-1, 1]) {
    for (const [y, h] of [
      [0.44, 0.59],
      [1.28, 0.49],
      [1.927, 0.37],
    ]) {
      box(s * 0.269, y, 0.042, 0.462, h, 0.027, trim)
      box(s * 0.269, y, 0.055, 0.409, h - 0.053, 0.021, paint)
      box(s * 0.269, y, 0.066, 0.346, h - 0.118, 0.014, trim)
    }
    for (const y of [0.42, 1.52]) box(s * 0.574, y, 0.04, 0.016, 0.19, 0.018, brass)
  }
  box(0, 0.872, 0.054, 0.397, 0.099, 0.024, brass)
  box(0, 0.867, 0.068, 0.348, 0.049, 0.012, 0x291f17)
  box(0, 0.881, 0.079, 0.348, 0.036, 0.015, brass)
  ball(0.44, 1.083, 0.077, 0.115, 0.115, 0.039, brass)
  ball(0.44, 1.083, 0.13, 0.091, 0.091, 0.095, brass)
  ball(0.44, 0.997, 0.075, 0.024, 0.038, 0.012, 0x271b11)
  box(0, 1.65, 0.053, 0.26, 0.142, 0.032, brass)
}

export function terraces({ box, orb, cyl, sign, contact, light }, x, i, s) {
  const d = x + (s < 0 ? 1.25 : 1.55),
    z = s < 0 ? 54.398 : 69.738
  const stone = 0xebe5d7,
    bronze = 0xc8a15c,
    iron = 0x202729,
    glow = light
  const palette = [
    [0x1e4343, 0x305854],
    [0x592335, 0x74344a],
    [0x242e41, 0x364256],
    [0xc05a1d, 0xda722c],
    [0x264139, 0x37554b],
    [0x183843, 0x295060],
    [0x423638, 0x5b4844],
  ]
  const [paint, trim] = palette[s < 0 ? i : (i + 2) % 7]
  const local =
    (fn) =>
    (u, v, w, ...args) =>
      fn(d + s * u, 0.222 + v, z + s * w, ...args)
  joinery(local(box), local(orb), paint, trim, bronze)
  sign(
    String(12 + i * 2),
    d,
    1.873,
    z + s * 0.071,
    0.205,
    0.113,
    null,
    '#20190e',
    s < 0 ? Math.PI : 0,
    'bold',
    0.91,
  )
  const b = local(box)
  b(0, 2.439, -0.02, 1.37, 0.36, 0.12, 0x354346)
  for (let n = -2; n <= 2; n++) b(n * 0.231, 2.44, 0.05, 0.209, 0.243, 0.022, (n + i) % 3 ? 0xe8be80 : glow)
  for (const k of [-1, 1]) {
    b(k * 0.691, 1.31, -0.025, 0.188, 2.63, 0.255, stone)
    b(k * 0.691, 1.351, 0.109, 0.113, 2.33, 0.036, 0xcac4b9)
    for (const y of [0.137, 2.223, 2.57]) b(k * 0.691, y, 0.034, 0.245, 0.104, 0.29, stone)
    b(k * 0.691, 2.042, 0.18, 0.103, 0.48, 0.108, iron)
    b(k * 0.691, 1.99, 0.285, 0.126, 0.218, 0.134, glow)
    for (const h of [1.864, 2.114]) b(k * 0.691, h, 0.284, 0.18, 0.04, 0.173, iron)
    for (const j of [-1, 1]) b(k * 0.691 + j * 0.066, 1.986, 0.346, 0.013, 0.224, 0.012, iron)
  }
  b(-0.698, 1.177, 0.145, 0.092, 0.22, 0.047, bronze)
  local(orb)(-0.698, 1.178, 0.172, 0.052, 0.052, 0.029, iron)
  for (const [y, w, h, depth] of [
    [2.69, 1.82, 0.16, 0.42],
    [2.806, 1.99, 0.084, 0.56],
    [2.86, 2, 0.031, 0.58],
  ])
    b(0, y, 0, w, h, depth, y > 2.85 ? iron : stone)
  b(0, -0.064, 0.218, 1.76, 0.128, 0.67, 0xcac4b9)
  b(0, 0.01, 0.26, 0.919, 0.018, 0.389, 0x704e36)
  b(0, 0.022, 0.26, 0.854, 0.009, 0.329, 0x99754c)
  contact(d, 0.107, z + s * 0.13, 3.14, 1.65)
  const centre = x - 1.12,
    face = (s < 0 ? 54.39 : 69.87) + s * 0.217
  box(centre, 0.659, face, 2.02, 0.203, 0.262, iron)
  for (let j = -6; j <= 6; j++) {
    const u = centre + j * 0.144
    orb(u, 0.802, face, 0.24, 0.19 + (j % 2) * 0.06, 0.233, j % 2 ? 0x385330 : 0x61703a)
    for (let k = 0; k < 3; k++)
      orb(
        u + 0.054 * Math.cos(j + k),
        0.878 + 0.055 * Math.sin(5 * j + k),
        face + s * (k * 0.046),
        0.079,
        0.062,
        0.082,
        [0xf0d7bc, 0xb73455, 0xe28168][(k + i) % 3],
      )
  }
  const pipe = x + 2.75
  cyl(pipe, 7.18, z, 0.091, 14.12, iron)
  for (let j = 0; j < 5; j++) cyl(pipe, 1.33 + 3 * j, z, 0.127, 0.054, iron)
  box(x, 3.35, z, 5.96, 0.115, 0.36, stone)
  for (const side of [-1, 1]) {
    const len = 2.99 - 0.8 - side * (d - x)
    box(d + side * (0.8 + len / 2), 0.343, z - s * 0.07, len, 0.416, 0.148, 0xcac4b9)
  }
}

// Laid kerbstones, cast-iron gullies and tree grilles at the two retail blocks.
export function pavements({ box, cyl }) {
  for (const edge of [28.6, 42, 52, 72, 82, 102]) {
    const dir = [28.6, 52, 82].includes(edge) ? 1 : -1
    for (let i = 0; i < 45; i++) {
      const x = -29.5 + i
      box(x, 0.061, edge + dir * 0.082, 0.992, 0.09, 0.165, i % 3 ? 0xb3ad9f : 0xcac4b9)
    }
    for (const x of [-27, -13, 5, 13]) {
      const z = edge - dir * 0.176
      box(x, 0.013, z, 0.46, 0.012, 0.309, 0x333538)
      for (let j = -4; j <= 4; j++) box(x + j * 0.045, 0.022, z, 0.023, 0.009, 0.245, 0x181919)
    }
  }
  for (const z of [40.7, 53.4])
    for (const x of [-28, -18, -10, 1, 12]) {
      cyl(x, 0.108, z, 1.034, 0.014, 0x47423a)
      cyl(x, 0.116, z, 0.667, 0.011, 0x362619)
      for (let i = 0; i < 22; i++) {
        const a = (i * Math.PI) / 11
        box(x + 0.419 * Math.sin(a), 0.118, z + 0.419 * Math.cos(a), 0.028, 0.008, 0.157, 0x211f1c, a)
      }
    }
}
