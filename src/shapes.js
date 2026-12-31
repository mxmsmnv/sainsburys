import * as T from 'three'

// A unit box with a chamfer that has no size of its own. `inset` tells the shared materials which
// way to pull each corner in, so a kerb, a sill and a door handle all get an edge in real units.
export function bevelBox() {
  const position = [], normal = [], uv = [], inset = [], index = []
  const at = new Map()
  const corner = (sx, sy, sz, axis) => at.get([sx, sy, sz, axis].join())
  for (let axis = 0; axis < 3; axis++)
    for (const side of [-1, 1]) {
      const [a, b] = [(axis + 1) % 3, (axis + 2) % 3]
      const face = []
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const p = []
        p[axis] = side
        p[a] = u
        p[b] = v
        const n = [0, 0, 0], pull = [1, 1, 1]
        n[axis] = side
        pull[axis] = 0
        at.set([...p, axis].join(), position.length / 3)
        face.push(position.length / 3)
        position.push(...p.map((q) => q / 2))
        normal.push(...n)
        inset.push(...pull)
        uv.push((u + 1) / 2, (v + 1) / 2)
      }
      const [p, q, r, s] = face
      index.push(...(side > 0 ? [p, q, r, p, r, s] : [p, r, q, p, s, r]))
    }
  const tri = (i, j, k, out) => {
    const V = (n) => new T.Vector3().fromArray(position, n * 3).sub(new T.Vector3().fromArray(inset, n * 3).multiply(new T.Vector3().fromArray(position, n * 3)).multiplyScalar(0.2))
    const n = V(j).sub(V(i)).cross(V(k).sub(V(i)))
    index.push(...(n.dot(out) > 0 ? [i, j, k] : [i, k, j]))
  }
  // Twelve edges, then eight corners.
  for (let axis = 0; axis < 3; axis++) {
    const [a, b] = [(axis + 1) % 3, (axis + 2) % 3]
    for (const u of [-1, 1])
      for (const v of [-1, 1]) {
        const ends = [-1, 1].map((e) => {
          const p = []
          p[axis] = e
          p[a] = u
          p[b] = v
          return [corner(...p, a), corner(...p, b)]
        })
        const out = [0, 0, 0]
        out[a] = u
        out[b] = v
        const dir = new T.Vector3(...out)
        tri(ends[0][0], ends[0][1], ends[1][1], dir)
        tri(ends[0][0], ends[1][1], ends[1][0], dir)
      }
  }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1])
    tri(corner(x, y, z, 0), corner(x, y, z, 1), corner(x, y, z, 2), new T.Vector3(x, y, z))
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('inset', new T.Float32BufferAttribute(inset, 3))
  g.setIndex(index)
  return g
}
