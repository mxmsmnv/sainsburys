import test from 'node:test'
import assert from 'node:assert/strict'
import { chillerOpens } from '../src/chiller.js'
const right = { side: 1, z: -6 }, left = { side: -1, z: -6 }
const facingRight = -Math.PI / 2, facingLeft = Math.PI / 2

test('Walking along the aisle past a case leaves its door closed', () => {
  assert.equal(chillerOpens(right, { x: 9.5, z: -6 }, 2.4, 0), false)
  assert.equal(chillerOpens(right, { x: 9.5, z: -6 }, 0, 0), false)
  assert.equal(chillerOpens(right, { x: 9.5, z: -6 }, 2.4, facingRight), false)
})
test('Stopping at a case and facing the glass opens only that case', () => {
  assert.equal(chillerOpens(right, { x: 9.5, z: -6 }, 0.1, facingRight), true)
  assert.equal(chillerOpens({ side: 1, z: -7.665 }, { x: 9.5, z: -6 }, 0.1, facingRight), false)
  assert.equal(chillerOpens(left, { x: -9.5, z: -6 }, 0.1, facingLeft), true)
  assert.equal(chillerOpens(left, { x: -9.5, z: -6 }, 0.1, facingRight), false)
})
test('An open door waits until the shopper steps back or turns away', () => {
  const open = { ...right, near: 1 }
  assert.equal(chillerOpens(open, { x: 8.8, z: -6.3 }, 1.5, facingRight), true)
  assert.equal(chillerOpens(open, { x: 8.5, z: -6 }, 0, facingRight), false)
  assert.equal(chillerOpens(open, { x: 9.5, z: -6 }, 0, 0), false)
})
