// A compact interpretation of the streets off Knightsbridge Brompton Road.
export function neighbourhood({ box, sign, cyl, solid, orb, plant, scene }) {
  const pi = Math.PI,
    cream = 0xebe5d7,
    slate = 0x30343a,
    brick = 0xae6849,
    glass = 0x405363
  function sash(x, y, z, s = 1) {
    box(x, y, z, 1.29, 1.79, 0.15, cream)
    box(x, y, z + s * 0.085, 1.11, 1.61, 0.05, glass)
    box(x, y + 0.22, z + s * 0.13, 1.12, 0.057, 0.05, cream)
    box(x, y, z + s * 0.13, 0.046, 1.62, 0.05, cream)
    box(x, y - 0.91, z + s * 0.1, 1.5, 0.11, 0.34, cream)
  }
  // Bookshop, with a glazed reading room and bookcases behind the mullions.
  box(-20.5, 4, 6.8, 14, 8, 12.8, 0xbb8466)
  solid(-20.5, 6.8, 14, 12.8, 8)
  solid(-20.5, 13.33, 14, 0.27, 3.8)
  box(-20.5, 8.12, 6.8, 14.42, 0.28, 13.2, slate)
  for (let i = -3; i <= 3; i++) {
    const x = -20.5 + 1.96 * i
    sash(x, 5.93, 13.23)
    box(x, 1.87, 13.26, 1.9, 3.52, 0.14, 0x23343c)
    if (i)
      for (let j = 0; j < 4; j++) {
        box(x, 0.39 + j * 0.42, 13.37, 1.87, 0.05, 0.13, 0xb97a49)
        for (let k = 0; k < 12; k++)
          box(
            x - 0.8 + k * 0.144,
            0.55 + j * 0.42,
            13.39,
            0.118,
            0.24 + 0.09 * Math.sin(k + j),
            0.07,
            [0x8b4542, 0xb89a56, 0x5c8267, 0x547599][(k + j * j) % 4],
          )
      }
    box(x, 2.88, 13.37, 1.8, 1.15, 0.05, glass)
    box(x - 0.94, 1.9, 13.4, 0.09, 3.8, 0.13, slate)
  }
  box(-20.5, 3.91, 13.48, 14, 0.83, 0.65, 0x184751)
  sign('H A N S    B O O K S', -20.5, 3.9, 13.82, 9, 0.68, null)
  box(-20.5, 3.13, 14.1, 4.1, 0.13, 1.76, slate)
  for (const s of [-1, 1]) {
    box(-20.5 + s * 0.46, 1.44, 13.41, 0.86, 2.82, 0.08, glass)
    box(-20.5 + s * 0.14, 1.28, 13.5, 0.04, 0.58, 0.1, cream)
  }
  // Open decks and brick stair core on the opposite side of the forecourt.
  box(24, 5, -0.6, 14, 10, 22, 0x212326)
  solid(24, 0, 16.08, 24.08, 12)
  solid(19, 11, 4.4, 3.52, 11.3)
  for (let i = 0; i < 4; i++) {
    const y = i * 2.92
    box(24, y + 0.37, 0, 16, 0.78, 24, 0xcac5bc)
    box(24, y + 0.8, 0, 16.08, 0.1, 24.08, slate)
    for (let k = 0; k < 6; k++) {
      box(17.32, y + 1.38, 10 - k * 3.8, 2.3, 0.77, 1.9, [0x596573, 0x903d33, 0xbcb6a3][(k + i) % 3])
      box(17.76, y + 1.97, 10 - k * 3.8, 1.34, 0.47, 1.76, glass)
    }
  }
  for (let z = -12; z <= 12; z += 4) {
    box(16, 5, z, 0.46, 10, 0.54, brick)
    solid(16, z, 0.46, 0.54, 10)
  }
  for (let x = 16; x <= 32; x += 4) {
    box(x, 5, 12, 0.48, 10, 0.47, brick)
    if (x > 16) solid(x, 12, 0.48, 0.47, 10)
  }
  box(19, 5.65, 11, 4.4, 11.3, 3.4, brick)
  box(19, 11.37, 11, 4.65, 0.19, 3.7, slate)
  sign('P', 19, 8.7, 12.72, 2.4, 2.4, '#125594', 'white', 0, 'bold', 0.83)
  sign('Car park', 19, 6.92, 12.73, 3.65, 0.84, '#125594')
  for (let i = 0; i < 3; i++) box(19, 1 + i * 1.81, 12.72, 2.55, 0.94, 0.08, glass)
  // Residential skyline behind the two low wings.
  for (const [x, z, n] of [
    [-35, -7, 6],
    [-22, -18, 4],
    [39, 3, 7],
    [21, -22, 5],
  ]) {
    box(x, n * 1.48, z, 14, n * 2.96, 10, 0xb7977a)
    solid(x, z, 14, 10, n * 2.96)
    for (const s of [-1, 1]) solid(x + 4 * s, z + 5.75, 4.3, 1.54, 1.33)
    box(x, n * 2.96, z, 14.5, 0.28, 10.5, cream)
    box(x + 3, n * 2.96 + 0.74, z, 4, 1.5, 4, slate)
    for (let j = 0; j < n; j++) {
      for (let k = -3; k <= 3; k++) sash(x + k * 1.91, 1.5 + j * 2.96, z + 5)
      for (const s of [-1, 1]) {
        box(x + 4 * s, 0.24 + j * 2.96, z + 5.75, 4.3, 0.17, 1.49, cream)
        box(x + 4 * s, 0.83 + j * 2.96, z + 6.47, 4.29, 1, 0.1, 0x59686a)
        for (let k = -1; k <= 1; k++)
          box(x + s * 7, 1.52 + j * 2.96, z + k * 2.6, 0.13, 1.86, 1.31, glass)
      }
    }
  }
  // Canvas awnings on the two faces of the retail arcade.
  for (const j of [0, 2, 5, 6]) {
    const x = -25.5 + j * 6
    for (const s of [-1, 1]) {
      const z = 35.34 + s * 4.22
      for (let k = -8; k <= 8; k++) {
        const c = k % 2 ? cream : [0x23574c, 0x70372d, 0x263439][j % 3]
        box(x + k * .32, 2.58, z + s * .71, .322, .07, 1.28, c, 0, 0, s * .3)
        box(x + k * .32, 2.28, z + s * 1.3, .322, .25, .06, c)
      }
    }
  }
  // Pedestrian lane through the retail block with a zebra at each end.
  box(-1.5, 0.035, 35.31, 6, 0.08, 9.55, 0xcac5bc)
  for (let k = -5; k <= 5; k++) box(-1.5, 0.079, 35.31 + k * 0.79, 6, 0.009, 0.041, 0x9a9284)
  for (let s of [-1, 1]) {
    const x = -1.5 + 2.92 * s
    solid(x - s * 0.04, 35.34, 0.28, 7.7, 3.02)
    for (let k = -1; k <= 1; k++) {
      box(x, 1.55, 35.34 + k * 2.58, 0.19, 2.93, 2.34, glass)
      box(x, 5.21, 35.34 + k * 2.58, 0.19, 1.76, 1.28, cream)
      box(x - s * 0.1, 5.21, 35.34 + k * 2.58, 0.06, 1.58, 1.12, glass)
    }
    box(x, 3.38, 35.34, 0.26, 0.7, 8.48, slate)
    sign(
      'HANS CRESCENT   SW1X',
      x - s * 0.14,
      3.37,
      35.34,
      5.84,
      0.53,
      '#fffdf0',
      '#202630',
      (-s * pi) / 2,
    )
    for (let z of [32, 38.7]) {
      const a = x - s * 0.54
      box(a, 0.36, z, 0.82, 0.72, 1.22, 0xb97a49)
      solid(a, z, 0.82, 1.22, 1)
      for (let k = 0; k < 9; k++)
        orb(
          a + 0.25 * Math.sin(k * 4),
          0.85,
          z + 0.4 * Math.cos(k * 7),
          0.46,
          0.55,
          0.52,
          k % 2 ? 0x517135 : 0x314d27,
        )
    }
  }
  for (let k = -4; k <= 4; k++) box(-1.5, 0.015, 47 + k, 3.56, 0.01, 0.49, cream)
  for (let k = -3; k <= 3; k++) box(0, 0.015, 23.55 + k, 3.48, 0.01, 0.49, cream)
  for (const [x, z] of [
    [-3.65, 41.65],
    [0.65, 52.45],
    [-2.1, 29.88],
    [3.12, 18.94],
  ]) {
    for (let k = 0; k < 7; k++) cyl(x, 0.19 + k * 0.38, z, 0.112, 0.38, k % 2 ? cream : slate)
    orb(x, 2.81, z, 0.38, 0.38, 0.38, 0xffac13)
    solid(x, z, 0.12, 0.12)
  }
  // London bus shelter and stop flag.
  for (const x of [5, 9]) {
    box(x, 1.24, 53.8, 0.085, 2.48, 0.085, slate)
    box(x, 1.24, 52.85, 0.085, 2.48, 0.085, slate)
    solid(x, 52.85, 0.085, 0.085, 2.48)
  }
  solid(7, 53.8, 4.085, 0.12, 2.48)
  solid(7, 53.51, 3.7, 0.45, 0.6)
  box(7, 2.5, 53.32, 4.38, 0.17, 1.54, 0xbe202d)
  box(7, 2.38, 53.32, 4.24, 0.086, 1.42, slate)
  box(7, 0.54, 53.51, 3.7, 0.12, 0.45, 0xbe202d)
  box(7, 1.5, 53.81, 3.97, 0.07, 0.08, slate)
  box(8.55, 1.46, 53.77, 0.81, 1.54, 0.09, cream)
  sign('HANS CRESCENT', 7, 2.18, 53.73, 3.84, 0.4, '#1b2532', 'white', pi)
  cyl(10, 1.66, 52.73, 0.094, 3.32, slate)
  solid(10, 52.73, 0.094, 0.094, 3.32)
  box(10, 2.97, 52.73, 0.93, 1.09, 0.1, cream)
  orb(10, 3.12, 52.66, 0.71, 0.71, 0.06, 0xcf1f30)
  orb(10, 3.12, 52.62, 0.46, 0.46, 0.04, cream)
  sign('BUS STOP', 10, 3.12, 52.59, 0.85, 0.2, '#bb1526', 'white', pi)
  for (let x of [-39, -31, 14, 25]) plant(scene, x, 14, 1, 0.89)
}
