// The outer carriageway travels clockwise, the inner one anticlockwise.
// Keep the turns circular so a car never cuts a corner or swings into the next lane.
export function circuit(left, right, top, bottom, radius, reverse) {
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

export const lengths = { mini: 3.1, evoque: 4.37, porsche: 4.32, defender: 5.018, ford: 4.3, audi: 4.44, compact: 3.58, hatch: 3.96, minivan: 4.47 }
// The three parking strips leave the crossings clear. The garden loop runs anticlockwise.
// Static obstacles use the same oriented footprint as moving cars.
export const parkedCars = [
  [-20, 73.25, 1, 0, 'ford', 0x3b5266, 'LK64 ZEF'],
  [-14, 73.25, 1, 0, 'compact', 0xffffff, 'LG16 VTS'],
  [-2, 73.25, 1, 0, 'porsche', 0xffffff, 'FLA 746T'],
  [4, 73.25, 1, 0, 'defender', 0xffffff, 'LT21 JBX'],
  [-31.3, 55.6, 0, 1, 'hatch', 0xffffff, 'LR65 BCM'],
  [-31.3, 61.05, 0, 1, 'audi', 0xc4c2ba, 'LE52 WHN'],
  [16.3, 55.6, 0, -1, 'ford', 0x173a31, 'LL14 ZYU'],
  [16.3, 61.05, 0, -1, 'compact', 0xffffff, 'LB17 DMP'],
].map(([x, z, dx, dz, model, color, plate]) => ({ x, z, dx, dz, model, color, plate, w: 1.02, l: lengths[model] / 2 }))
export const cycleTrack = circuit(-30.68, 15.68, 81.32, 102.68, 2.58, true)

const lanes = [circuit(-37.4, 22.4, 44.5, 109.45, 8, false), circuit(-32.6, 17.6, 79.45, 104.55, 4.5, true)]
export function commuter(i, length, count = 7) {
  const lane = lanes[i % 2]
  const d = lane.length * (i % 2 ? 0.12 + Math.floor(i / 2) / Math.floor(count/2) : 0.06 + Math.floor(i/2)/Math.ceil(count/2))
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
// Distance from the leading bumper to someone in, or entering, our lane.
// Keep a pedestrian alongside the doors free to wait while the car clears.
export function crossingLimit(body, people, reverse) {
  let limit = Infinity
  for (const person of people) {
    const x = person.x - body.x,
      z = person.z - body.z
    const forward = (reverse ? 1 : -1) * (x * body.dx + z * body.dz)
    if (forward < body.l || forward > 13) continue
    const side = x * body.dz - z * body.dx
    const transverse = (person.vx || 0) * body.dz - (person.vz || 0) * body.dx
    // Look ahead until the person clears the near edge of the lane.
    const reach = body.w + person.r + 0.18
    if (
      Math.abs(side) > reach &&
      (side * transverse >= 0 || Math.abs(side) - reach > 1.7 * Math.abs(transverse))
    )
      continue
    const gap = forward - body.l - person.r - 0.85
    limit = Math.min(limit, Math.sqrt(16 * Math.max(0, gap)))
  }
  return limit
}
// Project only the leading end. A following vehicle must never prevent
// reversing away from a blocked junction or steering out of a tight space.
export function approachLimit(body, obstacles, reverse, steering) {
  const direction = reverse ? 1 : -1
  const probe = { ...body, w: body.w - 0.08 }
  const clear = (distance) => {
    probe.x = body.x + (direction * body.dx * distance) / 2
    probe.z = body.z + (direction * body.dz * distance) / 2
    probe.l = body.l + distance / 2
    return !obstacles.some((other) => intersects(probe, other))
  }
  if (clear(8)) return Infinity
  let lo = 0,
    hi = 8
  for (let i = 0; i < 7; i++) {
    const mid = (lo + hi) / 2
    if (clear(mid)) lo = mid
    else hi = mid
  }
  return Math.max(steering ? 1.25 : 0, Math.sqrt(16 * Math.max(0, lo - 1.25)))
}
export function blocksDriver(body, people) {
  return people.some((person) => nearBody(body, person, person.r + 0.08))
}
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
export function advance(cars, dt, bus, player, vehicle, people, seconds, grip=1) {
  const coaches = (Array.isArray(bus)?bus:[bus]).map(large)
  for (const car of cars) {
    const blocked = (d, gap) => {
      const box = { ...car.pose(d), l: car.l, w: car.w }
      const zone = corner(box)
      if (zone && corner(car) !== zone && coaches.some(bus=>zone === 1 ? bus.x > 6 && bus.z > 30 : bus.x < -17 && bus.z > 31))
        return true
      return (
        (player && nearBody(box, player, 0.29 + gap)) ||
        people.some((p) => nearBody(box, p, p.r + gap)) ||
        (vehicle && intersects(box, vehicle, gap)) ||
        coaches.some(coach=>intersects(box,coach,gap)) ||
        cars.some((other) => other !== car && intersects(box, other, gap))
      )
    }
    const horizon = 0.54 + (car.speed * car.speed) / (9*grip)
    const free = car.pose(car.d + 1.75).turn ? 3.9 : car.cruise
    const target = blocked(car.d+horizon,.27) ? 0 : Math.min(free*grip, signalLimit(car,seconds))
    car.braking = target < car.speed-.03 || target===0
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

// Paired crossings on the approaches to Hans Place. A clearance interval
// separates the two vehicle directions and the pedestrian release.
export function phaseAt(seconds, east) {
  const t = (seconds + (east ? 0 : 11)) % 36
  return {
    main: t < 11 ? 'green' : t < 14 ? 'amber' : t >= 35 ? 'ready' : 'red',
    side: t < 15 ? 'red' : t < 16 ? 'ready' : t < 21 ? 'green' : t < 24 ? 'amber' : 'red',
    walk: t >= 15 && t < 23,
  }
}

export function signalLimit(body, seconds) {
  if (seconds == null || body.turn) return Infinity
  const {x,z,dx,dz,l}=body
  const east=x>-7.5
  const centre=east?20:-35
  const phase=phaseAt(seconds,east)
  let distance, lamp
  if(Math.abs(dz)>.94 && Math.abs(x-centre)<5.05) {
    // Two consecutive stop lines: pedestrian crossing and junction.
    const line = dz>0 ? (z+l<63.1?63:71.5) : (z-l>82.9?83:67)
    distance=(line-z)*Math.sign(dz)-l
    lamp=phase.main
  } else if(Math.abs(dx)>.94 && Math.abs(z-77)<4.9 && dx*(centre-x)>0) {
    distance=Math.abs(centre-x)-5.65-l
    lamp=phase.side
  } else return Infinity
  if(distance<-.1 || distance>15 || lamp==='green') return Infinity
  if(lamp==='amber' && distance<(body.speed||0)**2/8+.38) return Infinity
  return Math.sqrt(8*Math.max(0,distance-.45))
}
