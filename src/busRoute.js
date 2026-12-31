// Clockwise, left-hand traffic. Coordinates are the centre of the vehicle.
// A stop is always on the straight; the front door is 4.47 m ahead.
const radius = 9
const halfPi = Math.PI / 2
const cruiseSpeed = 6,
  bendSpeed = 4.7,
  acceleration = 2.45,
  braking = 2.5
const dwellAt = (stop) => (stop.index === 0 ? 12 : 8)

// Limit speed early enough to brake before each bend and before the next stop.
function speedLimit(stop, distance) {
  const bend = stop.first - distance
  const turnLimit =
    bend < -radius * halfPi ? cruiseSpeed : Math.sqrt(bendSpeed ** 2 + 2 * braking * Math.max(0, bend))
  return Math.min(cruiseSpeed, turnLimit, Math.sqrt(2 * braking * (stop.length - distance)))
}
export const stops = [
  { name: 'Sainsbury’s', x: -2.4, z: 21.45 },
  { name: 'Sloane Street', x: 22.84, z: 35.6 },
  { name: 'Hans Crescent', x: 6.6, z: 50.36 },
  { name: 'Hans Road', x: -38.3, z: 35.7 },
].map((stop, index) => {
  const a = index * halfPi
  const dx = Math.cos(a),
    dz = Math.sin(a)
  return { ...stop, a, dx, dz, index }
})

export function localPoint({ x, z, dx, dz }, forward, left) {
  return { x: x + dx * forward + dz * left, z: z + dz * forward - dx * left }
}

for (const s of stops) {
  const end = stops[(s.index + 1) % stops.length]
  const x = end.x - s.x,
    z = end.z - s.z
  s.first = x * s.dx + z * s.dz - radius
  s.length = s.first + radius * halfPi + x * end.dx + z * end.dz - radius
  s.door = localPoint(s, 4.47, s.index === 1 ? 3.15 : 2.67)
}

export function sample(s, distance) {
  const corner = Math.max(0, distance - s.first)
  const turn = Math.min(halfPi, corner / radius)
  const a = s.a + turn
  const p = localPoint(
    s,
    Math.min(distance, s.first) + radius * Math.sin(turn),
    -radius * (1 - Math.cos(turn)) - Math.max(0, corner - radius * halfPi),
  )
  return { ...p, dx: Math.cos(a), dz: Math.sin(a), a, turning: turn > 0 && turn < halfPi }
}

// Separating axes for both oriented footprints, including the turning bus.
export function overlaps(bus, x, z, angle = 0, length = 0.29, width = 0.29) {
  const u = x - bus.x,
    v = z - bus.z
  if (Math.abs(u) > 7 + length || Math.abs(v) > 7 + length) return false
  const fx = Math.sin(angle),
    fz = Math.cos(angle)
  const c = Math.abs(fx * bus.dx + fz * bus.dz)
  const s = Math.abs(fx * bus.dz - fz * bus.dx)
  return (
    Math.abs(u * bus.dx + v * bus.dz) < 5.74 + c * length + s * width &&
    Math.abs(u * bus.dz - v * bus.dx) < 1.335 + s * length + c * width &&
    Math.abs(u * fx + v * fz) < length + 5.74 * c + 1.335 * s &&
    Math.abs(u * fz - v * fx) < width + 5.74 * s + 1.335 * c
  )
}

export class BusRoute {
  stop = stops[0]
  pose = sample(this.stop, 0)
  dwell = dwellAt(this.stop)
  remaining = this.dwell
  distance = 0
  speed = 0
  travel = 0
  blocked = false
  elapsed = 0
  braking = false

  // Pick a moving service on the approaches to the store. These two sections
  // are clear of the initial cross traffic. Free drive needs bay 04 clear too.
  startJourney(driving, phase = Math.random()) {
    if (this.travel || this.elapsed) return
    const inbound = !driving && phase < 0.65
    this.stop = inbound ? stops.at(-1) : stops[0]
    this.dwell = dwellAt(this.stop)
    this.remaining = 0
    if (inbound) {
      const toStop = 3 + (37 * phase) / 0.65
      this.distance = this.stop.length - toStop
    } else {
      this.distance = driving ? 11 + 11 * phase : 0.7 + (23 * (phase - 0.65)) / 0.35
    }
    this.travel = this.distance
    this.pose = sample(this.stop, this.distance)
    this.speed = Math.min(Math.sqrt(2 * acceleration * this.distance), speedLimit(this.stop, this.distance))
  }
  get signalling() {
    const bend = this.stop.first - this.distance
    return this.remaining === 0 && (this.distance < 4 || (bend < 9 && bend > -halfPi * radius))
  }
  get next() {
    return stops[(this.stop.index + 1) % stops.length]
  }
  get open() {
    return this.remaining > 1 && this.remaining < this.dwell - 0.65
  }
  get doors() {
    return Math.max(0, Math.min(1, (this.dwell - this.remaining) / 0.65, this.remaining / 0.85))
  }
  estimate(stop) {
    if (stop === this.stop && this.remaining > 0) return 0
    let eta = this.remaining + (this.stop.length - this.distance) / 4.7 + (this.speed < 1 ? 1 : 0)
    for (let s = this.next; s !== stop; s = stops[(s.index + 1) % stops.length]) {
      eta += s.length / 4.7 + dwellAt(s) + 1
    }
    return Math.ceil(eta)
  }
  step(dt, obstructed) {
    this.elapsed += dt
    if (this.remaining > 0) {
      this.remaining = Math.max(0, this.remaining - dt)
      return
    }
    const left = this.stop.length - this.distance
    const target = speedLimit(this.stop, this.distance)
    this.braking = target < this.speed
    this.speed = Math.min(this.speed + acceleration * dt, target)
    const move = Math.min(left, this.speed * dt)
    const candidate = sample(this.stop, this.distance + move)
    this.blocked = obstructed(candidate)
    if (this.blocked) {
      this.braking = true
      this.speed = 0
      return
    }
    this.travel += move
    this.distance += move
    this.pose = candidate
    if (move >= left) {
      this.stop = this.next
      this.speed = this.distance = 0
      this.dwell = this.remaining = dwellAt(this.stop)
    }
  }
}
