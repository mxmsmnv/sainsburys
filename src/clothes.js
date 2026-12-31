import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Clothes, shoes and bags for the dressing room. Hanging pieces have the neck at y = 0 and
// their width along x, so they pack along a rail that runs in z.
const pi = Math.PI
const smooth = T.MathUtils.smoothstep

// Closed loops stacked down the body. Folds deepen towards the hem.
function draped(rows, folds, depth, seed = 0, around = 44) {
  const pos = [],
    index = []
  const levels = []
  const curve = (k) => {
    const n = rows.length - 1,
      at = k * n,
      i = Math.min(n - 1, Math.floor(at)),
      f = at - i
    return rows[i].map((v, j) => v + (rows[i + 1][j] - v) * f)
  }
  const down = rows.length * 3
  for (let i = 0; i <= down; i++) levels.push(curve(i / down))
  const hem = levels[down]
  levels.push([hem[0] + 0.006, hem[1] * 0.86, hem[2] * 0.5])
  const long = -hem[0]
  levels.forEach(([y, w, d], i) => {
    for (let j = 0; j <= around; j++) {
      const a = (j / around) * pi * 2,
        c = Math.cos(a),
        s = Math.sin(a)
      const k = smooth(-y / long, 0.12, 1)
      const wave = Math.sin(c * folds + seed + 1.3 * Math.sin(-y * 3 + seed)) * depth * k
      const x = Math.sign(c) * Math.abs(c) ** 0.72 * w
      pos.push(x, y + 0.008 * Math.sin(c * 5 + seed) * k, Math.sign(s) * Math.abs(s) ** 0.8 * d + wave)
      if (i && j) {
        const q = i * (around + 1) + j,
          p = q - around - 1
        index.push(p - 1, p, q - 1, q - 1, p, q)
      }
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  return finish(g)
}
// Shared seams keep one normal, so loops close without a crease.
function finish(g) {
  g.computeVertexNormals()
  const p = g.attributes.position
  g.setAttribute('uv', new T.Float32BufferAttribute(Float32Array.from({ length: p.count * 2 }, (_, i) => (i % 2 ? p.getY(i >> 1) : p.getX(i >> 1))), 2))
  return g
}
function sleeve(side, length, r0, r1, out = 0.03) {
  const curve = new T.CatmullRomCurve3([
    new T.Vector3(side * 0.165, -0.052, 0),
    new T.Vector3(side * 0.212, -0.1, 0.002),
    new T.Vector3(side * (0.226 + out * 0.4), -0.12 - length * 0.4, 0.008),
    new T.Vector3(side * (0.222 + out), -0.1 - length, 0.016),
  ])
  const g = new T.TubeGeometry(curve, 16, 1, 14)
  const p = g.attributes.position,
    c = new T.Vector3(),
    v = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    const t = Math.floor(i / 15) / 16
    curve.getPointAt(t, c)
    v.fromBufferAttribute(p, i).sub(c)
    const r = (r0 + (r1 - r0) * t) * (1 + 0.07 * Math.sin(t * 24 + (i % 15)))
    p.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r * 0.62)
  }
  return finish(g)
}
const collar = (r, h) => {
  const g = new T.CylinderGeometry(r * 0.92, r * 1.12, h, 26, 1, true).scale(1, 1, 0.62).translate(0, 0.002, 0)
  const back = g.clone()
  back.index.array.reverse()
  return [finish(g), finish(back)]
}
const join = (...list) => mergeGeometries(list.flat())

export function garments() {
  const shoulders = [
    [0, 0.056, 0.03],
    [-0.018, 0.092, 0.036],
    [-0.05, 0.176, 0.042],
    [-0.078, 0.208, 0.044],
  ]
  return {
    shirt: join(
      draped([...shoulders, [-0.2, 0.2, 0.042], [-0.45, 0.196, 0.037], [-0.74, 0.204, 0.034]], 9, 0.008),
      sleeve(1, 0.52, 0.052, 0.032),
      sleeve(-1, 0.5, 0.052, 0.032),
      collar(0.062, 0.042),
    ),
    jacket: join(
      draped([...shoulders, [-0.2, 0.212, 0.054], [-0.42, 0.196, 0.05], [-0.78, 0.216, 0.047]], 6, 0.006, 2),
      sleeve(1, 0.56, 0.062, 0.043),
      sleeve(-1, 0.56, 0.062, 0.043),
      collar(0.07, 0.05),
    ),
    coat: join(
      draped([...shoulders, [-0.25, 0.214, 0.06], [-0.55, 0.208, 0.056], [-1.12, 0.236, 0.056]], 7, 0.011, 1),
      sleeve(1, 0.58, 0.066, 0.05),
      sleeve(-1, 0.58, 0.066, 0.05),
      collar(0.076, 0.07),
    ),
    dress: draped(
      [[0, 0.09, 0.02], [-0.03, 0.12, 0.026], [-0.13, 0.142, 0.034], [-0.38, 0.118, 0.03], [-0.52, 0.146, 0.036], [-0.8, 0.186, 0.044], [-1.18, 0.222, 0.05]],
      14,
      0.017,
      3,
      64,
    ),
    trousers: draped([[-0.062, 0.166, 0.012], [-0.076, 0.17, 0.021], [-0.3, 0.158, 0.02], [-0.69, 0.136, 0.018]], 4, 0.003, 1),
  }
}
// Shaped wooden shoulders and a steel hook that closes over a rail 75 mm above the neck.
export function hanger() {
  const curve = new T.CatmullRomCurve3(
    [-0.196, -0.1, 0, 0.1, 0.196].map((x) => new T.Vector3(x, -0.012 - 0.058 * (Math.abs(x) / 0.196) ** 1.3, 0)),
  )
  const wood = new T.TubeGeometry(curve, 20, 0.0085, 8)
  const hook = new T.TorusGeometry(0.02, 0.0017, 6, 18, pi * 1.35).rotateZ(-pi * 0.35).translate(0, 0.072, 0)
  const stem = new T.CylinderGeometry(0.0017, 0.0017, 0.064, 6).translate(0, 0.02, 0)
  return { wood, hook: mergeGeometries([hook, stem]) }
}

// Shoes are lofted along their length, with the toe at +z.
function loft(rows, flat = 0.002) {
  const n = 20,
    pos = [],
    index = []
  const spine = new T.CatmullRomCurve3(rows.map(([, w, h]) => new T.Vector3(w, h, 0)))
  const count = 26
  for (let i = 0; i <= count; i++) {
    const t = i / count,
      v = spine.getPoint(t),
      s = t * (rows.length - 1),
      a = Math.min(rows.length - 2, Math.floor(s))
    const z = rows[a][0] + (rows[a + 1][0] - rows[a][0]) * (s - a)
    for (let j = 0; j <= n; j++) {
      const q = (j / n) * pi * 2,
        c = Math.cos(q),
        u = Math.sin(q)
      pos.push(Math.sign(c) * Math.abs(c) ** 0.75 * v.x, u > 0 ? flat + u ** 0.8 * v.y : flat * (1 + u), z)
      if (i && j) {
        const e = i * (n + 1) + j,
          f = e - n - 1
        index.push(f - 1, e - 1, f, f, e - 1, e)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  return finish(g)
}
export function shoes() {
  const trainer = loft([[-0.135, 0.008, 0.05], [-0.128, 0.03, 0.082], [-0.08, 0.036, 0.09], [-0.02, 0.036, 0.092], [0.03, 0.041, 0.068], [0.08, 0.046, 0.051], [0.12, 0.036, 0.04], [0.142, 0.008, 0.024]], 0.016)
  const sole = loft([[-0.142, 0.014, 0.02], [-0.13, 0.034, 0.021], [-0.05, 0.036, 0.02], [0.07, 0.049, 0.018], [0.125, 0.038, 0.019], [0.15, 0.01, 0.018]])
  const boot = join(
    loft([[-0.125, 0.012, 0.09], [-0.11, 0.034, 0.12], [-0.05, 0.038, 0.13], [0, 0.036, 0.105], [0.05, 0.041, 0.066], [0.1, 0.038, 0.047], [0.138, 0.01, 0.026]], 0.018),
    finish(new T.CylinderGeometry(0.052, 0.043, 0.17, 24, 4, true).scale(0.88, 1, 1.12).translate(0, 0.185, -0.062)),
  )
  // The dark inside of a shoe, seen from above.
  const mouth = finish(new T.SphereGeometry(1, 18, 10).scale(0.026, 0.006, 0.047).translate(0, 0.106, -0.062))
  return { trainer, sole, boot, mouth }
}
export function bags() {
  const body = new T.BoxGeometry(1, 1, 1, 14, 12, 10),
    p = body.attributes.position
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * 2,
      y = p.getY(i) * 2,
      z = p.getZ(i) * 2
    const m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)),
      l = (Math.abs(x) ** 7 + Math.abs(y) ** 7 + Math.abs(z) ** 7) ** (1 / 7)
    x *= m / l
    y *= m / l
    z *= m / l
    const taper = 1 - 0.13 * (y + 1)
    p.setXYZ(i, x * 0.15 * (1 - 0.045 * (y + 1)), 0.105 + y * 0.1, z * 0.062 * taper * (1 + 0.12 * (1 - x * x)))
  }
  const flap = new T.BoxGeometry(0.27, 0.085, 0.006, 8, 4, 1).rotateX(-0.12).translate(0, 0.158, 0.06)
  const handle = new T.TorusGeometry(0.066, 0.0062, 10, 30, pi).scale(1, 1.25, 1).translate(0, 0.198, 0)
  return { body: join(finish(body), finish(flap)), handle: finish(handle) }
}
