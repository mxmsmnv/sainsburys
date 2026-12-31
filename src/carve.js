import * as T from 'three'

// Cut openings and rooms out of finished walls. A block that overlaps a volume is replaced by the
// pieces left around it. Volumes are [x0, y0, z0, x1, y1, z1] in metres.
export function carveBlocks(list, volumes) {
  const kept = []
  const m = new T.Matrix4(),
    p = new T.Vector3(),
    q = new T.Quaternion(),
    s = new T.Vector3()
  for (const o of list) {
    const e = o.matrix.elements
    const half = [0, 1, 2].map((i) => (Math.abs(e[i]) + Math.abs(e[4 + i]) + Math.abs(e[8 + i])) / 2)
    const lo = [0, 1, 2].map((i) => e[12 + i] - half[i]),
      hi = [0, 1, 2].map((i) => e[12 + i] + half[i])
    const hits = volumes.filter((v) => [0, 1, 2].every((i) => lo[i] < v[i + 3] - 1e-4 && hi[i] > v[i] + 1e-4))
    // Tilted parts stay whole. They are awnings and brackets, clear of the openings.
    const square = [0, 1, 2].every((c) => [0, 1, 2].filter((i) => Math.abs(e[c * 4 + i]) > 1e-3).length === 1)
    if (!hits.length || !square) {
      kept.push(o)
      continue
    }
    let pieces = [[...lo, ...hi]]
    for (const v of hits) {
      const next = []
      for (const b of pieces) {
        if (![0, 1, 2].every((i) => b[i] < v[i + 3] - 1e-4 && b[i + 3] > v[i] + 1e-4)) {
          next.push(b)
          continue
        }
        const rest = [...b]
        for (const i of [1, 0, 2]) {
          if (rest[i] < v[i]) {
            const cut = [...rest]
            cut[i + 3] = v[i]
            next.push(cut)
            rest[i] = v[i]
          }
          if (rest[i + 3] > v[i + 3]) {
            const cut = [...rest]
            cut[i] = v[i + 3]
            next.push(cut)
            rest[i + 3] = v[i + 3]
          }
        }
      }
      pieces = next
    }
    o.matrix.decompose(p, q, s)
    for (const b of pieces) {
      const size = [0, 1, 2].map((i) => b[i + 3] - b[i])
      // Leave out slivers that the cut itself has made.
      if (size.some((d, i) => d < 0.013 && d < half[i] * 2 - 1e-4)) continue
      m.makeScale(...size).setPosition((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2)
      kept.push({ ...o, matrix: m.clone() })
    }
  }
  return kept
}
