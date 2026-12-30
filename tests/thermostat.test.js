import test from 'node:test'
import assert from 'node:assert/strict'
import { heatStep } from '../src/thermostat.js'
test('Heating turns off at the set point and uses a dead band', () => {
  const warm = heatStep(19, 21, false, 20)
  assert.deepEqual(warm, { room: 21, heating: false })
  assert.equal(heatStep(20.9, 21, false, 1).heating, false)
  assert.equal(heatStep(20.6, 21, false, 1).heating, true)
})
test('Passive cooling responds to season, daylight, rain and snow', () => {
  const cool = (w, x, rain = 0, snow = 0) => heatStep(23, 17, false, 12, { w, x }, { x: rain, y: snow }).room
  assert(cool(3, 0) < cool(1, 0))
  assert(cool(0, 0) < cool(0, 1))
  assert(cool(0, 1, 1) < cool(0, 1))
  assert(cool(3, 0, 0, 1) < cool(3, 0))
})
