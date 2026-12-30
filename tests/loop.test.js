import test from 'node:test'
import assert from 'node:assert/strict'
import { GameLoop } from '../src/GameLoop.js'
test('Only one animation frame is scheduled, including after resuming', () => {
  let id = 0,
    pending = new Map()
  globalThis.requestAnimationFrame = (cb) => {
    pending.set(++id, cb)
    return id
  }
  globalThis.cancelAnimationFrame = (id) => pending.delete(id)
  const step = (now) => {
    const [key, cb] = pending.entries().next().value
    pending.delete(key)
    cb(now)
  }
  const loop = new GameLoop((now) => now < 100)
  loop.start()
  loop.start()
  assert.equal(pending.size, 1)
  step(50)
  assert.equal(pending.size, 1)
  step(100)
  assert.equal(pending.size, 0)
  loop.start()
  loop.stop()
  assert.equal(pending.size, 0)
})
