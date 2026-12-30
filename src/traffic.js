// The outer carriageway travels clockwise, the inner one anticlockwise.
// Keep the turns circular so a car never cuts a corner or swings into the next lane.
function circuit(left, right, top, bottom, radius, reverse) {
  const w = right - left - 2 * radius,
    h = bottom - top - 2 * radius,
    q = (radius * Math.PI) / 2
  const length = 2 * (w + h) + 4 * q
  function pose(distance) {
    let d = (((reverse ? -distance : distance) % length) + length) % length
    let x = left + radius,
      z = top
    const sign = reverse ? -1 : 1
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        dx = Math.cos(a),
        dz = Math.sin(a),
        side = i % 2 ? h : w
      if (d <= side) return { x: x + d * dx, z: z + d * dz, dx: sign * dx, dz: sign * dz, turn: false }
      x += side * dx - radius * dz
      z += side * dz + radius * dx
      d -= side
      const angle = a + Math.min(q, d) / radius
      x += radius * Math.sin(angle)
      z -= radius * Math.cos(angle)
      if (d <= q || i === 3)
        return { x, z, dx: sign * Math.cos(angle), dz: sign * Math.sin(angle), turn: true }
      d -= q
    }
  }
  return { length, pose }
}

const lanes = [circuit(-37.4, 22.4, 44.5, 109.45, 8, false), circuit(-32.6, 17.6, 79.45, 104.55, 4.5, true)]
export function commuter(i, length) {
  const lane = lanes[i % 2]
  const d = lane.length * (i % 2 ? 0.12 + Math.floor(i / 2) / 3 : 0.06 + i / 8)
  return {
    d,
    pose: lane.pose,
    lap: lane.length,
    speed: 0,
    cruise: 5.3 + i * 0.13,
    l: length / 2 + 0.12,
    w: 1.1,
    ...lane.pose(d),
  }
}
export function intersects(a, b, gap = 0) {
  const x = b.x - a.x,
    z = b.z - a.z
  const c = Math.abs(a.dx * b.dx + a.dz * b.dz),
    s = Math.abs(a.dz * b.dx - a.dx * b.dz)
  return (
    Math.abs(x * a.dx + z * a.dz) < a.l + c * b.l + s * b.w + gap &&
    Math.abs(x * a.dz - z * a.dx) < a.w + s * b.l + c * b.w + gap &&
    Math.abs(x * b.dx + z * b.dz) < b.l + c * a.l + s * a.w + gap &&
    Math.abs(x * b.dz - z * b.dx) < b.w + s * a.l + c * a.w + gap
  )
}
export const x5 = (x, z, a) => ({ x, z, dx: Math.sin(a), dz: Math.cos(a), l: 2.48, w: 1.02 })
export const large = (pose) => ({ ...pose, l: 5.74, w: 1.34 })
export function nearBody(c, p, r = 0.29) {
  const x = p.x - c.x,
    z = p.z - c.z
  return Math.abs(x * c.dx + z * c.dz) < c.l + r && Math.abs(x * c.dz - z * c.dx) < c.w + r
}
// Reserve the full turning envelope before either vehicle enters. A car
// already in the junction clears it while the bus waits at the approach.
function corner(b) {
  if (b.z > 56 || b.z < 37) return 0
  return b.x > 9 ? 1 : b.x < -24 ? -1 : 0
}
export function busBlocked(cars, pose) {
  const zone = corner(pose)
  const coach = large(pose)
  return cars.some((c) => (zone && corner(c) === zone) || intersects(c, coach, 0.04))
}
export function advance(cars, dt, bus, player, vehicle, people) {
  const coach = large(bus)
  for (const car of cars) {
    const blocked = (d, gap) => {
      const box = { ...car.pose(d), l: car.l, w: car.w }
      const zone = corner(box)
      if (zone && corner(car) !== zone && (zone === 1 ? bus.x > 6 && bus.z > 30 : bus.x < -17 && bus.z > 31))
        return true
      return (
        (player && nearBody(box, player, 0.29 + gap)) ||
        people.some((p) => nearBody(box, p, p.r + gap)) ||
        (vehicle && intersects(box, vehicle, gap)) ||
        intersects(box, coach, gap) ||
        cars.some((other) => other !== car && intersects(box, other, gap))
      )
    }
    const horizon = 0.54 + (car.speed * car.speed) / 9
    const target = blocked(car.d + horizon, 0.27) ? 0 : car.pose(car.d + 1.75).turn ? 3.9 : car.cruise
    car.speed += Math.max(-5 * dt, Math.min(target - car.speed, 2.35 * dt))
    const next = car.d + car.speed * dt
    if (blocked(next, 0.035)) {
      car.speed = 0
      continue
    }
    car.d = next
    Object.assign(car, car.pose(next))
  }
}
