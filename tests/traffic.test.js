import test from 'node:test'
import assert from 'node:assert/strict'
import {
  approachLimit,
  blocksDriver,
  crossingLimit,
  busBlocked,
  commuter,
  advance,
  intersects,
  large,
  x5,
  nearBody,
} from '../src/traffic.js'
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

test('Free drive starts clear of bay 04 without changing the shopping timetable', () => {
  const route = new BusRoute()
  const bayExit = x5(-5.4, 21.45, Math.PI)
  assert(intersects(large(route.pose), bayExit))
  route.startJourney(true, 0)
  assert(!intersects(large(route.pose), bayExit))
  assert.equal(route.doors, 0)
  const x = route.pose.x
  route.step(0.05, () => false)
  assert(route.pose.x > x && route.pose.x - x <= 0.301)
})

test('X5 yields before the zebra crossing and can pass after the person clears', () => {
  const walker = { x: 0, z: -2.5, r: 0.29, vz: 1 }
  let x = -10,
    speed = 10,
    stopped = false
  for (let i = 0; i < 160; i++) {
    const car = x5(x, 0, -Math.PI / 2)
    const limit = crossingLimit(car, [walker], false)
    speed = Math.min(limit, speed + 0.25)
    if (!speed) stopped = true
    assert(!blocksDriver(car, [walker]))
    x += speed * 0.05
    walker.z += 0.05
  }
  assert(stopped && x > 5)
  const car = x5(0, 0, Math.PI)
  const cycle = [{ x: 0.4, z: -3.2, r: 0.266 }]
  assert.equal(crossingLimit(car, cycle, true), 0)
  assert.equal(crossingLimit(car, cycle, false), Infinity)
  assert(blocksDriver(car, [{ x: 1.2, z: -2, r: 0.266 }]))
})

test('A stopped bus leaves room to reverse or steer away', () => {
  const car = x5(0, 0, Math.PI)
  const coach = large({ x: 0, z: 9.1, dx: 0, dz: -1 })
  assert.equal(approachLimit(car, [coach], false, false), 0)
  assert.equal(approachLimit(car, [coach], true, false), Infinity)
  assert(approachLimit(car, [coach], false, true) > 0)
})
