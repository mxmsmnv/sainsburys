import { overlaps } from './busRoute.js'

// [x, z, pause in seconds, optional turn towards a shelf in radians].
// Keep stops on straight runs so the family never pivots around a stationary child.
export const journeys = {
  kit: [[-68,74],[-60,74,2],[-60,76.8],[-63,76.8,2],[-68,76.8]],
  nina: [[-64,102],[-49,102],[-49,96],[-51,96.8],[-52,100.5],[-64,100.5]],
  jay: [[42,82.1],[68,82.1],[68,83.2],[54,83.2,2],[42,83.2]],
  kasia: [
    [7, -11.8],
    [4.5, -11.8, 2],
    [0.72, -11.8],
    [0.72, -7.08],
    [2.62, -7.08, 5.6],
    [6, -7.08, 3],
    [9.18, -7.08],
    [9.18, -15.9],
    [5, -15.9, 5],
    [-0.7, -15.9],
    [-0.7, 4.15],
    [-4, 4.15, 3],
    [-5.48, 4.15],
    [-5.48, 5.72],
    [0.72, 5.72],
    [0.72, -19.97],
    [3, -19.97, 4],
    [9.18, -19.97],
    [9.18, -11.8],
  ],
  samuel: [
    [-7, -15.95],
    [-4.8, -15.95, 3.4],
    [-0.65, -15.95],
    [-0.65, -8.37],
    [-3.08, -8.37, 6.5],
    [-9.2, -8.37],
    [-9.2, -11.85],
    [-5, -11.85, 4],
    [0.72, -11.85],
    [0.72, 3.98],
    [4, 3.98, 4],
    [5.35, 3.98],
    [5.35, 5.46],
    [-0.65, 5.46],
    [-0.65, -20],
    [-4, -20, 2],
    [-9.2, -20],
    [-9.2, -15.95],
  ],
  amina: [
    [-4.35, 4.26],
    [3.5, 4.26, 4],
    [5.41, 4.26],
    [5.41, 5.6],
    [0.72, 5.6],
    [0.72, -7.71],
    [4, -7.71, 4.5],
    [9.18, -7.71],
    [9.18, -11.92],
    [6, -11.92, 3],
    [-9.2, -11.92],
    [-9.2, -8.18],
    [-4, -8.18, 6],
    [-0.65, -8.18],
    [-0.65, 5.54],
    [-5.44, 5.54],
    [-5.44, 4.26],
  ],
  ines: [
    [0.82, -10],
    [0.82, -14.67],
    [5, -14.67, 4, -1.42],
    [9.22, -14.67],
    [9.22, -7.96],
    [4, -7.96, 6, -1.45],
    [0.82, -7.96],
  ],
  priya: [
    [-0.71, -17.5],
    [-0.71, -12.65],
    [-4.8, -12.65, 5, -1.43],
    [-9.36, -12.65],
    [-9.36, -19.52],
    [-6, -19.52, 3, -1.4],
    [-0.71, -19.52],
  ],
  diego: [
    [2.24, -16.54],
    [6, -16.54, 4, 1.4],
    [9.44, -16.54],
    [9.44, -19.03],
    [3, -19.03, 6, 1.45],
    [0.65, -19.03],
    [0.65, -16.54],
  ],
  june: [
    [-7.3, -15.4],
    [-3, -15.4, 4, -1.22],
    [-0.7, -15.4],
    [-0.7, -7.64],
    [-6.4, -7.64, 3, 1.38],
    [-9.03, -7.64],
    [-9.03, -15.4],
  ],
  kenji: [
    [-4, 5.58],
    [-0.54, 5.58],
    [-0.54, 18, 1],
    [-0.54, 36, 3],
    [-0.54, 41.36],
    [-2.35, 41.36],
    [-2.35, 32.5],
    [0.71, 29.62],
    [0.71, 29.18, 1],
    [0.71, 3.94],
    [-5.56, 3.94],
    [-5.56, 5.58],
  ],
  adam: [
    [-8.5, 83.06],
    [-25, 83.06, 1.5],
    [-29.68, 83.06],
    [-29.68, 94, 3],
    [-29.68, 99],
    [-29.68, 102.22],
    [14.82, 102.22],
    [14.94, 99],
    [13.74, 88],
    [13.74, 83.06],
    [10, 83.06, 2],
    [6, 83.23],
    [2, 83.06],
  ],
  elena: [
    [-25, 41.47],
    [-4.8, 41.47],
    [-3.65, 41.04],
    [-2.48, 41.47, 0.8],
    [-2.48, 52.52],
    [-29.82, 52.52],
    [-29.82, 65],
    [-29.64, 65, 0.9],
    [-41.1, 65],
    [-41.1, 56],
    [-40.5, 54],
    [-41.1, 51],
    [-41.1, 39],
    [-29.15, 39],
    [-29.15, 41.47],
  ],
  daniel: [
    [-23, 52.51],
    [-0.86, 52.51],
    [-0.86, 41.53],
    [14.14, 41.53],
    [14.14, 37.65],
    [14.55, 37.65, 1],
    [26.26, 37.65],
    [26.26, 51],
    [25.51, 54],
    [26.26, 58],
    [26.26, 65],
    [14.77, 65],
    [14.77, 71.8],
    [-29.82, 71.8],
    [-29.82, 52.51],
  ],
  olena: [
    [-29.82, 55],
    [-29.82, 71.52],
    [-25, 71.52, 0.9],
    [-25, 83.03],
    [-29.51, 83.03],
    [-29.51, 101.53],
    [14.91, 101.53],
    [14.91, 83.07],
    [10, 83.07],
    [10, 82.53, 1],
    [10, 71.43],
    [14.76, 71.43],
    [14.76, 52.27],
    [2.3, 52.27],
    [1.65, 52.81],
    [-0.45, 52.81],
    [-1, 52.5],
    [-29.82, 52.5],
  ],
  luca: [
    [-22, 83.1],
    [10, 83.1],
    [10, 82.52, 0.8],
    [10, 71.79],
    [-25, 71.79],
    [-25, 83.1],
  ],
  tom: [[-46,78],[-76,78],[-76,102],[-46,102]],
  anna: [[-76,60],[-46,60],[-46,78],[-62,78,4],[-76,78]],
  noor: [[38,80],[82,80],[82,84],[72,84,3],[38,84]],
  ellis: [[60,57],[60,84],[85,84],[85,80],[62,80],[62,57]],
  ben: [[30,81],[51,81],[51,83.5],[42,83.5,4],[30,83.5]],
  iris: [[76.6,79.7],[76.6,73],[78.4,73],[78.4,79.7]],
  // Post round: the bank, then the doors of Hans Crescent, including No. 18.
  theo: [
    [26.26, 65],
    [26.0, 60, 3, -1.57],
    [25.51, 54],
    [26.26, 51],
    [26.26, 37.65],
    [14.4, 37.65],
    [14.4, 41.5],
    [-1.4, 41.5],
    [-1.4, 52.35],
    [-13.6, 52.35],
    [-11.75, 53.25, 3, -1.57],
    [-10.4, 52.4],
    [-7.1, 52.4],
    [-5.75, 53.25, 4, -1.57],
    [-4.4, 52.4],
    [-1.1, 52.4],
    [0.25, 53.25, 3, -1.57],
    [-0.2, 52.8],
    [0.05, 51.9],
    [1.6, 51.9],
    [14.6, 52.3],
    [14.6, 65],
  ],
  camille: [[102,93.9],[105,98.6,3],[106.9,102.4],[109.4,104.9],[111.6,104.2],[110.4,102.2],[106.6,101.2],[104.2,97.4],[101.6,93.1],[90.8,93.1],[90.8,93.9]],
  lena: [[88.2,84.3],[50.4,84.3],[48.3,86.2,3,1.57],[45.4,84.3],[45,80.6],[88.2,80.6]],
  hugo: [[26.1,86.6],[26.1,97.6],[27.2,99.3],[28.4,101],[32,101,3],[32,102.6],[27.6,102.9],[25.3,99.6],[25.3,86.8]],
  rose: [
    [-8.35, 118],
    [-8.35, 123.3, 2, 0.5],
    [-8.35, 125.2],
    [-5.65, 125.2],
    [-5.65, 118],
  ],
  maeve: [
    [26.26, 64],
    [25.51, 54],
    [26.26, 51],
    [26.26, 37.65],
    [14.27, 37.65],
    [14.27, 41.39],
    [-1.53, 41.39, 1],
    [-1.53, 52.81],
    [1.7, 52.81],
    [2.7, 52.27],
    [14.78, 52.27],
    [14.78, 65],
    [26.26, 65],
  ],
}

// Blend the velocity either side of a corner with a quadratic fillet.
// Its tangent also sets the normal along which the child walks.
export function itinerary(points, speed) {
  let duration = 0,
    length = 0
  const legs = points.map(([x, z, pause = 0, turn = 0], i) => {
    const [u, v] = points[(i + 1) % points.length]
    const size = Math.hypot(u - x, v - z)
    const leg = {
      x,
      z,
      pause,
      turn,
      size,
      dx: (u - x) / size,
      dz: (v - z) / size,
      start: duration,
      base: length,
    }
    length += size
    duration += pause + size / speed
    return leg
  })
  for (let i = 0; i < legs.length; i++) {
    const l = legs[i],
      prev = legs.at(i - 1)
    l.radius = Math.min(0.84, prev.size * 0.49, l.size * 0.49)
    l.ax = l.dx - prev.dx
    l.az = l.dz - prev.dz
  }
  return (time) => {
    const lap = Math.floor(time / duration)
    const t = time - lap * duration
    let i = legs.length - 1
    while (i > 0 && t < legs[i].start) i--
    const l = legs[i],
      next = legs[(i + 1) % legs.length]
    const elapsed = t - l.start
    const d = Math.max(0, (elapsed - l.pause) * speed)
    const remaining = l.size - d
    const corner = d < l.radius ? l : next
    const blend = Math.max(0, 1 - (corner === l ? d : remaining) / corner.radius)
    const offset = 0.25 * corner.radius * blend * blend
    const tangent = (corner === l ? -0.5 : 0.5) * blend
    let x = l.x + d * l.dx + offset * corner.ax
    const z = l.z + d * l.dz + offset * corner.az
    // Narrow the two lanes between the entrance rails.
    if (Math.abs(x) < 1 && z > -4 && z < 2) {
      const squeeze = Math.min(1, z + 4, 2 - z)
      x *= 1 - 0.38 * squeeze
    }
    const yaw = Math.atan2(-l.dx - tangent * corner.ax, -l.dz - tangent * corner.az)
    const pause = elapsed < l.pause ? Math.sin((Math.PI * elapsed) / l.pause) : 0
    const turn = l.turn * Math.min(1, pause * 2)
    const pace = Math.min(l.pause ? d : 1, next.pause ? remaining : 1)
    return { x, z, yaw, turn, pause, distance: lap * length + l.base + d, pace }
  }
}

export function footHeight(x, z) {
  if (z < 28.6) return 0
  if (x > -40 && x < 25 && (x < -30 || x > 15 || (z > 42 && z < 52) || (z > 72 && z < 82))) return 0.014
  return z > 30.5 && z < 40 && x > -4.5 && x < 1.5 ? 0.084 : 0.101
}

// Check the approaching traffic lane from the kerb. Once a walker has
// committed to the crossing the driver yields, so they must keep walking.
export function waitForTraffic({ x, z, yaw }, bus, cars) {
  if (z < 17.8) return false
  const dx = -Math.sin(yaw),
    dz = -Math.cos(yaw)
  // A stopped bus may cover part of the crossing even after the walker
  // has left the kerb. Wait just outside its footprint until it clears.
  if (bus && overlaps(bus, x, z, 0, 0.295, 0.295)) return true
  const nearKerb = (a, dir, b) => (b - a) * dir > 0.28 && (b - a) * dir < 1
  const across =
    Math.abs(dx) > 0.98 &&
    (dx > 0 ? nearKerb(x, dx, -40) || nearKerb(x, dx, 15) : nearKerb(x, dx, -30) || nearKerb(x, dx, 25))
  const along =
    Math.abs(dz) > 0.98 && (dz > 0 ? [18.9, 42, 72] : [28.6, 52, 82]).some((b) => nearKerb(z, dz, b))
  if (!across && !along) return false
  const approaching = (v, size) => {
    const u = x - v.x,
      w = z - v.z
    const f = u * v.dx + w * v.dz
    if (f < -size || f > size + 11) return false
    const side = (u * v.dz - w * v.dx) * (dx * v.dz - dz * v.dx)
    return side < 0 && side > -12
  }
  return Boolean((bus && approaching(bus, 5.9)) || cars?.some((car) => approaching(car, 2.5)))
}
