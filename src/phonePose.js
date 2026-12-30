import { Euler, Quaternion, Vector3, MathUtils } from 'three'

const radians = MathUtils.degToRad
const normal = new Vector3(0, 0, 1)

// A screen-relative frame avoids Euler discontinuities when the phone is upright.
// Device Orientation uses intrinsic Z-X'-Y'' rotations. Screen rotation is local.
export class PhonePose {
  rotation = new Quaternion()
  screen = new Quaternion()
  euler = new Euler()
  right = new Vector3()
  previous = new Quaternion()
  relative = new Quaternion()

  constructor() {
    this.reset()
  }

  reset() {
    this.angle = null
    this.steer = this.yaw = this.pitch = 0
  }

  sample({ alpha, beta, gamma }, angle) {
    if (!Number.isFinite(beta) || !Number.isFinite(gamma)) return false
    this.euler.set(radians(beta), radians(gamma), radians(alpha ?? 0), 'ZXY')
    this.screen.setFromAxisAngle(normal, -radians(angle))
    this.rotation.setFromEuler(this.euler).multiply(this.screen)
    const down = -this.right.set(1, 0, 0).applyQuaternion(this.rotation).z
    const roll = Math.asin(MathUtils.clamp(down, -1, 1))
    if (angle !== this.angle) {
      this.reset()
      this.angle = angle
      this.zero = roll
    } else {
      const turn = roll - this.zero
      // Leave room for hand tremor, then reach full steering at 27 degrees.
      this.steer = Math.sign(turn) * MathUtils.clamp((Math.abs(turn) - radians(3)) / radians(24), 0, 1) || 0
      const delta = this.relative.copy(this.previous).invert().multiply(this.rotation)
      // q and -q describe the same pose. Reject abrupt reference-frame changes.
      if (Math.abs(delta.w) > 0.96) {
        this.yaw += 2 * Math.sign(delta.w) * delta.y
        this.pitch += 2 * Math.sign(delta.w) * delta.x
      }
    }
    this.previous.copy(this.rotation)
    return true
  }

  frame(dt, turn) {
    const smooth = 1 - Math.exp(-dt * 19)
    const dx = this.yaw * smooth
    const dy = this.pitch * smooth
    this.yaw -= dx
    this.pitch -= dy
    if (turn && Math.abs(dx) + Math.abs(dy) > 0.00008) turn(dx, dy)
    return this.steer
  }
}
