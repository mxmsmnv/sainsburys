import { looseShape } from './greengrocer.js'

// Place stock in front of the panorama. All dimensions use the local
// shopfront frame, with positive depth facing the pavement.
export function shopWindows({ box, orb, cyl, form, plane, windows, light, sign }) {
  const warm = light(0xffe8b5)
  const oak = 0xae784d,
    brass = 0xd6a65e,
    linen = 0xf5e6d1,
    ink = 0x272630
  const palette = [0x8b3636, 0x315758, 0xe4ab49, 0x59748b, 0x704560]
  const labels = [
    'Bouquets',
    'Expedition',
    'Fresh today',
    'Living',
    '',
    'Timepieces',
    'House blend',
    'Local fruit',
  ]
  return (x, z, a, door, kind, trim, open = 0) => {
    windows.room(kind, { X: x, Z: z, angle: a, open, glass: [[door, 1.42, 0.98, 2.42]] })
    const co = Math.cos(a),
      si = Math.sin(a)
    const point = (u, d) => [x + co * u + si * d, z - si * u + co * d]
    function put(shape, u, y, d, w, h, t, m, tilt = 0) {
      const [X, Z] = point(u, d)
      shape(X, y, Z, w, h, t, m, a, tilt)
    }
    function round(u, y, d, w, h, m) {
      const [X, Z] = point(u, d)
      cyl(X, y, Z, w, h, m)
    }
    const beam = (...args) => put(box, ...args)
    const oval = (...args) => put(orb, ...args)
    // Join two bays without obstructing the glazed entrance.
    const centre = Math.abs(door) === 1.5 ? 0 : -Math.sign(door)
    if (kind === 2) {
      const [X, Z] = point(centre, 0.225)
      for (const [geometry, surface] of windows.bakeryCase)
        form(geometry, X, 0.235, Z, 1.166, 1.098, 0.244, surface, a)
      const [gx, gz] = point(centre, 0.393)
      form(plane, gx, 1.5, gz, 1.944, 1.76, 1, windows.displayGlass, a)
      const [sx, sz] = point(centre, 0.332)
      sign('Fresh today', sx, 0.976, sz, 0.412, 0.132, '#292525', '#ffe8b5', a, 'bold', 0.49)
      beam(centre, 1.67, 0.231, 1.75, 0.015, 0.019, warm)
    }
    for (const k of [-2.66, -2, -1, 0, 1, 2, 2.66]) {
      if (kind === 2 && k === centre) continue
      beam(k, 1.43, 0.245, 0.056, 2.38, 0.28, trim)
      beam(k, 1.43, 0.389, 0.012, 2.33, 0.014, brass)
    }
    beam(0, 2.47, 0.23, 5.38, 0.19, 0.32, trim)
    beam(0, 2.368, 0.213, 5.23, 0.016, 0.056, warm)
    for (const u of [-2.33, -1.5, -0.5, 0.5, 1.5, 2.33]) {
      if (u === door || (kind === 2 && Math.abs(u - centre) < 1)) continue
      const w = Math.abs(u) > 2 ? 0.61 : 0.946
      const i = Math.round(u + 2.5),
        color = palette[i % 5]
      beam(u, 0.433, 0.222, w, 0.426, 0.316, trim)
      beam(u, 0.43, 0.385, w - 0.1, 0.278, 0.021, ink)
      beam(u, 0.43, 0.399, w - 0.135, 0.247, 0.012, trim)
      const [X, Z] = point(u, 0.377)
      form(plane, X, 1.5, Z, w, 1.76, 1, windows.displayGlass, a)
      const shelf = (y) => {
        beam(u, y - 0.037, 0.221, w, 0.074, 0.314, oak)
        beam(u, y - 0.015, 0.381, w, 0.018, 0.013, brass)
        beam(u, y - 0.084, 0.27, w * 0.92, 0.012, 0.036, warm)
      }
      shelf(0.676)
      if (kind === 0) {
        for (const side of [-1, 1]) {
          const t = u + side * w * 0.23,
            H = 1.08 + 0.11 * Math.sin(i + side)
          round(t, 0.81, 0.22, 0.227, 0.27, side === 1 ? linen : oak)
          round(t, 0.926, 0.22, 0.25, 0.043, brass)
          for (let n = -2; n <= 2; n++) {
            const h = H + 0.18 - 0.041 * n * n
            oval(t + n * 0.043, h - 0.161, 0.207, 0.078, 0.41, 0.067, 0x305a35, -n * 0.23)
            oval(
              t + n * 0.052,
              h,
              0.186 + 0.04 * (n % 2),
              0.129,
              0.122,
              0.119,
              [0xffac8b, linen, 0xc43753, 0xf5b832][(i + side + 5) % 4],
            )
          }
        }
      } else if (kind === 1) {
        const h = 0.49 + 0.06 * (i % 3)
        oval(u, 0.68 + h * 0.5, 0.218, w * 0.65, h, 0.241, color)
        beam(u, 0.68 + h * 0.44, 0.216, w * 0.54, h * 0.71, 0.22, color)
        beam(u, 0.85, 0.332, w * 0.41, 0.201, 0.057, ink)
        beam(u, 0.926, 0.364, w * 0.38, 0.016, 0.009, brass)
        for (const s of [-1, 1]) beam(u + s * w * 0.17, 1.04, 0.337, 0.035, 0.17, 0.017, oak)
        beam(u, 1.046, 0.346, 0.09, 0.064, 0.015, linen)
      } else if (kind === 3) {
        const n = i % 2 ? 3 : 1
        for (let j = 0; j < n; j++)
          beam(u, 0.714 + j * 0.077, 0.214, 0.37 + 0.03 * j, 0.073, 0.23, palette[(j + i) % 5])
        const y = 0.68 + n * 0.077
        round(u, y + 0.027, 0.213, 0.219, 0.054, brass)
        round(u, y + 0.228, 0.213, 0.03, 0.41, brass)
        oval(u, y + 0.14, 0.213, 0.214, 0.247, 0.214, color)
        round(u, y + 0.452, 0.213, 0.301, 0.249, warm)
        round(u, y + 0.33, 0.213, 0.31, 0.012, brass)
      } else {
        for (let row = 0; row < 2; row++) {
          const y = 0.676 + 0.531 * row
          if (row) shelf(y)
          if (kind === 2) {
            for (const s of (i + row) % 2 ? [-1, 1] : [0]) {
              const t = u + s * w * 0.222
              const width = w * (s ? 0.41 : 0.76)
              oval(t, y + 0.024, 0.215, width * 1.1, 0.048, 0.294, linen)
              const bread = s
                ? ['croissant', 'loaf', 'tiger', 'crusty'][(i + row * 2 + (s > 0 ? 1 : 0)) % 4]
                : ['crusty', 'baguette', 'nut', 'twist'][(i + row) % 4]
              const { geometry, material } = looseShape(bread)
              const [X, Z] = point(t, 0.215)
              if (bread === 'baguette' || bread === 'twist' || bread === 'croissant')
                // A small pile: two below, one resting on top.
                for (const [du, dy, dd] of [
                  [0, 0, -0.055],
                  [0.02, 0, 0.055],
                  [-0.02, 0.07, 0],
                ]) {
                  const [bx, bz] = point(t + du, 0.215 + dd)
                  form(geometry, bx, y + 0.085 + dy, bz, width, 0.085, 0.115, material, a + du * 3)
                }
              else form(geometry, X, y + 0.133, Z, width, 0.17, 0.235, material, a)
            }
          } else if (kind === 5) {
            beam(u, y + 0.041, 0.222, 0.422, 0.082, 0.223, ink)
            beam(u, y + 0.163, 0.212, 0.077, 0.281, 0.04, oak)
            oval(u, y + 0.19, 0.178, 0.164, 0.164, 0.044, brass)
            oval(u, y + 0.19, 0.159, 0.131, 0.131, 0.023, ink)
            beam(u, y + 0.211, 0.144, 0.01, 0.062, 0.009, linen, -0.47)
            beam(u + 0.022, y + 0.19, 0.144, 0.057, 0.009, 0.009, linen, -0.16)
          } else if (kind === 6) {
            for (const s of [-1, 1]) {
              const t = u + s * w * 0.203
              beam(t, y + 0.144, 0.205, 0.171, 0.288, 0.144, row ? color : ink)
              beam(t, y + 0.297, 0.205, 0.184, 0.028, 0.109, brass)
              beam(t, y + 0.146, 0.281, 0.113, 0.109, 0.011, linen)
              oval(t, y + 0.144, 0.293, 0.052, 0.071, 0.012, oak, -0.34)
            }
          } else {
            for (const side of [-1, 1]) beam(u, y + 0.066, 0.212 + side * 0.128, w * 0.94, 0.126, 0.034, oak)
            for (let n = -2; n <= 2; n++)
              oval(
                u + n * w * 0.165,
                y + 0.158 + 0.021 * (n % 2),
                0.21,
                w * 0.18,
                0.167,
                0.164,
                [0xa4ba48, 0xe98a21, 0xc63629][(i + row) % 3],
              )
          }
        }
      }
      if (u === 0.5 || (u === -0.5 && door === 0.5)) {
        const [sx, sz] = point(u, 0.408)
        sign(labels[kind], sx, 0.535, sz, 0.558, 0.143, '#292525', '#ffe8b5', a, 'bold', 0.54)
      }
    }
  }
}
