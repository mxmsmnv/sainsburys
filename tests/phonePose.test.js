import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PhonePose } from '../src/phonePose.js'

const close = (a, b) => assert.ok(Math.abs(a - b) < 0.0005, `${a} differs from ${b}`)
const tilted = (beta, gamma, alpha = 0) => ({ alpha, beta, gamma })

test('Tilt steering has a calibrated dead zone and saturates at each lock', () => {
  const pose = new PhonePose()
  pose.sample(tilted(0, 8), 0)
  for (const [gamma, expected] of [[6, 0], [8, 0], [10, 0], [23, .5], [-7, -.5], [60, 1], [-60, -1]]) {
    pose.sample(tilted(0, gamma), 0)
    close(pose.steer, expected)
  }
})

test('Both landscape grips preserve steering direction and screen changes recenter', () => {
  const pose = new PhonePose()
  for (const angle of [90, -90, 270]) {
    const sign = angle === 90 ? 1 : -1
    pose.sample(tilted(0, -60 * sign), angle)
    assert.equal(pose.steer, 0)
    pose.sample(tilted(15 * sign, -60 * sign), angle)
    close(pose.steer, .5)
    pose.sample(tilted(-15 * sign, -60 * sign), angle)
    close(pose.steer, -.5)
  }
})

test('Camera crosses north without snapping and follows phone pitch', () => {
  const pose = new PhonePose()
  pose.sample(tilted(90, 0, 359), 0)
  pose.sample(tilted(90, 0, 1), 0)
  pose.sample(tilted(94, 0, 1), 0)
  let yaw = 0, pitch = 0
  for (let i = 0; i < 60; i++) {
    pose.frame(1 / 60, (dx, dy) => { yaw += dx; pitch += dy })
  }
  close(yaw, Math.PI / 90)
  close(pitch, Math.PI / 45)
})

test('Invalid and interrupted samples do not move the camera', () => {
  const pose = new PhonePose()
  assert.equal(pose.sample(tilted(null, null), 0), false)
  pose.sample(tilted(20, 45), 0)
  pose.sample(tilted(35, 34), 0)
  pose.reset()
  pose.sample(tilted(-50, 10), 0)
  assert.equal(pose.frame(1/30, () => assert.fail('Unexpected turn')), 0)
})
