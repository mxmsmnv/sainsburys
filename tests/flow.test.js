import test from 'node:test'
import assert from 'node:assert/strict'
import { commuter, advance, intersects, large, busBlocked, lengths } from '../src/traffic.js'
import { BusRoute, stops, sample, overlaps } from '../src/busRoute.js'
import { bend, bendLength } from '../src/bends.js'

test('Traffic brakes smoothly, keeps its distance and leaves the zebras clear', () => {
  const fleet = ['compact', 'audi', 'ford', 'hatch', 'minivan', 'porsche', 'mini', 'ford', 'ambulance']
  const cars = fleet.map((m, i) => commuter(i, lengths[m], fleet.length))
  const routes = [new BusRoute(), new BusRoute()]
  Object.assign(routes[1], { stop: stops[2], pose: sample(stops[2], 0), remaining: 8, dwell: 8 })
  let harsh = 0, tight = Infinity, parkedOnZebra = 0, yaw = 0, moving = 0, frames = 0
  const last = cars.map((c) => ({ ...c, still: 0 }))
  for (let i = 0; i < 12000; i++) {
    advance(cars, 0.05, routes.map((r) => r.pose), null, null, [], routes[0].elapsed)
    for (const r of routes) {
      const other = routes[r === routes[0] ? 1 : 0]
      r.step(0.05, (q) => busBlocked(cars, q) || overlaps(other.pose, q.x, q.z, Math.PI / 2 - q.a, 6.84, 1.34), other)
    }
    tight = Math.min(tight, Math.hypot(routes[0].pose.x - routes[1].pose.x, routes[0].pose.z - routes[1].pose.z))
    assert(!intersects(large(routes[0].pose), large(routes[1].pose)))
    cars.forEach((c, k) => {
      const was = last[k]
      if (was.speed - c.speed > 0.36) harsh++
      yaw = Math.max(yaw, Math.abs(was.dx * c.dz - was.dz * c.dx) / 0.05)
      was.still = c.speed < 0.05 ? was.still + 1 : 0
      const onStripes = [-35, 20].some((x) => [65, 92].some((z) => intersects(c, { x, z, dx: 0, dz: 1, l: 1.2, w: 5 })))
      if (was.still > 20 && onStripes) parkedOnZebra++
      frames++
      if (c.speed > 0.3) moving++
      Object.assign(was, { speed: c.speed, dx: c.dx, dz: c.dz })
    })
  }
  console.log({ harsh, tight, parkedOnZebra, yaw, moving: moving / frames, laps: cars.map((c) => +(c.d / c.lap).toFixed(1)), bus: routes.map((r) => r.travel | 0) })
  assert(harsh < 12)
  assert(tight > 15)
  assert(parkedOnZebra < 100)
  assert(moving / frames > 0.6)
})

test('An eased bend meets both streets and never jumps', () => {
  const end = bend(8, bendLength(8))
  assert(Math.abs(end.along - 8) < 1e-6 && Math.abs(end.across - 8) < 0.02 && Math.abs(end.angle - Math.PI / 2) < 1e-6)
  let angle = 0, rate = 0
  for (let d = 0.1; d < bendLength(8); d += 0.1) {
    const next = bend(8, d).angle
    assert(Math.abs(next - angle - rate) < 0.006)
    rate = next - angle
    angle = next
  }
})
