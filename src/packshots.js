import * as T from 'three'
import { shots } from './shots.js'
import images from './shotImages.js'
import { compactImage, mobile } from './mobile.js'

// Real packs for the grocery shelves. The outline in each photograph gives the shape: bottles, jars
// and tubs are turned, bags are puffed up and cartons keep square corners.
export const shotProducts = shots.map(([key, name, price, edge, shape, w, h, d]) => [name, price, edge, null, 'model', w, h, d, { model: key, turn: 0, shape }])
export const shotIndex = new Map(shots.map(([key], i) => [key, i]))

const gloss = { box: 0.62, pouch: 0.36, roll: 0.36, round: 0.42, jar: 0.24, bottle: 0.3 }

function carton() {
  const g = new T.BoxGeometry(1, 1, 1)
  const uv = g.attributes.uv
  // Faces run +x, -x, +y, -y, +z, -z. The sides pick up the colour at the edge of the front.
  for (let i = 0; i < 16; i++) {
    const face = i >> 2
    if (face === 0) uv.setX(i, 0.992)
    if (face === 1) uv.setX(i, 0.008)
    if (face === 2) uv.setY(i, 0.992)
    if (face === 3) uv.setY(i, 0.008)
  }
  return g
}

// Stock behind the first facing uses every other row of the outline.
function shell(shape, outline, low) {
  const prof = low ? outline.filter((_, i) => (i >> 1) % 2 === 0) : outline
  const rows = prof.length / 2 - 1
  const turned = shape === 'round' || shape === 'jar' || shape === 'bottle'
  const cols = low ? (turned ? 6 : 4) : turned ? (mobile ? 8 : 12) : mobile ? 6 : 8
  const position = [],
    uvs = [],
    index = []
  for (const face of [1, -1]) {
    const start = position.length / 3
    for (let i = 0; i <= rows; i++) {
      const v = i / rows,
        l = prof[i * 2],
        r = prof[i * 2 + 1],
        mid = (l + r) / 2,
        half = Math.max(0.002, (r - l) / 2)
      const t = 2 * v - 1
      for (let j = 0; j <= cols; j++) {
        const a = (j / cols - 0.5) * Math.PI
        let s, z
        if (turned) {
          s = Math.sin(a)
          z = Math.cos(a) * half
        } else if (shape === 'roll') {
          s = 2 * (j / cols) - 1
          z = 0.5 * Math.sqrt(Math.max(0, 1 - t * t * 0.96)) * Math.min(1, (1 - Math.abs(s)) * 5) ** 0.5
        } else {
          s = 2 * (j / cols) - 1
          z = 0.5 * (1 - Math.abs(s) ** 2.6) ** 0.62 * (1 - Math.abs(t) ** 3.2) ** 0.62
          z *= 1 + 0.07 * Math.sin(s * 7 + t * 9) * (1 - Math.abs(t))
        }
        const x = mid + s * half
        position.push(x - 0.5, 0.5 - v, face * (z + (turned ? 0 : 0.006)))
        // The print reads the right way round on the back too.
        const across = face > 0 ? x : l + r - x
        uvs.push(Math.min(0.995, Math.max(0.005, across)), Math.min(0.996, Math.max(0.004, 1 - v)))
        if (i < rows && j < cols) {
          const k = start + i * (cols + 1) + j,
            n = k + cols + 1
          if (face > 0) index.push(k, n, k + 1, k + 1, n, n + 1)
          else index.push(k, k + 1, n, k + 1, n + 1, n)
        }
      }
    }
  }
  if (turned) {
    // Close the top and the base.
    const side = position.length / 6
    for (const i of [0, rows]) {
      const c = position.length / 3
      position.push((prof[i * 2] + prof[i * 2 + 1]) / 2 - 0.5, 0.5 - i / rows, 0)
      uvs.push(0.5, i ? 0.006 : 0.994)
      for (const f of [0, 1])
        for (let j = 0; j < cols; j++) {
          const k = f * side + i * (cols + 1) + j
          if ((f === 0) === (i === 0)) index.push(c, k, k + 1)
          else index.push(c, k + 1, k)
        }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  if (turned) {
    // The front and back halves meet without a crease.
    const n = g.attributes.normal,
      half = (rows + 1) * (cols + 1)
    for (let i = 0; i <= rows; i++)
      for (const j of [0, cols]) {
        const a = i * (cols + 1) + j
        for (const k of [a, a + half]) n.setXYZ(k, j ? 1 : -1, 0, 0)
      }
  }
  return g
}

// The printed lip of a shelf tray shows the band of the pack that carries the name.
function lip(shape, w, h) {
  const g = new T.PlaneGeometry(1, 1),
    uv = g.attributes.uv
  const tall = Math.min(0.34, (0.2 * w) / h),
    at = shape === 'pouch' ? 0.68 : 0.6
  for (let i = 0; i < 4; i++) {
    uv.setX(i, 0.06 + 0.88 * uv.getX(i))
    uv.setY(i, at - tall / 2 + tall * uv.getY(i))
  }
  return g
}

export async function loadShots(shapes) {
  const box = carton()
  await Promise.all(
    shots.map(async ([key, , , , shape, w, h, , prof]) => {
      const image = new Image()
      image.src = images[key]
      await image.decode()
      const map = new T.Texture(mobile ? compactImage(image, 192) : image)
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 4
      map.needsUpdate = true
      const material = new T.MeshStandardMaterial({ map, roughness: gloss[shape] })
      shapes.set(key, { geometry: shape === 'box' ? box : shell(shape, prof), far: shape === 'box' ? box : shell(shape, prof, true), material, lip: lip(shape, w, h) })
    }),
  )
}
