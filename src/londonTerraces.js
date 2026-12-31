import * as T from 'three'

// Find the nearest street facing a building edge. Index samples so that
// even the long road segments can be matched at their midpoint.
export function terraces(data, box, material, trim, metal) {
  const grid = new Map()
  for (const [name, , kind, path] of data.roads) {
    if (!name || kind !== 1) continue
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, v] = path[i]
      const count = Math.ceil(Math.hypot(u - x, v - z) / 5)
      for (let j = 0; j < count; j++) {
        const a = x + ((u - x) * j) / count,
          b = z + ((v - z) * j) / count
        const k = Math.floor(a / 25) * 1000 + Math.floor(b / 25)
        if (!grid.has(k)) grid.set(k, [])
        grid.get(k).push([name, a, b])
      }
    }
  }
  function frontage(x, z, a) {
    const k = Math.floor(x / 25) * 1000 + Math.floor(z / 25)
    let street,
      range = 24
    for (const dx of [-1000, 0, 1000])
      for (const dz of [-1, 0, 1]) {
        const block = grid.get(k + dx + dz)
        if (!block) continue
        for (const [n, u, v] of block) {
          const d = Math.hypot(u - x, v - z)
          if (d >= range || (u - x) * Math.sin(a) + (v - z) * Math.cos(a) < d * 0.72) continue
          street = n
          range = d
        }
      }
    return street
  }
  const peak = new T.CylinderGeometry(0.5, 0.5, 1, 3).rotateX(-Math.PI / 2)
  const round = new T.CylinderGeometry(0.5, 0.5, 1, 12).rotateX(Math.PI / 2)
  const roof = material(0x454349),
    clay = material(0x93493a)
  return function (x, z, a, w, h, style) {
    if (w < 4.3 || h < 7) return style
    const street = frontage(x, z, a)
    if (!street) return style
    const dutch = /Hans Place|Lennox Gardens|Pont Street|Cadogan Square|Sloane Street|Walton Place/.test(
      street,
    )
    const red = dutch || /Brompton Road|Beauchamp Place|Hans Crescent|Walton Street/.test(street)
    const stucco = /Montpelier|Thurloe|Kensington Gore|Prince Consort/.test(street)
    function at(r, y, d, width, height, depth, m, geo) {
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
    }
    at(0, h - 0.76, 0.23, w, 0.16, 0.18, trim)
    at(-w * 0.49, h / 2, 0.16, 0.092, h, 0.11, metal)
    if (red || stucco) {
      const count = Math.max(1, Math.round(w / 8))
      for (let i = 0; i < count; i++) {
        const span = w / count,
          r = (i + 0.5 - count / 2) * span
        if (dutch) {
          at(r, h + 0.62, 0, span, 4.86, 0.46, clay, peak)
          at(r, h + 0.56, 0.27, 1.18, 1.18, 0.13, trim, round)
          at(r, h + 0.56, 0.38, 0.85, 0.85, 0.13, metal, round)
          at(r, h + 3.05, 0.04, 0.33, 0.65, 0.34, trim)
        } else {
          at(r, h + 0.28, -0.79, span - 0.11, 1.11, 1.58, roof)
          at(r, h + 0.7, -0.12, 1.47, 1.48, 0.65, trim)
          at(r, h + 0.69, 0.24, 1.09, 1.14, 0.12, metal)
          at(r, h + 1.49, -0.11, 1.62, 0.16, 0.89, roof)
        }
        at(r + span * 0.4, h + 0.86, -1.19, 0.77, 2.12, 1.14, clay)
        for (const j of [-1, 1]) at(r + span * 0.4 + j * 0.2, h + 2.16, -1.17, 0.25, 0.63, 0.28, clay)
      }
      if (dutch || stucco) {
        const y = h / Math.max(2, Math.round(h / 3.6)) + 0.17
        at(0, y, 0.42, w, 0.17, 0.86, trim)
        at(0, y + 0.98, 0.8, w, 0.082, 0.09, metal)
        for (let j = 0; j <= Math.floor(w / 0.28); j++)
          at(j * 0.28 - w / 2, y + 0.49, 0.8, 0.041, 0.94, 0.05, metal)
      }
    }
    return red ? 2 : stucco ? 1 : style
  }
}
