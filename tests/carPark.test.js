import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, busBlocked, commuter, intersects, large, nearBody, parkedCars } from '../src/traffic.js'
import { bays, carPark, residents, standing, visitor, visitors } from '../src/carPark.js'
import { BusRoute, localPoint, sample, stops } from '../src/busRoute.js'

test('Car park bays are clear and every round trip is continuous', () => {
  const used = [...visitors, ...residents].map((v) => v[3]).filter((n) => n >= 0)
  assert.equal(new Set(used).size, used.length)
  assert(used.every((n) => bays[n]))
  for (const [i, v] of visitors.entries()) {
    const car = visitor(i),
      { trip } = car
    let last = trip.pose(0)
    for (let d = 0; d < trip.length; d += 0.05) {
      const pose = trip.pose(d)
      assert(Math.hypot(pose.x - last.x, pose.z - last.z) < 0.06, `${v[0]} jumps at ${d}`)
      assert(pose.dx * last.dx + pose.dz * last.dz > 0.99, `${v[0]} snaps round at ${d}`)
      const box = { ...pose, l: car.l, w: 1.02 }
      const others = visitors.filter((o) => o !== v && o[3] !== 'deck').map((o) => ({ ...visitor(visitors.indexOf(o)), w: 1.02 }))
      const hit = [{ x: -5.4, z: 16, dx: 0, dz: 1, l: 2.4, w: 0.98 }, { x: -11, z: 16, dx: 0, dz: 1, l: 1.55, w: 0.9 }, ...standing, ...others, ...parkedCars].find((o) => intersects(box, o))
      assert(!hit, `${v[0]} at ${pose.x.toFixed(1)},${pose.z.toFixed(1)} touches ${hit?.x},${hit?.z}`)
      last = pose
    }
  }
})

test('Visitors leave, drive round the district and park again for fifteen minutes without contact', () => {
  const cars = [...Array.from({ length: 9 }, (_, i) => commuter(i, 4.47, 9)), ...visitors.map((_, i) => visitor(i))]
  const park = carPark(cars),
    bus = new BusRoute(),
    second = new BusRoute()
  Object.assign(second, { stop: stops[2], pose: sample(stops[2], 0) })
  const start = cars.map((c) => c.d)
  for (let n = 0; n < 18000; n++) {
    advance(cars, 0.05, [bus.pose, second.pose], null, null, [], n * 0.05, 1, park)
    bus.step(0.05, (b) => busBlocked(cars, b) || intersects(large(b), large(second.pose), 0.4))
    second.step(0.05, (b) => busBlocked(cars, b) || intersects(large(b), large(bus.pose), 0.4))
    for (const [i, c] of cars.entries()) {
      if (c.trip?.site === 'deck' && c.z < 11) continue
      assert(!intersects(c, large(bus.pose)) && !intersects(c, large(second.pose)), `Bus contact with ${i} at ${n}`)
      const other = cars.slice(i + 1).find((d) => (d.trip?.site !== 'deck' || d.z > 11) && intersects(c, d))
      assert(!other, `Contact ${i} at ${c.x},${c.z} step ${n}`)
    }
  }
  for (const [i, c] of cars.entries())
    if (c.trip) assert(c.visits >= (c.trip.site === 'deck' ? 1 : 2), `Visitor ${i} returned ${c.visits} times, now ${c.x},${c.z} step ${c.step}`)
    else assert(c.d - start[i] > c.lap * 3, `Car ${i} travelled ${c.d - start[i]}`)
})

test('A car with somebody close behind passes its bay at the store and goes round again', () => {
  for (const [gap, speed, from] of [[5.7, 1, 4], [5.98, 1, 2], [5.98, 0, 1], [5.4, 4.5, 9], [7, 4.5, 9], [9, 2, 6]]) {
    // The game copies each visitor onto its own body, so the test does too.
    const cars = [{ ...visitor(7) }, { ...visitor(8) }]
    const [guest, behind] = cars
    const nearest = (car, x) => {
      let best = 0
      for (let d = 200; d < car.lap; d += 0.05) {
        const o = car.pose(d)
        if (Math.abs(o.z - 21.5) < 0.01 && o.dx > 0.99 && Math.abs(o.x - x) < 0.04) best = d
      }
      return best
    }
    const place = (car, x, step) => {
      car.d = nearest(car, x)
      car.step = step
      car.speed = speed
      Object.assign(car, car.pose(car.d))
    }
    place(guest, guest.trip.keep.x - from, 3)
    place(behind, guest.x - gap, 3)
    // The player is pulling out of bay 04 and needs the lane in front of it.
    const player = { x: -5.4, z: 16.66, dx: 0, dz: -1, l: 2.48, w: 1.02, keep: { x: -6.6, z: 21.5, dx: 1, dz: 0, l: 5, w: 1.6 } }
    const park = carPark(cars)
    let still = 0, longest = 0
    for (let n = 0; n < 900; n++) {
      advance(cars, 0.05, [], null, player, [], n * 0.05, 1, park)
      assert(!intersects(guest, behind), `Contact with a gap of ${gap}`)
      still = guest.speed < 0.05 && guest.step === 3 ? still + 1 : 0
      longest = Math.max(longest, still)
    }
    assert(longest < 60, `Stuck beside the bay for ${longest * 0.05}s with a gap of ${gap}`)
  }
})

test('Nobody waiting for the bus stands in the way of a car', () => {
  for (const s of stops) {
    const p = localPoint(s, s.queue, s.kerb)
    for (const [i, v] of visitors.entries()) {
      const car = visitor(i)
      for (let d = 0; d < car.lap; d += 0.1)
        assert(!nearBody({ ...car.trip.pose(d), l: car.l, w: car.w }, p, 0.245 + 0.12), `${v[0]} meets the queue at ${s.name}`)
    }
    for (let d = 0; d < s.length; d += 0.1) assert(!nearBody(large(sample(s, d)), p, 0.26), `The bus brushes the queue at ${s.name}`)
  }
})
