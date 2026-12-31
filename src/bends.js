// A right-angle bend that winds the steering on and off instead of snapping to a fixed radius.
// `reach` is the distance from the corner point to where the straight ends on either side.
const ramp = 0.32
const steps = 96

function trace() {
  // Unit curvature profile: ramp up, hold, ramp down. Its area is 1 - ramp.
  const k = (Math.PI / 2) / (1 - ramp)
  const rows = [[0, 0, 0]]
  let angle = 0, along = 0, across = 0
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps
    const turn = k * Math.min(1, t / ramp, (1 - t) / ramp)
    const mid = angle + turn / steps / 2
    along += Math.cos(mid) / steps
    across += Math.sin(mid) / steps
    angle += turn / steps
    rows.push([along, across, angle])
  }
  return rows
}
const unit = trace()
// By symmetry the bend covers the same distance along both streets.
const size = unit[steps][0]

export const bendLength = (reach) => reach / size

export function bend(reach, distance) {
  const scale = reach / size
  const t = Math.max(0, Math.min(1, distance / scale)) * steps
  const i = Math.min(steps - 1, Math.floor(t)), u = t - i
  const [a, b] = [unit[i], unit[i + 1]]
  const at = (k) => a[k] + (b[k] - a[k]) * u
  return { along: at(0) * scale, across: at(1) * scale, angle: Math.min(Math.PI / 2, at(2)) }
}
