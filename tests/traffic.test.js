import test from 'node:test'
import assert from 'node:assert/strict'
import { busBlocked, commuter, advance, intersects, large, x5, nearBody } from '../src/traffic.js'
import { BusRoute } from '../src/busRoute.js'

test('Seven cars and route 14 circulate for ten minutes without contact or gridlock', () => {
  const cars = Array.from({ length: 7 }, (_, i) => commuter(i, 4.47)),
    bus = new BusRoute()
  const start = cars.map((c) => c.d)
  for (let n = 0; n < 12000; n++) {
    advance(cars, 0.05, bus.pose, null, null, [])
    bus.step(0.05, (b) => busBlocked(cars, b))
    for (const [i, c] of cars.entries()) {
      assert(!intersects(c, large(bus.pose)))
      assert(!cars.slice(i + 1).some((d) => intersects(c, d)))
    }
  }
  for (const [i, c] of cars.entries())
    assert(c.d - start[i] > c.lap * 7, 'Car ' + i + ' travelled ' + (c.d - start[i]))
  assert(bus.travel > 800, 'Bus travelled ' + bus.travel)
})

test('Cars queue before the crossing, then move off when the road clears', () => {
  for (const obstacle of ['walker', 'crowd', 'X5']) {
    const cars = [commuter(0, 4.47), commuter(2, 4.3)]
    const lead = cars[0]
    const point = lead.pose(lead.d + 15)
    const vehicle = x5(point.x, point.z, 0)
    const bus = new BusRoute()
    for (let n = 0; n < 1200; n++) {
      const wait = n < 960
      advance(
        cars,
        0.05,
        bus.pose,
        wait && obstacle === 'walker' ? point : null,
        wait && obstacle === 'X5' ? vehicle : null,
        wait && obstacle === 'crowd' ? [{ ...point, r: 0.3 }] : [],
      )
      assert(!intersects(cars[0], cars[1]))
      if (wait) {
        assert(obstacle === 'X5' ? !intersects(lead, vehicle) : !nearBody(lead, point))
        if (n === 959) assert.equal(lead.speed, 0)
      }
    }
    assert(lead.speed > 3)
  }
})
