import test from 'node:test'
import assert from 'node:assert/strict'
import { commuter, cycleTrack, intersects, large, parkedCars, x5 } from '../src/traffic.js'
import { sample, stops } from '../src/busRoute.js'

test('Street parking clears the bus, crossings, other bays and an X5 in the empty bay', () => {
  assert.equal(parkedCars.length, 8)
  const free = x5(-8, 73.25, Math.PI / 2)
  for (const car of parkedCars) {
    assert(!intersects(car, free, 0.25))
    assert(!parkedCars.some((other) => other !== car && intersects(car, other, 0.25)))
    if (car.dx) assert([-25, 10].every((x) => Math.abs(car.x - x) > car.l + 1))
    else assert(car.z + car.l < 64)
  }
  for (const stop of stops) {
    for (let d = 0; d < stop.length; d += 0.1) {
      const vehicle = large(sample(stop, d))
      assert(!parkedCars.some((car) => intersects(car, vehicle, 0.25)))
    }
  }
})

test('Both traffic circuits clear the street bays and the full cycle track, including bends', () => {
  const bikes = []
  for (let d = 0; d < cycleTrack.length; d += 0.13) bikes.push({ ...cycleTrack.pose(d), l: 0.93, w: 0.36 })
  for (const i of [0, 1]) {
    const car = commuter(i, 4.47)
    for (let d = 0; d < car.lap; d += 0.1) {
      Object.assign(car, car.pose(d))
      assert(!parkedCars.some((other) => intersects(car, other, 0.2)))
      assert(
        !bikes.some(
          (b) => Math.abs(b.x - car.x) < 4 && Math.abs(b.z - car.z) < 4 && intersects(b, car, 0.12),
        ),
        JSON.stringify([car.x, car.z]),
      )
    }
  }
})
