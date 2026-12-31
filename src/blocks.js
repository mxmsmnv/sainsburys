import * as T from 'three'
// The two side streets link four cross streets. Keep driving, map and street
// geometry in the same coordinates, including the driveway into bay 04.
export const west = -35,
  east = 20,
  streets = [24, 47, 77, 107]
export const roads = [
  [-41.2, 29.1, 18.9, 28.6],
  [-7.32, -3.56, 10, 23],
  [-13.4, 13.5, 9.5, 13.8],
  [-1.42, 3.84, 13, 23],
  ...[west, east].map((x) => [x - 5, x + 5, 20, 112]),
  ...streets.slice(1).map((z) => [west - 5, east + 5, z - 5, z + 5]),
]
export function streetName({ x, z }) {
  if (z < 19) return 'Knightsbridge'
  const near = streets.findIndex((c) => Math.abs(z - c) <= 5)
  if (near >= 0) return ['Brompton Road', 'Hans Crescent', 'Hans Place', 'Pont Street'][near]
  return x < 0 ? 'Hans Road' : 'Sloane Street'
}
export function routeHome(p) {
  const row = streets.find((z) => Math.abs(z - p.z) <= 5)
  if (row === 47) return [[p.x, 47]]
  const side = p.x < -7 ? west : east
  if (p.z < 19) {
    const lane = p.x < -2.5 ? -5.4 : 1.2
    return [...(p.z < 13.8 ? [[lane, p.z]] : []), [lane, 24], [east, 24], [east, 47]]
  }
  return row
    ? [
        [p.x, row],
        [side, row],
        [side, 47],
      ]
    : [
        [side, p.z],
        [side, 47],
      ]
}
export function blocks({
  dress,
  furniture,
  contact,
  box,
  orb,
  cyl,
  plant,
  scene,
  sign,
  light,
  form,
  plane,
  windows,
}) {
  const white = 0xfff9e8,
    stone = 0xcac5bc,
    iron = 0x30343a,
    asphalt = 0x55565a,
    glass = 0x405363
  const pi = Math.PI,
    lit = light(0xfff3cc)
  box(-7.5, -0.23, 95, 118, 0.25, 62, 0x777976)
  for (const x of [west, east]) {
    box(x, -0.06, 82, 10, 0.108, 60, asphalt)
    box(x + (x === west ? -1 : 1) * 6.16, 0.044, 82, 2.32, 0.112, 60, stone)
    for (const z of [62, 92]) {
      for (let i = -2; i <= 2; i++) box(x, 0.009, z + 3.4 * i, 0.098, 0.008, 1.7, white)
      for (const a of [-1, 1]) {
        const inner = (x === west) === (a > 0)
        if (inner && z === 92) continue
        for (const b of [4.51, 4.73])
          box(x + a * b, 0.009, inner ? 67.75 : z, 0.069, 0.008, inner ? 7.5 : 19, 0xe8b747)
      }
    }
  }
  for (const z of streets.slice(2)) {
    box(-7.5, -0.052, z, 45, 0.1, 10, asphalt)
    for (let x = -27; x < 14; x += 3.4) box(x, 0.009, z, 1.65, 0.008, 0.1, white)
    for (const x of [-25, 10])
      for (let j = -4; j <= 4; j++) box(x, 0.012, z + j, 1.91, 0.011, 0.51, white)
    for (const x of [west, east])
      for (const a of [-1, 1]) {
        if (z === 107 && a === 1) continue
        const edge = z + a * 5.43
        for (let i = 0; i < 5; i++)
          for (let t of [0, 0.22])
            box(x + a * (0.6 + i * 0.92), 0.012, edge + a * t, 0.62, 0.009, 0.09, white)
      }
  }
  // Terraced houses on the reverse side of the existing row.
  box(-7.5, 0.041, 62, 45, 0.119, 20, stone)
  box(-7.5, 0.122, 62.1, 40.7, 0.11, 1.76, 0x517043)
  for (let i = -3; i <= 3; i++) {
    const x = -7 + i * 6,
      brick = 0x945336
    box(x, 3.22, 65.98, 5.97, 6.24, 7.09, brick)
    box(x + 1.55, 2.69, 69.81, 1.69, 0.13, 0.8, white)
    contact(x, 0.109, 69.73, 8.9, 2.25)
    box(x - 1, 0.29, 70.45, 3.61, 0.35, 0.69, 0x876047)
    for (let k = -6; k <= 6; k++) {
      const u = x - 1 + k * 0.271
      const y = 0.54 + 0.038 * Math.cos(k * 3 + i)
      orb(u, y, 70.45, 0.56, 0.48, 0.76, k % 2 ? 0x345535 : 0x45663a)
      if ((k + i) % 3) orb(u, y + 0.14, 70.74, 0.11, 0.09, 0.12, i % 2 ? 0xffe0ce : 0xce6182)
    }
  }
  // Railings and gates surrounding the garden square.
  // The 1.9 m kerb radii share their centres with the cycle track bends.
  for (const x of [-29, 14])
    for (const z of [83, 101]) box(x, -0.052, z, 2, 0.1, 2, asphalt)
  const pavement = new T.Shape()
  pavement.absarc(20.6, 8.1, 1.9, 0, pi / 2)
  pavement.absarc(-20.6, 8.1, 1.9, pi / 2, pi)
  pavement.absarc(-20.6, -8.1, 1.9, pi, 1.5 * pi)
  pavement.absarc(20.6, -8.1, 1.9, 1.5 * pi, 2 * pi)
  const kerb = new T.ExtrudeGeometry(pavement, { depth: 0.114, bevelEnabled: false, curveSegments: 6 })
  form(kerb, -7.5, -0.014, 92, 1, 1, 1, stone, 0, 0, -pi / 2)
  box(-7.5, 0.12, 92, 40.7, 0.092, 15.98, 0x618446)
  box(-7.5, 0.178, 92, 40.8, 0.032, 2.42, 0xc2aa82)
  box(-7.5, 0.178, 92, 2.42, 0.032, 16, 0xc2aa82)
  for (const z of [84, 100]) {
    for (const x of [-18.35, 3.35]) {
      box(x, 0.297, z, 18.8, 0.29, 0.25, 0x9e624b)
      box(x, 1.02, z, 18.83, 0.069, 0.073, iron)
      for (let i = -46; i <= 46; i++) box(x + i * 0.201, 0.744, z, 0.031, 0.749, 0.032, iron)
      for (const a of [-1, 1]) box(x + a * 9.39, 0.76, z, 0.44, 1.19, 0.44, 0xb37450)
    }
    for (const x of [-23, -15, 0, 8]) {
      const row = z === 84 ? 86.25 : 97.64
      plant(scene, x, row, (x + 24) % 3, 0.88, 0.16)
      contact(x + 0.55, 0.173, row + 0.35, 7.2, 5.6)
    }
  }
  for (const x of [-28.12, 14.1]) {
    const side = x < 0 ? -1 : 1
    for (const z of [56.45, 59.4, 64.5, 67.45])
      for (const y of [1.66, 4.57]) {
        box(x, y, z, 0.28, 1.77, 1.24, white)
        box(x + side * 0.16, y, z, 0.061, 1.6, 1.06, glass)
        box(x + side * 0.21, y + 0.26, z, 0.08, 0.06, 1.12, white)
      }
  }
  for (const x of [-27.7, 12.7]) for (const z of [87, 97]) box(x, 0.55, z, 0.76, 0.79, 5.7, 0x375e35)
  for (const x of [-20, 5])
    for (const z of [90, 94]) {
      furniture.bench(x, 0.166, z, Math.sign(92 - z), 2.38)
      furniture.bed(x, 0.168, z + Math.sign(z - 92) * 0.69, 2.22, 0.43, 32)
    }
  // Octagonal bandstand with a stepped base, slender columns and a peaked roof.
  contact(-7.5, 0.204, 92, 12, 11)
  cyl(-7.5, 0.31, 92, 7.4, 0.23, stone)
  cyl(-7.5, 0.54, 92, 6.8, 0.24, 0x9e624b)
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * pi) / 4,
      x = -7.5 + 2.99 * Math.sin(a),
      z = 92 + 2.99 * Math.cos(a)
    cyl(x, 2.06, z, 0.148, 2.96, 0x18544c)
    cyl(x, 3.32, z, 0.292, 0.246, white)
  }
  cyl(-7.5, 3.59, 92, 7.68, 0.24, white)
  for (let i = 0; i < 16; i++) cyl(-7.5, 3.76 + i * 0.114, 92, 7.92 - i * 0.49, 0.122, 0x27534b)
  orb(-7.5, 5.68, 92, 0.35, 0.36, 0.35, 0xd4a342)
  for (const s of [-1, 1]) {
    const x = s < 0 ? -41.12 : 26.12
    for (const z of [54, 69, 83, 99, 110]) {
      furniture.lamp(x, z, -s)
    }
    for (let i = 0; i < 10; i++) {
      if (s < 0 || [3, 4, 7, 8].includes(i)) continue // Cross streets to the gardens and arcade
      const z = 57 + i * 6,
        h = 6.6 + 3 * ((i + (s > 0 ? 1 : 0)) % 3)
      const cx = x + s * 4.56
      contact(cx - s * 3.15, 0.108, z, 4.9, 9.28)
      box(cx, h / 2, z, 6.55, h, 5.98, [0xbb8466, 0xb7977a, 0xa96b55][i % 3])
      box(cx, h, z, 6.83, 0.26, 6.05, iron)
      for (let y = 4.69; y < h; y += 3)
        for (let k = -1; k <= 1; k++) {
          box(cx - s * 3.31, y, z + k * 1.71, 0.17, 1.83, 1.32, white)
          box(cx - s * 3.42, y, z + k * 1.71, 0.074, 1.68, 1.17, glass)
        }
      const angle = (-s * pi) / 2
      form(
        plane,
        cx - s * 3.31,
        1.45,
        z,
        5.38,
        2.42,
        1,
        windows.windowFor([0, 1, 2, 3, 5, 6][i % 6]),
        angle,
      )
      for (const k of [-2, -1, 0, 1, 2]) {
        if (i % 6 === 2 && k === 0) continue // Wide bakery case
        box(cx - s * 3.39, 1.46, z + k, 0.13, 2.44, 0.073, iron)
      }
      const fascia = [0x274d40, 0x662836, 0x313d54, 0x423941, 0x354e51, 0x594233][i % 6]
      dress(cx-s*3.21,z,angle,i%2?1.5:-1.5,[0,1,2,3,7,6][i%6],fascia)
      const front = cx - s * 3.46
      box(cx - s * 3.39, 3.05, z, 0.32, 0.78, 5.91, fascia)
      // A single glazed entrance and separately framed shop windows.
      const door = z + s * (i % 2 ? 1.5 : -1.5)
      for (const k of [-1, 1]) {
        box(front, 1.415, door + k * 0.471, 0.063, 2.456, 0.087, fascia)
        box(front, 1.424, z + k * 2.788, 0.17, 2.528, 0.213, fascia)
        box(front, 0.307, z + k * 2.788, 0.208, 0.224, 0.286, stone)
        box(front - s * 0.064, 2.486, z + k * 1.741, 0.055, 0.029, 1.62, lit)
      }
      box(front, 0.249, z, 0.094, 0.198, 5.431, fascia)
      box(front, 2.241, door, 0.091, 0.079, 1.013, fascia)
      box(front - s * 0.05, 0.275, door, 0.027, 0.151, 0.854, 0xb38b53)
      box(front - s * 0.081, 1.212, door + 0.332, 0.042, 0.459, 0.036, 0xcba968)
      for (const y of [1.014, 1.41])
        box(front - s * 0.024, y, door + 0.332, 0.135, 0.03, 0.034, 0xb38b53)
      if (i % 3 !== 1) {
        for (let n = -7; n <= 7; n++) {
          const color = n % 2 || i % 3 ? fascia : 0xebe5d7
          box(front - s * 0.429, 2.572, z + n * 0.351, 0.968, 0.034, 0.352, color, 0, s * 0.217)
          box(front - s * 0.897, 2.411, z + n * 0.351, 0.027, 0.132, 0.352, color)
        }
      }
      sign(
        ['FLORIST', 'OUTDOORS', 'BAKERY', 'HOME', 'MARKET', 'COFFEE'][i % 6],
        cx - s * 3.57,
        3.05,
        z,
        5.34,
        0.65,
        null,
        'white',
        angle,
      )
    }
  }
  box(-7.5, 0.04, 113.49, 70, 0.11, 2.98, stone)
  for (let x = -37; x <= 23; x += 6) {
    if (x === -7) continue // Pont Mews gate
    box(x, 1.09, 114.85, 6, 2.18, 0.41, 0x9e624b)
    box(x, 2.22, 114.85, 6, 0.136, 0.56, stone)
    if ((x + 37) % 12 === 0) plant(scene, x, 116.34, Math.abs(x) % 3, 0.91)
  }
  for (const [x, z, name] of [
    [-28.9, 70.9, 'HANS PLACE'],
    [13.85, 70.9, 'HANS PLACE'],
    [-28.9, 100.93, 'PONT STREET'],
    [13.85, 100.93, 'PONT STREET'],
  ]) {
    cyl(x, 1.46, z, 0.091, 2.91, iron)
    box(x, 2.58, z, 2.15, 0.42, 0.088, iron)
    for (const s of [-1, 1])
      sign(name + '   SW1X', x, 2.58, z + s * 0.053, 2.07, 0.35, '#fffaf1', '#232526', s < 0 ? pi : 0)
  }
}
