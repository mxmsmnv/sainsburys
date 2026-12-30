import test from 'node:test'
import assert from 'node:assert/strict'
import { DoorDrive, tradingHours } from '../src/entrance.js'

const far = { x: 0, z: 6 },
  outside = { x: 0, z: 3 },
  inside = { x: 0, z: -3 }
function advance(drive, frames, p, trolley = false, people = []) {
  let starts = 0
  for (let i = 0; i < frames; i++) if (drive.step(0.05, p, trolley, people)) starts++
  return starts
}
test('The entrance opens from either side, holds, and closes after the sensor clears', () => {
  for (const p of [inside, outside]) {
    const drive = new DoorDrive()
    assert.ok(drive.blocks(0, 0))
    assert.equal(advance(drive, 25, p), 1)
    assert.equal(drive.phase, 1)
    assert.equal(drive.blocks(1.34, 0), false)
    assert.equal(advance(drive, 20, far), 0)
    assert.equal(drive.phase, 1)
    assert.equal(advance(drive, 30, far), 1)
    assert.equal(drive.phase, 0)
    assert.ok(drive.blocks(0, 0))
  }
})
test('An approaching trolley triggers early and a pedestrian keeps the gap open', () => {
  const drive = new DoorDrive()
  const approach = { x: 0, z: 3.85 }
  assert.equal(advance(drive, 8, approach), 0)
  assert.equal(advance(drive, 24, approach, true), 1)
  assert.equal(advance(drive, 65, far, false, [{ x: 0.8, z: 0 }]), 0)
  assert.equal(drive.phase, 1)
})
test('Re-entry during closing reverses smoothly and protects the unfinished opening', () => {
  const drive = new DoorDrive()
  advance(drive, 22, inside)
  advance(drive, 36, far)
  const gap = drive.gap
  assert.ok(gap > 0.32 && gap < 1.23)
  assert.equal(drive.blocks(0, 0), false)
  assert.equal(drive.blocks(1.24, 0), true)
  assert.equal(advance(drive, 1, outside), 1)
  assert.ok(drive.gap > gap && drive.gap - gap < 0.15)
  assert.equal(advance(drive, 40, { x: 0, z: 0 }), 0)
  assert.equal(drive.phase, 1)
})

test('Closing blocks entry, preserves exit and reopens at 07:00', () => {
  assert.deepEqual([0, 419, 420, 1379, 1380, 1439].map(tradingHours), [
    false,
    false,
    true,
    true,
    false,
    false,
  ])
  const door = new DoorDrive()
  door.step(2, outside, false, [], true)
  door.step(0.01, outside, false, [], false)
  assert.ok(door.blocks(0, 0))
  door.step(2, outside, false, [], false)
  assert.equal(door.phase, 0)
  door.step(2, inside, false, [], false)
  assert.ok(!door.blocks(0, 0))
  door.step(2, outside, false, [], false)
  door.step(2, outside, false, [], tradingHours(420))
  assert.ok(!door.blocks(0, 0))
})
