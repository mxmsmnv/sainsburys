import assert from 'node:assert/strict'
import test from 'node:test'
import { canvasSize } from '../src/mobile.js'

test('Mobile backing stores preserve label aspect and bound the shelf ticket atlas', () => {
  for (const [w, h] of [
    [3968, 2288],
    [1280, 1280],
    [512, 768],
    [1024, 32],
  ]) {
    const [width, height] = canvasSize(w, h, true)
    assert(width > 0 && height > 0)
    assert(Math.abs(width / w - height / h) <= 1 / Math.min(w, h))
    assert(width * height <= 1050000)
    assert.deepEqual(canvasSize(w, h, false), [w, h])
  }
  assert(canvasSize(3968, 2288, true)[0] / 8 > 150)
})
