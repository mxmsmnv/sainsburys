import assert from 'node:assert/strict'
import { WalkingSpace } from '../src/collision.js'
import test from 'node:test'
test('Player collides with trees, pedestrians, bikes and parked cars', () => {
  const world = new WalkingSpace([{ x: 5, z: 16, w: 2.04, d: 4.3 }])
  world.post(0, 20, 0.31)
  const p = { x: 0, z: 18 }
  world.move(p, 0, 6)
  assert(p.z <= 19.4 && p.z > 19.35)
  world.move(p, 1, 0)
  world.move(p, 0, 4)
  assert(p.z > 23)
  for (const r of [0.295, 0.206, 0.266]) {
    world.moving.length = 0
    world.moving.push({ x: 0, z: 7, r })
    Object.assign(p, { x: -2, z: 7 })
    assert(world.open(0, 7) && !world.available(0, 7))
    world.move(p, 5, 0)
    assert(p.x <= -r - 0.29 && p.x > -r - 0.34)
    world.moving.length = 0
    world.move(p, 1, 0)
    assert(p.x > 0)
  }
  Object.assign(p, { x: 3, z: 15 })
  world.move(p, 3, 1)
  assert(p.x <= 3.69 && p.z > 15.99)
  world.move(p, -1, 0)
  assert(p.x < 2.69)
})
