import * as T from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import brand from '../assets/s-logo.svg'
export function frontage({ furniture, scene, box, sign, cyl, solid, light, orb, contact, plant }) {
  const white = 0xecebe6,
    graphite = 0x292c2e,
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
  letters.scale.set(0.033, -0.033, 0.043)
  letters.position.set(-1.36, 5.23, 0.565)
  letters.castShadow = true
  scene.add(letters)
  for (let i = -4; i <= 4; i++) {
    box(i * 2.036, 5.17, 0.36, 2.036, 2.466, 0.071, 0x945336)
    box(i * 2.036, 4.02, 0.419, 2.027, 0.034, 0.064, metal)
  }
  box(0, 6.46, 0.12, 24.42, 0.13, 0.98, graphite)
  box(0, 6.361, 0.46, 24.28, 0.069, 0.33, metal)
  box(0, 3.895, 3.117, 18.68, 0.227, 0.14, graphite)
  box(0, 3.872, 3.194, 18.56, 0.046, 0.012, light(0xffa64a))
  for (let n = -6; n <= 6; n++) {
    box(n * 1.445, 3.652, 1.66, 0.058, 0.083, 2.966, metal)
    for (let j = 0; j < 2; j++) {
      cyl(n * 1.445 + 0.46, 3.661, 1.03 + j * 1.324, 0.164, 0.038, graphite)
      cyl(n * 1.445 + 0.46, 3.633, 1.03 + j * 1.324, 0.124, 0.016, light(0xfff7dc))
    }
  }
  for (const s of [-1, 1]) {
    const x = s * 10.64
    box(x, 3.18, 0.02, 3.08, 6.34, 0.63, brick)
    box(x, 0.195, 0.319, 3.15, 0.39, 0.124, graphite)
    for (let j = 0; j < 4; j++) {
      const u = s * (9.21 + 0.129 * j)
      box(u, 3.32, 0.394, 0.086, 5.94, 0.193, 0xb17244)
    }
    box(s * 12.14, 3.21, -11.9, 0.25, 6.39, 24.59, brick)
    box(s * 12.14, 6.413, -11.94, 0.39, 0.148, 24.74, graphite)
    for (let k = 0; k < 5; k++) {
      const u = s * (1.72 + 1.84 * k)
      box(u, 1.98, 0.153, 0.058, 3.96, 0.11, metal)
      box(u, 0.17, 0.18, 0.114, 0.34, 0.11, graphite)
    }
    for (const z of [0.55, 2.72]) {
      box(s * 3.18, 0.38, z, 0.258, 0.76, 0.252, metal)
      box(s * 3.18, 3.56, z, 0.315, 0.19, 0.328, graphite)
    }
    box(s * 5.4, 0.201, 0.25, 7.38, 0.19, 0.312, metal)
    box(s * 11.49, 3.3, 0.42, 0.18, 0.458, 0.183, graphite)
    box(s * 11.49, 3.31, 0.52, 0.123, 0.265, 0.052, light(0xffefd1))
    // Timber benches, steel hoops and planted edges leave the trolley path open.
    const bx = s * 7.41
    furniture.bench(bx, 0, 5.56, 1, 2.08)
    solid(bx, 5.54, 2.12, 0.61, 1)
    for (let j = 0; j < 4; j++) {
      const u = s * (11.55 + j * 0.57)
      for (const z of [2.06, 3.35]) cyl(u, 0.449, z, 0.057, 0.9, metal)
      box(u, 0.906, 2.705, 0.057, 0.057, 1.353, metal)
      solid(u, 2.71, 0.064, 1.37, 0.91)
    }
    const tx = s * 10.51
    box(tx, 0.234, 6.69, 3.16, 0.485, 2.24, 0xcac4b9)
    box(tx, 0.481, 6.69, 2.975, 0.037, 2.062, 0x443424)
    solid(tx, 6.69, 3.16, 2.24, 0.6)
    furniture.bed(tx, 0.5, 6.69, 2.78, 1.8, 148)
    plant(scene, tx, 6.69, s < 0 ? 0 : 2, 1.05, 0.49)
    contact(tx, 0.009, 6.69, 5.35, 4.62)
    for (let j = 0; j < 5; j++) {
      const offset = 14.65 + (j % 2)
      plant(scene, s * offset, -18 + j * 4.52, j % 3, 0.94 + 0.12 * (j % 3), 0, offset - 12.11)
    }
  }
}
