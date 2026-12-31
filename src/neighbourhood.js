// A compact interpretation of the streets off Knightsbridge Brompton Road.
export function neighbourhood({ box, sign, cyl, solid, orb, plant, scene, light, form, plane, windows }) {
  const pi = Math.PI,
    cream = 0xebe5d7,
    slate = 0x30343a,
    brick = 0xae6849,
    glass = 0x405363
  function sash(x, y, z, s = 1) {
    box(x, y, z, 1.29, 1.79, 0.15, cream)
    box(x, y, z + s * 0.085, 1.11, 1.61, 0.05, glass)
    box(x, y - 0.91, z + s * 0.1, 1.5, 0.11, 0.34, cream)
  }
  // Bookshop. The reading room behind the mullions is furnished in shopRooms.js.
  box(-20.5, 4, 6.8, 14, 8, 12.8, 0xbb8466)
  solid(-20.5, 6.8, 14, 12.8, 8)
  solid(-20.5, 13.33, 14, 0.27, 3.8)
  box(-20.5, 8.12, 6.8, 14.42, 0.28, 13.2, slate)
  const green = 0x23343c
  windows.room('books', { X: -20.5, Z: 13.2, angle: 0, w: 13.5, depth: 4.3, front: 0.02 })
  for (const s of [-1, 1]) {
    box(-20.5 + s * 3.95, 0.3, 13.3, 6, 0.42, 0.14, green)
    box(-20.5 + s * 3.95, 0.52, 13.34, 6, 0.05, 0.26, cream)
  }
  box(-20.5, 3.2, 13.3, 13.9, 0.74, 0.14, green)
  for (let i = -3; i <= 3; i++) {
    const x = -20.5 + 1.96 * i
    sash(x, 5.93, 13.23)
    form(plane, x, 1.52, 13.33, 1.9, 2.62, 1, windows.displayGlass)
    box(x, 2.42, 13.35, 1.9, 0.045, 0.06, slate)
    for (const e of i ? [-0.32, 0.32] : []) box(x + e, 2.62, 13.35, 0.035, 0.38, 0.05, slate)
  }
  for (let i = -3; i <= 4; i++) box(-20.5 + 1.96 * i - 0.98, 1.85, 13.36, 0.11, 3.5, 0.2, slate)
  box(-20.5, 3.91, 13.48, 14, 0.83, 0.65, 0x184751)
  sign('H A N S    B O O K S', -20.5, 3.93, 13.82, 9, 0.68, null)
  box(-20.5, 3.3, 13.8, 4.1, 0.11, 0.9, slate)
  for (const s of [-1, 1]) {
    for (const e of [0.05, 0.87]) box(-20.5 + s * e, 1.4, 13.41, 0.07, 2.36, 0.07, green)
    for (const [y, h] of [[0.33, 0.24], [2.55, 0.1]]) box(-20.5 + s * 0.46, y, 13.41, 0.86, h, 0.07, green)
    box(-20.5 + s * 0.14, 1.28, 13.49, 0.04, 0.58, 0.07, 0xc59a52)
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
  const amber = light(0xffaf21)
  scene.userData.crossingBeacons = amber
  for (const [x, z] of [
    [-3.65, 41.65],
    [0.65, 52.45],
    [-2.1, 29.88],
    [3.12, 18.94],
  ]) {
    for (let k = 0; k < 7; k++) cyl(x, 0.19 + k * 0.38, z, 0.112, 0.38, k % 2 ? cream : slate)
    cyl(x,.17,z,.2,.31,slate)
    cyl(x,2.648,z,.23,.075,slate)
    orb(x, 2.81, z, 0.38, 0.38, 0.38, amber)
    cyl(x,3,z,.18,.036,slate)
    solid(x, z, 0.12, 0.12)
  }
  for (let x of [-39, -31, 14]) plant(scene, x, 14, 1, 0.89)
}
