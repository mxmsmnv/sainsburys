import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { duckFlock } from '../src/ducks.js'

test('The pond holds a detailed, animated mallard family', () => {
  const scene = new Scene()
  const update = duckFlock(scene)
  const flock = scene.getObjectByName('Lennox ducks')
  assert.ok(flock, 'duck flock is added to the scene')
  assert.equal(flock.children.length, 6)
  const birds = flock.children
  const bodies = birds.map((bird) => bird.children[0])
  assert.deepEqual(
    bodies.map((body) => body.name).sort(),
    ['Mallard drake', 'Mallard duckling', 'Mallard duckling', 'Mallard duckling', 'Mallard duckling', 'Mallard hen'],
  )
  for (const body of bodies) {
    const geometry = body.geometry
    assert.ok(geometry.attributes.color, body.name + ' is vertex coloured')
    assert.ok(geometry.attributes.position.count > 1000, body.name + ' has modelled detail')
    for (const value of geometry.attributes.position.array)
      assert.ok(Number.isFinite(value), body.name + ' has finite vertices')
  }

  update(0, { x: -63, z: 82 })
  assert.equal(flock.visible, true)
  const first = birds.map((bird) => bird.position.clone())
  update(45, { x: -63, z: 82 })
  for (const [i, bird] of birds.entries()) {
    assert.ok(bird.position.distanceTo(first[i]) > 0.2, bodies[i].name + ' swims')
    const radius = Math.hypot(bird.position.x, bird.position.z)
    assert.ok(radius > 3.9 && radius < 5.4, bodies[i].name + ' stays in the basin')
    assert.ok(Math.abs(bird.position.y) < 0.02, bodies[i].name + ' bobs at the waterline')
  }
  update(0, { x: 30, z: 30 })
  assert.equal(flock.visible, false)
})
