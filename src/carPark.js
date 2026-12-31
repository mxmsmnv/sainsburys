import { bend, bendLength } from './bends.js'
import { intersects, merging } from './footprint.js'
// Sloane Street car park. Its cars back out, join the traffic, drive round the district
// and come home to the same bay. This file holds only the ground plan and the routes.
export const yard = { left: 33.3, right: 60.8, top: 24.7, bottom: 44.1, gate: [28.4, 39.6], lane: [32.6, 36.2] }
const [wayIn, wayOut] = yard.lane
const rows = [28, 40.8]
// Sixteen bays. Even numbers face north, odd numbers south.
export const bays = Array.from({ length: 16 }, (_, i) => ({ x: 37.2 + Math.floor(i / 2) * 3, z: rows[i % 2], north: i % 2 === 0 }))
// Model, paint, registration and bay.
export const visitors = [
  ['hatch', 0x7a1f2b, 'LB22 WKE', 4],
  ['audi', 0x2c3440, 'LR19 PJD', 9],
  ['compact', 0xe9b63a, 'LN70 CUX', 8],
  ['ford', 0x2d5f8a, 'LD18 GVO', 3],
  ['minivan', 0xc9cdd0, 'LE68 TAY', 13],
  // A negative place is a bay in front of the store.
  ['ford', 0xe9edf1, 'LB13 KTX', -8.56],
  ['compact', 0x4f7f8c, 'LV20 RHA', 'deck'],
  ['audi', 0xffffff, 'LT51 EWV', -2.49],
  ['hatch', 0xd8dadb, 'LO23 FNC', 'deck'],
]
export const residents = [
  ['defender', 0x3c4a3a, 'LJ71 BDX', 1],
  ['mini', 0xb8342c, 'LS15 MNR', 6],
  ['evoque', 0xf1f1ee, 'LK20 ZWE', 11],
  ['porsche', 0x51565c, 'LP66 RSH', 12],
  ['hatch', 0x35506b, 'LG14 OYC', 15],
  ['audi', 0xd9d9d6, 'LC23 HVF', 0],
]
const half = { mini: 1.55, evoque: 2.19, porsche: 2.16, defender: 2.38, ford: 2.15, audi: 2.22, compact: 1.79, hatch: 1.98, minivan: 2.24 }
export const standing = residents.map(([model, , , bay]) => {
  const { x, z, north } = bays[bay]
  return { x, z, dx: 0, dz: north ? -1 : 1, l: half[model], w: 1.02 }
})
export const inYard = (x, z) =>
  x < yard.left + 0.6
    ? x > 25 && z > yard.gate[0] + 0.3 && z < yard.gate[1] - 0.3
    : x < yard.right - 0.45 && z > yard.top + 0.45 && z < yard.bottom - 0.45

// Straight legs joined by eased bends. A corner lists x, z and the reach of its bend.
function trace(points, back) {
  const pieces = []
  const unit = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]
  }
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      [ux, uz, l] = unit(a, b)
    const from = i > 1 ? a[2] : 0,
      to = b[2] || 0
    pieces.push({
      length: l - from - to,
      at: (s) => ({ x: a[0] + ux * (from + s), z: a[1] + uz * (from + s), dx: ux, dz: uz, turn: false }),
    })
    if (!to) continue
    const [vx, vz] = unit(b, points[i + 1])
    pieces.push({
      length: bendLength(to),
      at: (s) => {
        const { along, across, angle } = bend(to, s)
        const c = Math.cos(angle),
          n = Math.sin(angle)
        return {
          x: b[0] - ux * to + ux * along + vx * across,
          z: b[1] - uz * to + uz * along + vz * across,
          dx: ux * c + vx * n,
          dz: uz * c + vz * n,
          turn: true,
        }
      },
    })
  }
  if (back)
    for (const p of pieces) {
      const ahead = p.at
      p.at = (s) => {
        const o = ahead(s)
        return { ...o, dx: -o.dx, dz: -o.dz, back: true, pace: 1.3 }
      }
    }
  return pieces
}
// Everyone shares the big clockwise circuit once they leave.
const circuit = [
  [22.4, 109.45, 8],
  [-37.4, 109.45, 8],
  [-37.4, 21.5, 7],
]
// A gentle move sideways while driving along one axis.
function shift(from, to, along) {
  const dx = to[0] - from[0],
    dz = to[1] - from[1]
  const run = along === 'x' ? Math.abs(dx) : Math.abs(dz),
    side = along === 'x' ? dz : dx,
    way = Math.sign(along === 'x' ? dx : dz)
  return {
    length: run,
    at: (d) => {
      const t = d / run,
        ease = t * t * (3 - 2 * t),
        slope = (side * 6 * t * (1 - t)) / run,
        k = Math.hypot(1, slope)
      return along === 'x'
        ? { x: from[0] + way * d, z: from[1] + side * ease, dx: way / k, dz: slope / k, turn: true }
        : { x: from[0] + side * ease, z: from[1] + way * d, dx: slope / k, dz: way / k, turn: true }
    },
  }
}
function join(pieces, slow) {
  let length = 0
  for (const p of pieces) {
    p.start = length
    length += p.length
  }
  const pose = (distance) => {
    const d = ((distance % length) + length) % length
    let i = pieces.length - 1
    while (pieces[i].start > d) i--
    const o = pieces[i].at(d - pieces[i].start)
    if (!o.pace && slow(o)) o.pace = 2.7
    return o
  }
  const find = (test, from = 0) => {
    let d = from
    while (!test(pose(d)) && d < length) d += 0.1
    return d
  }
  return { length, pose, find }
}
const span = (list) => list.reduce((n, p) => n + p.length, 0)

export function roundTrip(bay) {
  const { x, z, north } = bays[bay]
  // North bays back across to the exit lane. South bays only reach the near lane, then drift over.
  const out = north ? wayOut : wayOut - 1.5
  const backing = trace([[x, z], [x, out, 4.2], [x + 4.6, out]], true)
  const drift = north ? [] : [shift([x + 4.6, out], [x - 1.9, wayOut], 'x')]
  const away = trace([
    [x + 4.6 - span(drift), wayOut],
    [22.4, wayOut, 4.8],
    ...circuit,
    [22.4, 21.5, 7],
    [22.4, wayIn, 3.8],
    [x, wayIn, 4.2],
    [x, z],
  ])
  const trip = join([...backing, ...drift, ...away], (o) => o.x > 26)
  const turned = span(backing)
  const line = trip.find((o) => o.x <= 28.9, turned)
  const entry = trip.find((o) => o.x > 22.41 && o.z < wayIn && o.dx > 0.02 && o.z > 28, line + 200) - 0.8
  return {
    ...trip,
    site: 'yard',
    // Traffic coming down Sloane Street towards the exit.
    traffic: (o) => o.x > 19 && o.x < 25 && o.dz > 0.3 && o.z > wayOut - 13 && o.z < wayOut + 4,
    coach: (o) => o.x > 19 && o.z > wayOut - 16 && o.z < wayOut + 9,
    // Kept clear while pulling out. Half sizes run along the street.
    out: { x: 22.6, z: wayOut + 3.4, dx: 0, dz: 1, l: 5.4, w: 1.4 },
    stops: [['dwell', 0], ['pause', turned], ['yield', line], ['release', line + 9], ['claim', entry], ['home', trip.length]],
  }
}
// The covered car park beside the store. Cars turn round out of sight.
export const deck = { in: 22.8, out: 25.5, front: 16.9, back: 12.7 }
export function deckTrip(level = 0) {
  const home = deck.out + level * 3,
    turn = 3 - level * 6
  const trip = join(
    [
      ...(level ? [shift([home, 2], [deck.out, 11], 'z')] : []),
      ...trace([[deck.out, level ? 11 : 5], [deck.out, 16.6]]),
      shift([deck.out, 16.6], [22.4, 27.6], 'z'),
      ...trace([
        [22.4, 27.6],
        ...circuit,
        [deck.in, 21.5, 4],
        [deck.in, turn, 1.35],
        [home, turn, 1.35],
        [home, level ? 2 : 5],
      ]),
    ],
    (o) => o.x > 20 && o.z < 19,
  )
  const line = trip.find((o) => o.z >= 16.2)
  return {
    ...trip,
    site: 'deck',
    traffic: (o) => o.x > 11 && o.x < 25 && o.z > 18 && o.z < 25,
    coach: (o) => o.x > 6 && o.z < 31,
    out: { x: 21.4, z: 23.4, dx: 0, dz: 1, l: 5, w: 4 },
    stops: [['dwell', 0], ['yield', line], ['release', line + 14], ['claim', trip.find((o) => o.x > 11.5 && o.z < 23, 200)], ['home', trip.length]],
  }
}
// Two bays in front of the store. Cars drive straight out and reverse back in.
export function forecourtTrip(x) {
  const lane = 21.5,
    reach = 4.2
  const ahead = trace([[x, 16], [x, lane, reach], [22.4, lane, 7], ...circuit, [x + 4.6, lane]])
  const trip = join([...ahead, ...trace([[x + 4.6, lane], [x, lane, reach], [x, 16]], true)], (o) => o.z < lane - 0.05 && o.x < 9 && o.x > -14)
  const beside = trip.find((o) => o.z < 22 && o.z > 21 && o.dx > 0.99 && o.x > x - 2, 200)
  const again = trip.find((o) => o.dx > 0.999 && o.x >= x + reach + 0.3)
  return {
    ...trip,
    site: 'front' + x,
    traffic: (o) => o.x > x - 17 && o.x < x + 7 && o.z > 18 && o.z < 23,
    coach: (o) => o.x > x - 20 && o.x < x + 11 && o.z < 24,
    out: { x: x + 3.4, z: lane, dx: 1, dz: 0, l: 5.4, w: 1.4 },
    keep: { x: x + 1.5, z: lane, dx: 1, dz: 0, l: 6.5, w: 1.2 },
    // Somebody close behind means another lap: carry on along the street.
    skip: { from: trip.find((o) => o.x >= x + 4.5 && o.dx > 0.99, beside), to: again },
    stops: [['dwell', 0], ['yield', 0.5], ['release', again], ['reserve', beside], ['pause', span(ahead)], ['home', trip.length]],
  }
}

// One car at a time manoeuvres at each site. Others wait in their bay or on the street.
export function carPark(cars) {
  const owners = {}
  // A bus waiting in a queue or at its stop does not hold anyone back.
  let seen = [],
    moving = []
  function watch(coaches, dt, driver) {
    leaving = driver?.keep
    moving = coaches.filter((b, i) => !seen[i] || Math.hypot(b.x - seen[i].x, b.z - seen[i].z) > 0.3 * dt)
    buses = coaches
    seen = coaches.map(({ x, z }) => ({ x, z }))
  }
  let buses = [],
    leaving = null
  // Measured along the box: a car turning out of the lane still counts.
  const occupied = (car, box, gap = 0.2) =>
    cars.some((o) => o !== car && intersects(box, o, gap)) || buses.some((b) => intersects(box, b, gap))
  function hold(car, dt, coaches) {
    const { trip } = car
    if (!trip) return Infinity
    const spare = !owners[trip.site] || owners[trip.site] === car
    const [kind, at] = trip.stops[car.step]
    const room = car.base + at - car.d
    const stopped = room <= 0.15 && car.speed <= 0.05
    const proceed = () => {
      car.step++
      return hold(car, 0, coaches)
    }
    if (kind === 'dwell') {
      car.wait -= dt
      if (car.wait > 0 || !spare) return 0
      owners[trip.site] = car
      return proceed()
    }
    if (kind === 'release') {
      if (room > 0) return Infinity
      delete owners[trip.site]
      car.keep = null
      return proceed()
    }
    if (kind === 'claim') {
      if (room > 9 || !spare) return Math.max(0, room)
      owners[trip.site] = car
      return proceed()
    }
    if (kind === 'reserve') {
      if (room > 0) return Infinity
      // Decide while there is still room to stop comfortably beside the bay.
      const left = car.base + trip.stops[car.step + 1][1] - car.d
      // The player pulling out next door goes first.
      if (!occupied(car, trip.keep, 1) && !(leaving && intersects(trip.keep, leaving)) && car.speed ** 2 < 6 * left) {
        car.keep = trip.keep
        return proceed()
      }
      if (car.d - car.base < trip.skip.from) return Infinity
      // Same spot on the street, one lap on.
      car.d += trip.skip.to - trip.skip.from
      return Infinity
    }
    if (room > 0.15) return room
    if (!stopped) return 0
    if (kind === 'yield' && (cars.some((o) => o !== car && o.speed > 0.25 && trip.traffic(o)) || moving.some(trip.coach) || occupied(car, trip.out) || (trip.site === 'yard' && cars.some((o) => !o.trip && merging(o))))) return 0
    if (kind === 'yield') car.keep = trip.out
    if (kind !== 'home') return proceed()
    delete owners[trip.site]
    car.keep = null
    car.base += trip.length
    car.step = 0
    car.visits++
    car.wait = 14 + ((car.visits * 23 + car.order * 11) % 34)
    return 0
  }
  const free = () =>
    bays.length - residents.length - cars.filter((c) => c.trip?.site === 'yard' && c.step === 0).length
  return { hold, free, watch }
}
export function visitor(i) {
  const [model, , , place] = visitors[i]
  const trip = place === 'deck' ? deckTrip(visitors.slice(0, i).filter((v) => v[3] === 'deck').length) : place < 0 ? forecourtTrip(place) : roundTrip(place)
  return {
    trip,
    order: i,
    step: 0,
    base: 0,
    visits: 0,
    wait: 3 + i * 9,
    d: 0,
    // Until its bay is free a car looks on along the street, never back into the queue behind it.
    pose(d) {
      const waiting = trip.skip && trip.stops[this.step][0] === 'reserve' && d - this.base > trip.skip.from
      return trip.pose(waiting ? d + trip.skip.to - trip.skip.from : d)
    },
    lap: trip.length,
    speed: 0,
    cruise: 5.1 + (i % 5) * 0.12,
    l: half[model] + 0.12,
    w: 1.1,
    ...trip.pose(0),
  }
}
