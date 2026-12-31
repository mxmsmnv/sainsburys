import * as T from 'three'
import { facades, services } from './londonPlaces.js'

// Architectural details are hand modelled in the local axes of each OSM wall.
export function landmarks(box, material, ball, trim, metal, bulb) {
  const stone = material(0xc7b392),
    slate = material(0x435362),
    oak = material(0x54362a),
    glass = material(0x283744),
    copper = material(0x537c76)
  const diamond = new T.BoxGeometry().rotateZ(Math.PI / 4)
  const round = new T.CylinderGeometry(0.5, 0.5, 1, 24)
  const spire = new T.ConeGeometry(0.5, 1, 8)
  const arch = new T.CylinderGeometry(0.5, 0.5, 1, 32).rotateX(Math.PI / 2)
  const gable = new T.CylinderGeometry(0.5, 0.5, 1, 3).rotateX(-Math.PI / 2)
  for (const [name, x, z, a, w, type] of [...facades, ...services]) {
    const at = (r, y, d, width, height, depth, m, geo) =>
      box(
        x + r * Math.cos(a) + d * Math.sin(a),
        y,
        z - r * Math.sin(a) + d * Math.cos(a),
        width,
        height,
        depth,
        m,
        a,
        geo,
      )
    function cross(r, y, d, size, m) {
      at(r, y, d, size * 0.13, size, 0.14, m)
      at(r, y + size * 0.16, d, size * 0.68, size * 0.12, 0.15, m)
    }
    function archway(r, y, d, width, height, m) {
      at(r, y + height / 2, d, width, height, 0.15, m)
      at(r, y + height, d, width, width, 0.15, m, arch)
      at(r, y + height, d + 0.09, width, 0.09, 0.06, stone)
      at(r, y + height * 0.55, d + 0.09, 0.07, height * 1.1, 0.06, stone)
    }
    if (!type) {
      const colour = material(
        /Pharmacy|Waitrose/.test(name) ? 0x147852 : /Post/.test(name) ? 0xbd2337 : 0x254365,
      )
      at(0, 2.63, 0.52, w, 0.15, 0.88, colour)
      for (const j of [-1, 1]) {
        at(j * (w / 2 - 0.05), 1.25, 0.28, 0.17, 2.5, 0.23, colour)
        at(j * w * 0.37, 2.52, 0.75, 0.52, 0.04, 0.16, bulb)
      }
      if (name.includes('Pharmacy')) {
        at(1.7, 3.83, 0.45, 0.32, 1, 0.24, colour)
        at(1.7, 3.83, 0.45, 1, 0.32, 0.24, colour)
      }
      continue
    }
    if (type === 'Schools') {
      const n = Math.floor(w / 3.4)
      for (let i = -n; i <= n; i += 2) {
        const r = (i * w) / (2 * n + 2)
        if (Math.abs(r) > 2) {
          archway(r, 0.94, 0.29, 1.56, 1.42, glass)
          at(r, 0.89, 0.31, 1.94, 0.16, 0.53, trim)
        }
        for (let floor = 1; floor < 4; floor++) {
          const y = 1.92 + floor * 3.55
          at(r, y, 0.13, 1.7, 2.43, 0.21, trim)
          at(r, y, 0.26, 1.41, 2.16, 0.08, glass)
          at(r, y, 0.33, 0.07, 2.2, 0.07, trim)
          at(r, y + 0.24, 0.33, 1.47, 0.09, 0.07, trim)
          at(r, y - 1.18, 0.32, 1.93, 0.15, 0.47, trim)
        }
      }
      at(0, 1.35, 0.35, 3, 2.7, 0.4, trim)
      at(0, 1.32, 0.6, 2.32, 2.64, 0.12, material(0x134939))
      for (const side of [-1, 1]) {
        at(side * 0.54, 1.7, 0.7, 0.84, 1.4, 0.06, glass)
        at(side * 0.12, 1, 0.75, 0.048, 0.5, 0.07, bulb)
        at(side * 3.6, 0.92, 0.61, 3.6, 0.09, 0.09, metal)
        for (let i = 0; i <= 18; i++) at(side * (1.8 + i * 0.2), 0.54, 0.61, 0.04, 1.08, 0.04, metal)
      }
      at(0, 3.56, 0.63, 6.4, 0.19, 1.53, slate)
      continue
    }
    const pale = material(0xe5dcca)
    const flint = material(0x796957)
    const ring = new T.TorusGeometry(0.5, 0.038, 6, 32)
    if (name === 'Brompton Oratory') {
      // Low portico with a narrower central storey and flanking finials.
      at(0, 6, 0.32, w, 12, 0.71, pale)
      at(0, 17, 0.36, 19, 12, 0.81, pale)
      for (const r of [-13, -5, 0, 5, 13]) {
        at(r, 3.4, 0.75, 3.51, 6.8, 0.23, stone)
        at(r, 3.14, 0.93, 2.79, 6.28, 0.19, oak)
        at(r, 7, 1, 4, 0.45, 0.58, trim)
      }
      for (const r of [-16, -10, -8, -2.5, 2.5, 8, 10, 16]) {
        at(r, 5.4, 1.14, 1.27, 10.3, 1.27, trim, round)
        for (const y of [0.75, 10.3]) at(r, y, 1.13, 1.71, 1.21, 1.71, pale)
      }
      for (const y of [10.94, 11.97]) at(0, y, 1.02, 36.4, 0.66, 1.7, pale)
      archway(0, 13, 1, 4.29, 5.57, glass)
      for (const j of [-1, 1]) {
        for (const r of [4, 8.51]) at(j * r, 17, 1, 0.86, 10.12, 1.18, trim, round)
        at(6.36 * j, 17, 0.91, 2.16, 4.6, 0.28, stone)
        for (const r of [5.4, 9.14]) {
          at(j * r, 23.91, 0.68, 0.91, 2.24, 0.94, pale)
          at(j * r, 25.17, 0.68, 0.88, 1.3, 0.96, pale, ball)
        }
      }
      at(0, 22, 1, 21, 1, 1.45, trim)
      at(0, 23.8, 1.16, 23, 7.5, 1.38, pale, gable)
      at(0, 23.8, 1.92, 18, 5.18, 0.16, stone, gable)
      cross(0, 28.3, 1, 2.6, metal)
      at(0, 27, -54, 24, 12, 24, pale, round)
      at(0, 32.6, -54, 25, 0.84, 25, trim, round)
      at(0, 33, -54, 24, 22, 24, slate, ball)
      at(0, 44, -54, 4, 4, 4, stone, round)
      at(0, 46, -54, 4, 4, 4, slate, ball)
      cross(0, 49, -54, 3, metal)
      continue
    }
    if (name.includes('Saviour')) {
      // Patterned gable with four lancets and tracery above the west doors.
      at(0, 8, 0.24, w, 16, 0.57, stone)
      at(0, 16, 0.25, 15, 11, 0.58, stone, gable)
      const clay = material(0x994837)
      for (let i = -6; i <= 6; i++)
        for (let j = 0; j < 15 - Math.abs(i); j++) {
          if ((i + j) % 2 === 0) at(i * 0.93, 5 + j * 0.98, 0.56, 0.46, 0.46, 0.09, clay, diamond)
        }
      at(0, 2, 0.66, 6.2, 4, 0.41, trim)
      for (const j of [-1, 0, 1]) at(j * 1.62, 1.7, 0.91, 1.52, 3.41, 0.25, oak)
      for (const y of [4.31, 5.93, 15.77]) at(0, y, 0.67, w, 0.21, 0.39, pale)
      for (let i = -1.5; i <= 1.5; i++) archway(i * 1.4, 7, 0.8, 1.2, 4.66, glass)
      for (const j of [-1, 1]) {
        at(j * 5.65, 9, 0.72, 0.86, 18, 1.07, trim)
        at(j * 5.65, 19, 0.72, 0.98, 2, 0.98, stone, spire)
        at(j * 1.32, 13.25, 0.79, 2.43, 2.43, 0.23, glass, arch)
        at(j * 1.32, 13.25, 0.96, 2.17, 2.17, 2, trim, ring)
      }
      at(0, 14.8, 0.99, 1.41, 1.41, 2, trim, ring)
      cross(0, 22, 0.64, 1.87, metal)
      continue
    }
    if (name.startsWith('Saint')) {
      at(0, 10.8, 0.24, w, 21.6, 0.54, pale)
      at(0, 21.6, -14, 25, 12, 34, slate, gable)
      archway(2, 0, 0.65, 6.26, 13.2, stone)
      archway(2, 0, 0.83, 2.11, 11.81, glass)
      for (const r of [7, 9, -3]) archway(r, 2, 0.75, 0.82, 11, glass)
      at(-7, 15, -1.88, 6.75, 30, 6.6, pale)
      at(-7, 32, -1.88, 9, 7, 9, slate, spire)
      at(-7, 34, -1.88, 5, 4, 5, slate, ball)
      cross(-7, 37, -1.88, 2.7, metal)
      archway(-7, 25, 1.57, 1.68, 2.87, glass)
      at(-7, 25, 1.89, 2.07, 0.28, 0.86, stone)
      for (let j = 0; j < 5; j++) at(-7, 2 + j * 3.51, 1.57, 0.7, 1.65, 0.21, glass)
      continue
    }
    const r = 0,
      top = 25
    at(r, top / 2, -2.4, 6, top, 6, flint)
    for (const j of [-1, 1]) {
      at(j * 2.85, top / 2, 0.68, 0.67, top + 0.94, 0.62, stone)
      at(j * 2.85, top + 2, 0.68, 0.89, 3, 0.89, stone, spire)
      archway(j * 0.93, top - 5.7, 0.72, 1.35, 3.4, glass)
      for (let k = 0; k < 8; k++) at(j * 0.93, top - 5.4 + k * 0.39, 0.87, 1.36, 0.11, 0.13, slate)
    }
    for (let i = -2; i <= 2; i++) at(i * 1.26, top + 0.58, 0.59, 0.64, 0.77, 0.6, stone)
    archway(r, 0, 0.79, 2.42, 3.55, oak)
    archway(r, 6.4, 0.78, 2.55, 5.83, glass)
    at(r, 15, 0.8, 3.4, 3.4, 0.2, trim, arch)
    at(r, 15, 0.94, 2.98, 2.98, 0.14, slate, arch)
    for (let i = 0; i < 12; i++)
      at(
        r + 1.32 * Math.sin((i * Math.PI) / 6),
        15 + 1.32 * Math.cos((i * Math.PI) / 6),
        1.04,
        0.16,
        0.16,
        0.08,
        trim,
      )
    at(r, 15.51, 1.08, 0.11, 1.12, 0.06, trim)
    at(r + 0.39, 15, 1.08, 0.81, 0.11, 0.06, trim)
  }
}
