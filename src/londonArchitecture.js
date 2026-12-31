import * as T from 'three'

// Work in metres along a facade, with positive depth towards the street.
// Reuse the district's instancing buckets for the repeating stonework.
export function architecture(box, material, ball, trim, metal, bulb, data, lit) {
  const glass = material(0x23343f),
    stone = material(0xb99872),
    ochre = material(0xbb7547),
    bronze = material(0x594833),
    slate = material(0x47515b),
    cream = material(0xe0d8c7),
    red = material(0x914f37)
  glass.emissive.set(0x564030)
  lit.push(glass)
  const arch = new T.CylinderGeometry(0.5, 0.5, 1, 24).rotateX(Math.PI / 2)
  const fan = new T.CircleGeometry(0.5, 24, 0, Math.PI)
  const drum = new T.CylinderGeometry(0.5, 0.5, 1, 64)
  const roof = new T.ConeGeometry(0.707, 1, 4).rotateY(Math.PI / 4)
  const peak = new T.CylinderGeometry(0.5, 0.5, 1, 3).rotateX(-Math.PI / 2)
  const curve = new T.TorusGeometry(0.5, 0.025, 6, 32, Math.PI)
  function wall(x, z, a) {
    function at(r, y, d, w, h, t, m, g) {
      box(x + r * Math.cos(a) + d * Math.sin(a), y, z - r * Math.sin(a) + d * Math.cos(a), w, h, t, m, a, g)
    }
    function bay(r, y, d, w, h, colour = trim) {
      at(r, y + h / 2, d, w, h, 0.11, glass)
      at(r, y + h, d, w, w, 0.11, glass, fan)
      at(r, y + h, d + 0.09, w, w, 1, colour, curve)
      at(r, y + h, d + 0.09, w, 0.09, 0.1, colour)
      at(r, y + h / 2 + w / 4, d + 0.09, 0.09, h + w / 2, 0.1, colour)
      for (const j of [-1, 1]) at(r + (j * w) / 2, y + h / 2, d + 0.1, 0.17, h, 0.23, colour)
    }
    return { at, bay }
  }
  // Cromwell Road. Paired towers with recessed, striped terracotta arches.
  {
    const { at, bay } = wall(438.8, 981.65, 0.156)
    at(0, 13, 0.25, 32, 26, 0.54, stone)
    at(0, 26, 0.39, 18, 12, 0.72, stone, peak)
    at(0, 26, 0.83, 15, 10, 0.12, trim, peak)
    for (const y of [1, 8, 14.9, 20.3, 24]) at(0, y, 0.63, 32.3, 0.35, 0.61, trim)
    for (let i = -2; i <= 2; i++) bay(i * 2.85, 16, 0.82, 2, 2.56)
    for (let i = -1; i <= 1; i++) bay(i * 2.95, 21, 0.82, 2, 2.75 - Math.abs(i))
    for (const j of [-1, 1]) {
      const r = j * 11.65
      at(r, 16, 0.82, 8.2, 32, 1.48, stone)
      at(r, 36, -2.5, 8.5, 9, 8.5, slate, roof)
      for (const y of [7, 15, 21, 29, 31.75]) at(r, y, 1.56, 8.6, 0.53, 0.78, trim)
      for (const i of [-1, 0, 1]) {
        bay(r + i * 2.15, 22, 1.67, 1.46, 5.4)
        bay(r + i * 2.15, 16, 1.67, 1.48, 2.9)
      }
      for (let k = 0; k < 8; k++) at(r, 1.6 + k * 1.6, 1.58, 8.25, 0.24, 0.1, slate)
      bay(r, 3, 1.76, 3.54, 7.65)
      for (const i of [-1, 1]) at(r + 3.72 * i, 33, 1.35, 0.53, 4, 0.53, trim)
    }
    at(0, 3.7, 0.85, 13, 7.4, 0.3, glass)
    at(0, 7.4, 0.84, 13, 13, 0.3, glass, fan)
    for (let i = 0; i < 8; i++) {
      const w = 13.65 - i * 0.73,
        m = i % 2 ? material(0x958675) : trim
      at(0, 7.4, 1.75 - i * 0.077, w, w, 4, m, curve)
      for (const j of [-1, 1]) at((j * w) / 2, 3.7, 1.75 - i * 0.077, 0.43, 7.4, 0.43, m)
    }
    for (const j of [-1, 1]) bay(j * 1.93, 0, 1.15, 3.44, 4.85)
    for (const [x, z, a, w] of [
      [386.85, 981.65, 0.149, 70],
      [488.45, 966.3, 0.1441, 70],
      [563.1, 940.05, -0.038, 51],
    ]) {
      const wing = wall(x, z, a)
      wing.at(0, 12, 0.19, w, 24, 0.4, stone)
      for (const y of [2, 9, 16, 23]) wing.at(0, y, 0.46, w, 0.4, 0.4, trim)
      const count = Math.floor(w / 3.8)
      for (let i = 0; i < count; i++)
        for (const y of [3, 10, 17]) wing.bay(((i + 0.5) / count - 0.5) * w, y, 0.52, 2.37, 3.55)
    }
  }
  // Exhibition Road galleries and the glazed Imperial College entrance.
  {
    const { at } = wall(586.9, 798.05, 1.716)
    at(0, 16, 0.2, 68, 32, 0.46, cream)
    for (let y = 0.3; y < 7; y += 0.65) at(0, y, 0.44, 68, 0.045, 0.1, stone)
    for (let i = -7; i <= 7; i++) {
      const r = i * 4.1
      at(r, 3, 0.51, 2.64, 5, 0.2, glass)
      for (const y of [11.8, 20.2]) {
        at(r, y, 0.58, 3.33, 7.52, 0.27, glass)
        for (let j = -2; j <= 2; j++) at(r + j * 0.57, y, 0.78, 0.061, 7.45, 0.13, metal)
        for (const k of [-2, 0, 2]) at(r, y + k, 0.79, 3.44, 0.08, 0.15, metal)
      }
    }
    for (let i = -8; i < 8; i++) {
      const r = (i + 0.5) * 4.1
      at(r, 16.5, 0.91, 1.12, 19, 1.19, trim)
      for (const y of [7.5, 25.5]) at(r, y, 1, 1.56, 0.75, 1.42, cream)
    }
    for (const y of [6.8, 26.2, 27, 31.6]) at(0, y, 1, 68, 0.58, 2.18, trim)
    for (let i = -50; i <= 50; i++) at(i * 0.65, 25.75, 1.8, 0.3, 0.46, 0.32, cream)
    for (const j of [-1, 1]) at(j * 6.15, 31, 1.5, 0.095, 11, 0.095, metal)
  }
  for (const [x, z, w] of [
    [562.7, 627.4, 18],
    [558.5, 599.5, 38],
  ]) {
    const { at } = wall(x, z, 1.72)
    at(0, 11, 0.23, w, 22, 0.48, glass)
    at(0, 12, 0.58, w * 0.85, 13, 0.61, material(0x355f5d))
    for (let i = 0; i < 36; i++) at(0, 6 + i * 0.35, 0.95, w * 0.85, 0.088, 0.16, material(0x789893))
    for (let r = -w / 2; r <= w / 2; r += 4.5) {
      at(r, 11, 1.37, 0.22, 22, 0.22, cream)
      at(r, 22, 0, 0.16, 0.22, 3, cream)
    }
    at(0, 22, 1.41, w, 0.32, 0.32, cream)
  }
  // The Hall's tiled frieze, arcades and concentric parapets.
  for (const [y, w, h, m] of [
    [22.5, 80, 5, ochre],
    [25.3, 81, 0.6, trim],
    [27, 79, 2.85, bronze],
    [28.6, 80, 0.52, trim],
    [30, 69, 2.7, red],
    [31.5, 70, 0.32, bronze],
  ]) {
    box(354, y, 417, w, h, w * 1.09, m, 0, drum)
  }
  box(354, 30.6, 417, 63, 16.6, 69, slate, 0, ball)
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI) / 36
    const { at, bay } = wall(354 + 39.4 * Math.sin(a), 417 + 43.2 * Math.cos(a), a)
    at(0, 11, 0, 3.84, 22, 1.5, red)
    bay(0, 13, 1, 2.3, 5.25, trim)
    bay(0, 2, 1, 2, 5.7, stone)
    at(0, 11, 1, 3.9, 0.47, 0.73, trim)
    at(0, 21.3, 1, 3.92, 0.63, 0.79, trim)
    at(0, 26.9, 0.24, 1.8, 1.63, 0.42, ochre, arch)
    at(0, 24, 0.86, 2.8, 0.12, 0.15, bulb)
  }
  const entry = wall(346.35, 367.65, -2.986)
  entry.at(0, 10, 0.2, 14, 20, 0.44, red)
  entry.bay(0, 0, 0.62, 10, 6, stone)
  for (const r of [-4, 0, 4]) entry.bay(r, 14, 0.64, 2.5, 3)
  for (const y of [12.6, 19.4]) entry.at(0, y, 0.55, 15, 0.62, 1.3, trim)
  // Harrods. Projecting bays and a band of shallow glazed arches above the awnings.
  for (const [name, x, z, a, w] of data.shops) {
    if (name !== 'Harrods') continue
    const { at, bay } = wall(x, z, a)
    const n = Math.round(w / 5),
      span = w / n
    at(0, 15, 0.16, w, 23, 0.35, stone)
    for (let i = 0; i < n; i++) {
      const r = (i + 0.5 - n / 2) * span
      bay(r, 3.91, 0.43, span * 0.92, 1.35, bronze)
      for (const j of [-1, 1]) {
        for (const y of [9.8, 14.3, 18.8]) at(r + j * 0.87, y, 0.43, 1.46, 3.37, 0.22, glass)
        at(r + j * 1.77, 14.29, 0.64, 0.28, 13, 0.51, trim)
      }
      bay(r, 21.5, 0.45, 3.22, 2.6, trim)
      for (const y of [8, 12.6, 17, 21.2]) at(r, y, 0.65, 3.92, 0.29, 0.94, trim)
      for (let j = -4; j <= 4; j++) at(r + (j * span) / 9, 7.81, 1.09, 0.117, 0.117, 0.1, bulb)
    }
    for (const y of [3.64, 7.6, 26.6]) at(0, y, 0.72, w, 0.36, 1.25, bronze)
    if (w === 24) {
      at(0, 27.2, -2.9, 14, 14, 8, stone, arch)
      at(0, 28, 1.34, 5.4, 5.4, 0.31, trim, arch)
      at(0, 28, 1.54, 4.67, 4.67, 0.16, bronze, arch)
      for (const j of [-1, 1]) at(j * 6.1, 27, 0.68, 0.76, 7, 0.84, trim)
    }
  }

  // Queen's Tower and the stone entrance on Prince Consort Road
  for (let side = 0; side < 4; side++) {
    const a = 0.139 + (side * Math.PI) / 2
    const { at, bay } = wall(397.16 + 7.5 * Math.sin(a), 712.2 + 7.5 * Math.cos(a), a)
    at(0, 34, 0.15, 15, 68, 0.39, cream)
    for (const y of [8, 12, 29, 45, 53, 60, 67]) at(0, y, 0.39, 15.7, 0.46, 0.73, stone)
    for (const r of [-7, -4.8, 4.8, 7]) at(r, 35, 0.44, 0.72, 67, 0.48, trim)
    for (const y of [10, 46, 54]) bay(0, y, 0.52, 1.9, 3.4, stone)
    bay(0, 61, 0.58, 4.45, 3.12, stone)
    for (const j of [-1, 1]) at(j * 6.75, 69, 0.2, 1.55, 6, 1.55, trim)
  }
  box(397.16, 70, 712.2, 14, 15, 14, material(0x598371), 0, ball)
  box(397.16, 78, 712.2, 3.6, 4, 3.6, bronze, 0, drum)
  box(397.16, 80.3, 712.2, 4, 4, 4, material(0x598371), 0, ball)
  {
    const { at, bay } = wall(477.2, 547.95, -2.9901)
    at(0, 13, 0.2, 139.8, 26, 0.45, cream)
    for (const y of [0.55, 7.1, 13, 22, 25.8]) at(0, y, 0.61, 140, 0.53, 1.2, trim)
    for (let r = -64; r <= 64; r += 4) {
      if (Math.abs(r) < 7) continue
      for (const y of [4, 10, 16, 20]) at(r, y, 0.47, 2.17, 3.32, 0.21, glass)
      at(r + 1.86, 13, 0.64, 0.71, 20, 0.7, trim)
    }
    bay(0, 0, 0.93, 11, 13, stone)
    for (const j of [-1, 1]) {
      at(j * 7, 11, 1, 1.56, 22, 1.53, trim)
      at(j * 7, 3, 1.46, 4, 6, 2.31, stone)
    }
  }
  // Red brick hotels and department store bays around Knightsbridge station.
  for (const [x, z, a, w, h] of [
    [1548.05, 275.4, 0.3026, 24.8, 35],
    [1565.5, 271.4, 0.316, 11, 35],
    [1577.15, 265.9, 0.32, 14, 35],
    [1551.9, 331.7, -1.33, 39.7, 26],
    [1573.45, 297.1, -2.734, 54.55, 26],
  ]) {
    const { at, bay } = wall(x, z, a)
    at(0, h / 2, 0.18, w, h, 0.4, red)
    const n = Math.round(w / 4.6)
    for (let i = 0; i < n; i++) {
      const r = ((i + 0.5) / n - 0.5) * w,
        project = i === 0 || i === n - 1
      const depth = project ? 1.31 : 0.56
      at(r, 1.83, depth, 3.81, 3.64, 0.15, glass)
      at(r, 1.84, depth + 0.12, 0.09, 3.62, 0.13, bronze)
      at(r, 2.87, depth + 0.12, 3.81, 0.12, 0.14, bronze)
      at(r, 3.36, depth + 0.28, 3.92, 0.21, 0.81, metal)
      at(r, 3.19, depth + 0.56, 2.87, 0.065, 0.06, bulb)
      if (project) at(r, h / 2, 0.53, 4, h, 1.29, red)
      for (let y = 5; y < h - 3; y += 4.2) {
        const d = project ? 1.27 : 0.49
        bay(r, y, d, 2.37, 2.44, trim)
        at(r, y - 0.23, d, 3.52, 0.26, 0.68, cream)
      }
      if (project && h === 35) at(r, h + 2, 0.26, 5, 8, 5, slate, roof)
    }
    for (const y of [4.21, 12.78, h - 1]) at(0, y, 0.83, w, 0.48, 1.28, cream)
  }
  // Street-level station entrances. The existing roundels mark the interaction points.
  for (const [x, z, a, south] of [
    [1385.54, 506.88, -0.69, false],
    [596.46, 1191.81, -0.286, true],
  ]) {
    const { at, bay } = wall(x, z, a)
    at(0, 3.37, 0.32, 12, 6.74, 0.67, trim)
    at(0, 2.41, 0.74, 11, 4.82, 0.22, metal)
    for (const r of [-5.43, -1.88, 1.88, 5.43]) at(r, 2.72, 0.86, 0.43, 5.44, 0.61, cream)
    for (const r of [-3.6, 3.6]) {
      at(r, 2, 0.91, 2.92, 3.91, 0.16, glass)
      for (const j of [-1, 0, 1]) at(r + j * 0.81, 2, 1.04, 0.058, 3.9, 0.12, bronze)
    }
    at(0, 2.21, 0.97, 3.26, 4.42, 0.23, material(0x141b20))
    for (const r of [-1.43, 1.43]) {
      at(r, 2.14, 1.16, 0.14, 4.27, 0.11, bronze)
      at(r, 3.62, 1.24, 0.18, 0.61, 0.16, bulb)
    }
    for (let i = 0; i < 6; i++)
      at(0, 0.12 + i * 0.105, 1.21 - i * 0.018, 3.16 - i * 0.31, 0.046, 0.046, slate)
    if (!south) {
      bay(0, 5.12, 0.57, 10, 2.3, trim)
      at(0, 4.66, 1.31, 11.8, 0.62, 2.53, material(0x132a75))
    } else at(0, 6.79, 0.83, 12.76, 0.53, 1.6, cream)
  }
}
