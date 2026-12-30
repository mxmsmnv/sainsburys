import * as T from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { parkedCycles } from './bike.js'
import brand from '../assets/s-logo.svg'
export function frontage({ furniture, scene, box, sign, cyl, solid, light, orb, contact, plant }) {
  const graphite = 0x292c2e,
    metal = 0x848a89,
    brick = 0xae6849
  const logo = new SVGLoader().parse(brand)
  const shapes = logo.paths.flatMap((path) => SVGLoader.createShapes(path))
  const geo = new T.ExtrudeGeometry(shapes, {
    depth: 4,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.24,
    bevelThickness: 0.29,
    curveSegments: 8,
  })
  geo.center()
  const letters = new T.Mesh(geo, [
    new T.MeshStandardMaterial({ color: 0xf86b09, emissive: 0x9e2901, emissiveIntensity: 0.52 }),
    new T.MeshStandardMaterial({ color: 0xb34106 }),
  ])
  letters.scale.set(0.0325, -0.0325, 0.043)
  letters.position.set(0, 5.39, 1.06)
  letters.castShadow = true
  scene.add(letters)
  const clad = 0xe9e6df,
    joint = 0xa9a7a1,
    glow = light(0xffb066),
    amber = light(0xff7a12)
  // Pale rainscreen panels either side of the sign, with open joints.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++)
        box(s * (6.45 + i * 1.09), 4.6 + j * 1.13, 0.375, 1.072, 1.112, 0.07, clad)
    box(s * 7.54, 5.16, 0.34, 3.3, 2.4, 0.04, joint)
    box(s * 7.6, 6.36, 0.3, 3.24, 0.09, 0.42, graphite)
  }
  // Projecting entrance portal carries the illuminated name.
  box(0, 5.38, 0.52, 11.52, 2.62, 0.8, graphite)
  for (let i = -5; i <= 5; i++) box(i * 1.04, 5.38, 0.925, 0.012, 2.3, 0.008, 0x1b1e20)
  box(0, 5.38, 0.924, 11.3, 0.012, 0.008, 0x1b1e20)
  for (const s of [-1, 1]) {
    box(s * 5.8, 5.38, 0.6, 0.13, 2.76, 1.0, 0xf06c00)
    box(s * 5.725, 5.38, 0.99, 0.02, 2.5, 0.03, glow)
  }
  box(0, 6.72, 0.6, 11.73, 0.13, 1.0, 0xf06c00)
  box(0, 6.643, 0.99, 11.42, 0.02, 0.03, glow)
  box(0, 4.09, 0.62, 11.52, 0.05, 0.94, graphite)
  // Opening hours on the left, balanced by the Argos panel on the right.
  sign('Knightsbridge', -7.66, 5.62, 0.415, 2.6, 0.5, null, '#33383b', 0, 'bold', 0.82)
  sign('Open 7am – 11pm', -7.66, 4.96, 0.415, 2.5, 0.3, null, '#c95500', 0, 'bold', 0.8)
  box(0, 6.46, -0.1, 24.42, 0.13, 0.62, graphite)
  // Glass canopy edge, slatted timber soffit and recessed downlights.
  box(0, 3.89, 3.13, 18.9, 0.25, 0.1, graphite)
  box(0, 3.8, 3.186, 18.86, 0.022, 0.014, amber)
  for (const s of [-1, 1]) box(s * 9.4, 3.89, 1.6, 0.1, 0.25, 3.14, graphite)
  for (let j = 0; j < 19; j++) box(0, 3.668, 0.36 + j * 0.146, 18.5, 0.024, 0.118, j % 2 ? 0xb17244 : 0xb97a49)
  for (let n = -6; n <= 6; n++)
    for (let j = 0; j < 2; j++) {
      cyl(n * 1.445, 3.655, 0.98 + j * 1.36, 0.17, 0.024, graphite)
      cyl(n * 1.445, 3.645, 0.98 + j * 1.36, 0.128, 0.014, light(0xfff4d6))
    }
  for (const s of [-1, 1]) {
    const x = s * 10.64
    box(x, 3.18, 0.02, 3.08, 6.34, 0.63, brick)
    solid(x, 0.06, 3.18, 0.72, 6.34)
    solid(x, 0.39, 1.84, 0.18, 0.87)
    // Brick wing: stone plinth, soldier course, coping and a tall display window.
    box(x, 0.26, 0.335, 3.14, 0.52, 0.09, 0xcac4b9)
    box(x, 0.535, 0.35, 3.18, 0.045, 0.13, 0xb9b4aa)
    box(x, 4.06, 0.352, 3.1, 0.07, 0.07, 0xcac4b9)
    box(x, 6.32, 0.13, 3.3, 0.17, 0.98, 0xcac4b9)
    for (let j = 0; j < 14; j++) box(x + (j - 6.5) * 0.222, 6.08, 0.345, 0.17, 0.27, 0.05, 0x945336)
    box(x, 2.3, 0.342, 1.72, 2.86, 0.08, graphite)
    for (const k of [-1, 1]) {
      box(x + k * 0.41, 2.3, 0.386, 0.74, 2.66, 0.018, 0x31454e)
      box(x + k * 0.41, 2.98, 0.397, 0.7, 1.24, 0.004, 0x5b7681)
    }
    box(x, 2.3, 0.4, 0.045, 2.66, 0.026, metal)
    box(x, 1.55, 0.4, 1.58, 0.036, 0.026, metal)
    box(x, 0.84, 0.39, 1.84, 0.055, 0.18, 0xcac4b9)
    box(x, 5.06, 0.345, 1.72, 0.94, 0.05, graphite)
    for (let j = 0; j < 9; j++) box(x + (j - 4) * 0.18, 5.06, 0.39, 0.075, 0.86, 0.06, 0xb17244)
    box(s * 9.17, 3.2, 0.34, 0.09, 6.2, 0.2, graphite)
    box(s * 12.14, 3.21, -11.9, 0.25, 6.39, 24.59, brick)
    solid(s * 12.078, -11.9, 0.375, 24.59, 6.39)
    box(s * 12.14, 6.413, -11.94, 0.39, 0.148, 24.74, graphite)
    for (let k = 0; k < 5; k++) {
      const u = s * (1.72 + 1.84 * k)
      box(u, 1.98, 0.153, 0.058, 3.96, 0.11, metal)
      box(u, 0.17, 0.18, 0.114, 0.34, 0.11, graphite)
    }
    for (const z of [0.55, 2.72]) {
      box(s * 3.18, 0.05, z, 0.3, 0.1, 0.3, metal)
      box(s * 3.18, 0.62, z, 0.215, 0.07, 0.225, 0xf06c00)
      box(s * 3.18, 3.6, z, 0.34, 0.08, 0.36, graphite)
    }
    box(s * 5.4, 0.201, 0.25, 7.38, 0.19, 0.312, metal)
    solid(s * 5.4, 0.25, 7.38, 0.312, 0.296)
    for (const k of [-1, 1]) {
      box(x + k * 1.21, 3.3, 0.42, 0.13, 0.46, 0.17, graphite)
      for (const e of [-1, 1]) box(x + k * 1.21, 3.3 + e * 0.236, 0.43, 0.09, 0.012, 0.11, light(0xffe3b0))
    }
    // Timber benches, steel hoops and planted edges leave the trolley path open.
    const bx = s * 7.41
    furniture.bench(bx, 0, 5.56, 1, 2.08)
    solid(bx, 5.54, 2.12, 0.61, 1)
    const stands = Array.from({ length: 4 }, (_, j) => s * (11.55 + j * 0.57))
    for (const u of stands) {
      for (const z of [2.06, 3.35]) cyl(u, 0.449, z, 0.057, 0.9, metal)
      box(u, 0.906, 2.705, 0.057, 0.057, 1.353, metal)
      solid(u, 2.71, 0.064, 1.37, 0.91)
    }
    if (s > 0) parkedCycles(scene, stands, solid, contact)
    const tx = s * 10.51
    box(tx, 0.234, 6.69, 3.16, 0.485, 2.24, 0xcac4b9)
    box(tx, 0.481, 6.69, 2.975, 0.037, 2.062, 0x443424)
    solid(tx, 6.69, 3.16, 2.24, 0.6)
    furniture.bed(tx, 0.5, 6.69, 2.78, 1.8, 26)
    plant(scene, tx, 6.69, s < 0 ? 0 : 2, 1.05, 0.49)
    contact(tx, 0.009, 6.69, 5.35, 4.62)
    for (let j = 0; j < 5; j++) {
      const offset = 14.65 + (j % 2)
      plant(scene, s * offset, -18 + j * 4.52, j % 3, 0.94 + 0.12 * (j % 3), 0, offset - 12.11)
    }
  }
}
