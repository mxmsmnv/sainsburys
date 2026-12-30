import * as T from 'three'

// The player's own body, seen when looking down or over a shoulder in the X5.
const V = (...a) => new T.Vector3(...a)
const cloth = (color) => new T.MeshStandardMaterial({ color, roughness: 0.92 })

// Loft ellipses along a path. Each stop is [centre, half width, half depth].
function loft(stops, material, folds = 0.0035, segments = 32, steps = 40) {
  const path = new T.CatmullRomCurve3(stops.map(([p]) => p))
  const size = new T.CatmullRomCurve3(stops.map(([, w, d]) => V(w, d, 0)))
  const pos = [],
    index = []
  for (let r = 0; r <= steps; r++) {
    const t = r / steps,
      p = path.getPoint(t),
      { x: w, y: d } = size.getPoint(t),
      y = path.getTangent(t),
      x = V(1, 0, 0).addScaledVector(y, -y.x).normalize(),
      z = x.clone().cross(y)
    const end = Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - Math.min(t, 1 - t) / 0.09) ** 2))
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2
      const crease =
        folds * Math.sin(t * 34 + 2.3 * Math.sin(a + 0.7)) * (0.5 + 0.5 * Math.sin(a * 2 + t * 9))
      const q = p
        .clone()
        .addScaledVector(x, Math.cos(a) * (w + crease) * end)
        .addScaledVector(z, Math.sin(a) * (d + crease) * end)
      pos.push(q.x, q.y, q.z)
      if (r && i) {
        const b = r * (segments + 1) + i,
          c = b - segments - 1
        index.push(c - 1, b - 1, c, c, b - 1, b)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return new T.Mesh(g, material)
}

export function driver(root) {
  const body = new T.Group()
  body.visible = false
  root.add(body)
  const shirt = cloth(ERIC_PLAYER ? 0xc4bfbb : 0x213241),
    vest = cloth(ERIC_PLAYER ? 0x73675f : 0x2a3c4d),
    trousers = cloth(0x25262b),
    shoe = new T.MeshStandardMaterial({ color: 0x17120f, roughness: 0.42 })
  const x = 0.418
  body.add(
    loft(
      [
        [V(x, 0.78, 0.24), 0.16, 0.12],
        [V(x, 0.88, 0.25), 0.152, 0.115],
        [V(x, 0.98, 0.26), 0.16, 0.115],
        [V(x, 1.05, 0.27), 0.14, 0.09],
        [V(x, 1.1, 0.285), 0.075, 0.06],
      ],
      vest,
    ),
  )
  for (const s of [-1, 1]) {
    // Shirt over the shoulder, joining the sleeve.
    body.add(
      loft(
        [
          [V(x + s * 0.05, 1.075, 0.29), 0.045, 0.045],
          [V(x + s * 0.12, 1.055, 0.27), 0.052, 0.052],
          [V(x + s * 0.178, 1.01, 0.21), 0.053, 0.053],
          [V(x + s * 0.192, 0.97, 0.15), 0.044, 0.044],
        ],
        shirt,
        0.002,
      ),
      loft(
        [
          [V(x + s * 0.085, 0.835, 0.26), 0.085, 0.07],
          [V(x + s * 0.098, 0.85, 0.08), 0.08, 0.068],
          [V(x + s * 0.112, 0.842, -0.1), 0.067, 0.06],
          [V(x + s * 0.112, 0.795, -0.215), 0.058, 0.056],
          [V(x + s * 0.105, 0.63, -0.335), 0.054, 0.054],
          [V(x + s * 0.1, 0.43, -0.47), 0.045, 0.048],
        ],
        trousers,
        0.004,
      ),
      loft(
        [
          [V(x + s * 0.1, 0.4, -0.43), 0.036, 0.034],
          [V(x + s * 0.105, 0.41, -0.52), 0.043, 0.036],
          [V(x + s * 0.112, 0.45, -0.64), 0.042, 0.028],
          [V(x + s * 0.114, 0.475, -0.7), 0.03, 0.018],
        ],
        shoe,
        0,
      ),
    )
  }
  body.traverse((o) => (o.castShadow = false))
  return body
}
