import test from 'node:test'
import assert from 'node:assert/strict'
import { doorVolume } from '../src/doorAudio.js'
test('The entrance is inaudible from chillers and beyond the forecourt even when NPCs trigger it', () => {
  const entry = { x: 0, z: -0.115 }
  assert.equal(doorVolume({ x: 10, z: -4 }, entry), 0)
  assert.equal(doorVolume({ x: 0, z: 7 }, entry), 0)
  assert.equal(doorVolume(entry, entry), 1)
  assert(doorVolume({ x: 0, z: 3 }, entry) > doorVolume({ x: 0, z: 4 }, entry))
})
test('The chiller slide fades locally and cuts out across the facade and on scene changes', () => {
  const source = { x: 10.48, z: -1, chiller: true }
  assert.equal(doorVolume({ x: 9.2, z: -1 }, source), 1)
  assert.equal(doorVolume({ x: 10, z: 0.01 }, source), 0)
  assert.equal(doorVolume({ x: 6, z: -1 }, source), 0)
  assert.equal(doorVolume(null, source), 0)
})
