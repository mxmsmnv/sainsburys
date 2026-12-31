import data from './london.json' with { type: 'json' }
export function inside(p, x, z, clearance = 0) {
  let hit = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i],
      [c, d] = p[j]
    if (b > z != d > z && x < ((c - a) * (z - b)) / (d - b) + a) hit = !hit
    if (clearance) {
      const dx = c - a,
        dz = d - b
      const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)))
      if ((x - a - t * dx) ** 2 + (z - b - t * dz) ** 2 < clearance ** 2) return true
    }
  }
  return hit
}
export function londonSpace() {
  const cells = new Map()
  function index(p) {
    const x = p.map((q) => q[0]),
      z = p.map((q) => q[1])
    for (let i = Math.floor((Math.min(...x) - 1) / 25); i <= (Math.max(...x) + 1) / 25; i++)
      for (let j = Math.floor((Math.min(...z) - 1) / 25); j <= (Math.max(...z) + 1) / 25; j++) {
        const key = i * 1000 + j
        if (!cells.has(key)) cells.set(key, [])
        cells.get(key).push(p)
      }
  }
  for (const [, , p] of data.buildings) index(p)
  for (const [, water, p] of data.gardens) if (water) index(p)
  for (const [x, z, a] of data.parking)
    index(
      [
        [-1, -2.38],
        [1, -2.38],
        [1, 2.38],
        [-1, 2.38],
      ].map(([s, t]) => [x + s * Math.cos(a) + t * Math.sin(a), z - s * Math.sin(a) + t * Math.cos(a)]),
    )
  function free(x, z) {
    if (!inside(data.bounds, x, z)) return false
    for (const p of cells.get(Math.floor(x / 25) * 1000 + Math.floor(z / 25)) || [])
      if (inside(p, x, z, 0.32)) return false
    return true
  }
  function nearest(x, z) {
    for (let r = 0; r < 22; r += 0.6)
      for (let a = 0; a < 6.28; a += 0.35) {
        const u = x + r * Math.sin(a),
          v = z + r * Math.cos(a)
        if (free(u, v)) return [u, v]
      }
  }
  return { free, nearest }
}
