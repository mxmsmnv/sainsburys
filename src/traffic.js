import { bend, bendLength } from './bends.js'
import { intersects, merging } from './footprint.js'
export { intersects }
// The outer carriageway travels clockwise, the inner one anticlockwise.
// Bends ease in and out, so a car never snaps round a corner or swings into the next lane.
export function circuit(left, right, top, bottom, radius, reverse) {
  const w = right - left - 2 * radius,
    h = bottom - top - 2 * radius,
    q = bendLength(radius)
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
      x += side * dx
      z += side * dz
      d -= side
      if (d <= q || i === 3) {
        const { along, across, angle } = bend(radius, d)
        x += along * dx - across * dz
        z += along * dz + across * dx
        return { x, z, dx: sign * Math.cos(a + angle), dz: sign * Math.sin(a + angle), turn: true }
      }
      x += radius * (dx - dz)
      z += radius * (dz + dx)
      d -= q
    }
  }
  return { length, pose }
}

export const lengths = { mini: 3.1, evoque: 4.37, porsche: 4.32, defender: 4.75, ford: 4.3, audi: 4.44, compact: 3.58, hatch: 3.96, minivan: 4.47, ambulance: 5.51 }
// The three parking strips leave the crossings clear. The garden loop runs anticlockwise.
// Static obstacles use the same oriented footprint as moving cars.
export const parkedCars = [
  [-20, 73.25, 1, 0, 'ford', 0x3b5266, 'LK64 ZEF'],
  [-14, 73.25, 1, 0, 'compact', 0xffffff, 'LG16 VTS'],
  [-2, 73.25, 1, 0, 'porsche', 0xffffff, 'FLA 746T'],
  [4, 73.25, 1, 0, 'defender', 0xffffff, 'LT21 JBX'],
  [-31.3, 55.95, 0, 1, 'hatch', 0xffffff, 'LR65 BCM'],
  [-31.3, 61.05, 0, 1, 'audi', 0xc4c2ba, 'LE52 WHN'],
  [16.3, 55.95, 0, -1, 'ford', 0x173a31, 'LL14 ZYU'],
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
  return b.x > 27 ? 0 : b.x > 9 ? 1 : b.x < -24 ? -1 : 0
}
export function busBlocked(cars, pose) {
  const zone = corner(pose)
  const coach = large(pose)
  return cars.some((c) => (zone && corner(c) === zone) || intersects(c, coach, 0.04) || (c.keep && intersects(c.keep, coach, 0.04)))
}
// Zebra crossings on the two garden streets. Nobody waits on the stripes.
const zebras = [-35, 20].flatMap((x) => [65, 92].map((z) => ({ x, z, dx: 0, dz: 1, l: 1.2, w: 5 })))
const standoff = 1.35
export function advance(cars, dt, bus, player, vehicle, people, seconds, grip = 1, park = null) {
  const coaches = (Array.isArray(bus) ? bus : [bus]).map(large)
  park?.watch(coaches, dt, vehicle)
  for (const car of cars) {
    const at = (d) => ({ ...car.pose(d), l: car.l, w: car.w })
    const reserved = (box) => {
      const zone = corner(box)
      if (!car.keep && merging(box) && !merging(car) && cars.some((o) => o !== car && !o.trip !== !car.trip && (merging(o) || (o.keep && o.trip.site === 'yard')))) return true
      return (
        zone &&
        corner(car) !== zone &&
        coaches.some((b) => (zone === 1 ? b.x > 6 && b.z > 30 : b.x < -17 && b.z > 31))
      )
    }
    const blocked = (d, gap) => {
      const box = at(d)
      return (
        reserved(box) ||
        (player && nearBody(box, player, 0.29 + gap)) ||
        people.some((p) => nearBody(box, p, p.r + gap)) ||
        (vehicle && intersects(box, vehicle, gap)) ||
        coaches.some((coach) => intersects(box, coach, gap)) ||
        cars.some((other) => other !== car && (intersects(box, other, gap) || (other.keep && intersects(box, other.keep, gap))))
      )
    }
    // Let the player out of the bay. Anyone already level with it drives on.
    const giveWay = vehicle?.keep && (vehicle.x - car.x) * car.dx > 0 && !intersects(car, { ...vehicle.keep, x: vehicle.x, l: 2.6 })
    // Free road ahead, far enough to brake gently from cruising speed.
    const view = 5 + (car.speed * car.speed) / (3.2 * grip)
    // What lies beyond the next planned stop does not matter yet.
    const due = park ? park.hold(car, dt, coaches) : Infinity
    let clear = Infinity
    for (let d = 0.5; d <= Math.min(view, due + 0.4); d += 0.75)
      if (blocked(car.d + d, 0.09) || (giveWay && intersects(at(car.d + d), vehicle.keep))) {
        clear = Math.max(0, d - 0.75)
        break
      }
    let room = clear - standoff
    if (room < Infinity) {
      // Wait before a zebra when the queue beyond it leaves no space for the whole car.
      const rest = at(car.d + Math.max(0, room))
      const stripes = zebras.find((z) => intersects(rest, z) && !intersects(car, z))
      if (stripes) {
        const depth = Math.abs(stripes.z - car.z) - stripes.l - car.l - 0.4
        room = Math.min(room, Math.max(0, depth))
      }
    }
    for (const z of zebras) {
      const depth = (z.z - car.z) * car.dz
      if (Math.abs(z.x - car.x) > 5 || depth < 0 || depth > 13 || intersects(car, z)) continue
      // Cross only when the car in front has moved on and left a full space behind it.
      const beyond = at(car.d + depth + z.l + car.l + standoff + 0.4)
      if (cars.some((o) => o !== car && o.speed < 3 && intersects(beyond, o, 0.3)))
        room = Math.min(room, Math.max(0, depth - z.l - car.l - 0.4))
    }
    room = Math.min(room, due)
    const pace = Math.min(car.pace || 9, car.pose(car.d + 1.5).pace || 9)
    const free = Math.min(pace, car.pose(car.d + 2.6).turn || car.turn ? 3.7 : car.cruise)
    const comfort = Math.sqrt(2 * 2.1 * grip * Math.max(0, room))
    const target = Math.min(free * grip, comfort, signalLimit(car, seconds))
    // Ease off for a bend, brake properly for a queue, and pull away progressively.
    const limit = room < 0.6 ? 6 : 3.4
    car.speed += Math.max(-limit * grip * dt, Math.min((target - car.speed) * Math.min(1, 5 * dt), 1.7 * dt))
    if ((target === 0 || room < 0.05) && car.speed < 0.12) car.speed = 0
    car.braking = target < car.speed - 0.15 || car.speed < 0.05
    const next = car.d + car.speed * dt
    if (blocked(next, 0.035)) {
      car.speed = 0
      continue
    }
    car.d = next
    car.turned = (car.turned || 0) + (car.back ? -1 : 1) * car.speed * dt
    car.pace = car.back = undefined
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
