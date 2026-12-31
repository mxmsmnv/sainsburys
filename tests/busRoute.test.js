import assert from 'node:assert/strict'
import test from 'node:test'
import { BusRoute, stops, sample, overlaps, localPoint } from '../src/busRoute.js'

test('Bus 14 loops through each stop without jumping or opening doors on the move', () => {
  const route = new BusRoute()
  const calls = []
  for (let i = 0; i < 3400; i++) {
    const previous = route.pose
    const open = route.open
    route.step(0.05, () => false)
    const { x, z } = route.pose
    assert(Math.hypot(previous.x - x, previous.z - z) <= 0.301)
    if (route.doors) assert.equal(route.speed, 0)
    if (!open && route.open) calls.push(route.stop.index)
  }
  assert.deepEqual(calls.slice(0, 9), [0, 1, 2, 3, 0, 1, 2, 3, 0])
})

test('Door faces the pavement and a passing car clears the body on all four streets', () => {
  for (const stop of stops) {
    const bus = sample(stop, 0)
    assert(!overlaps(bus, stop.door.x, stop.door.z))
    const lane = localPoint(stop, 0, -3.8)
    assert(!overlaps(bus, lane.x, lane.z, Math.PI / 2 - stop.a, 2.48, 1.02))
    const nose = localPoint(stop, 5.9, 0)
    assert(overlaps(bus, nose.x, nose.z))
  }
})

test('Blocked bus waits in place and resumes without skipping its next stop', () => {
  const route = new BusRoute()
  route.remaining = 0
  const point = localPoint(route.stop, 9, 0)
  for (let i = 0; i < 240; i++) route.step(0.05, (b) => overlaps(b, point.x, point.z))
  assert(route.blocked && !route.speed && !route.open)
  assert(!overlaps(route.pose, point.x, point.z))
  for (let i = 0; i < 240; i++) route.step(0.05, () => false)
  assert.equal(route.stop, stops[1])
  assert(route.open)
})

test('An unserved stop shows a full loop of waiting time immediately after departure', () => {
  const route = new BusRoute()
  assert.equal(route.estimate(route.stop), 0)
  route.remaining = 0
  assert(route.estimate(route.stop) > 55)
  assert(route.estimate(route.next) < 12)
})

test('Shopping starts in motion, with both approaching and departing journeys serving the store', () => {
  for (const phase of [0, 0.24, 0.649, 0.65, 0.86, 0.999]) {
    const route = new BusRoute()
    route.startJourney(false, phase)
    assert(route.speed > 0 && !route.doors)
    const first = phase < 0.65 ? stops[0] : stops[1]
    assert.equal(route.next, first)
    const eta = route.estimate(stops[0])
    let firstCall,
      signalled = false
    while (route.elapsed < 85 && !(route.open && route.stop === stops[0])) {
      const prior = route.pose
      signalled ||= route.signalling
      route.step(0.05, () => false)
      assert(Math.hypot(prior.x - route.pose.x, prior.z - route.pose.z) <= 0.301)
      if (route.open) firstCall ??= route.stop
      if (route.doors) assert.equal(route.speed, 0)
    }
    assert.equal(firstCall, first)
    assert(route.open && route.stop === stops[0])
    assert(Math.abs(eta - route.elapsed) < 2)
    if (phase >= 0.65) assert(signalled)
  }
})
