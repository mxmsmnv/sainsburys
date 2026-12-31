import * as T from 'three'
import { person } from './people.js'
import { aim, gripBar } from './avatar.js'

const seatMaterial = new T.MeshStandardMaterial({ color: 0x303037 })
const block = new T.BoxGeometry(),
  busRim = new T.TorusGeometry(0.178, 0.019, 7, 24)
export function rider(parent, avatar, figure, x, y, z, yaw, driver = false, scale = 0.95, grip = null) {
  const seat = new T.Group()
  seat.position.set(x, y, z)
  seat.rotation.y = yaw
  parent.add(seat)
  const a = person(seat, avatar, figure, { scale })
  a.shadow.visible = false
  a.pose(0.16, 0, 0, driver ? 0 : 0.14 * Math.sin(x * 3 + z))
  const hip = seat.worldToLocal(a.legs[0][0].getWorldPosition(new T.Vector3()))
  a.root.position.y = 0.085 - hip.y
  a.root.updateWorldMatrix(true, true)
  for (const [thigh, calf, foot] of a.legs) {
    const side = seat.worldToLocal(thigh.getWorldPosition(new T.Vector3())).x
    aim(thigh, calf, seat.localToWorld(new T.Vector3(side, 0.071, -0.43)))
    aim(calf, foot, seat.localToWorld(new T.Vector3(side, -0.34, -0.5)))
  }
  for (const s of [-1, 1]) {
    if (grip) {
      const at = seat.localToWorld(new T.Vector3(s * grip.span, grip.height - y, grip.depth - z))
      // Turn the handlebar grip to match the tangent of the steering rim.
      const tangent = (u, v, w) => a.dir(0.5 * u + s * 0.866 * v, 0.5 * v - s * 0.866 * u, w)
      const hand = a.arm(s, at.clone().add(tangent(0, 0.042, 0.059)))
      const { middle, fingers } = a.hands[s < 0 ? 0 : 1]
      gripBar(hand, middle, fingers, at, tangent, s)
      continue
    }
    a.arm(
      s,
      seat.localToWorld(
        new T.Vector3(s * (driver ? 0.156 : 0.124), driver ? 0.455 : 0.182, driver ? -0.418 : -0.304),
      ),
    )
  }
  if (driver && !grip) {
    const wheel = new T.Mesh(busRim, seatMaterial)
    wheel.position.set(0, 0.401, -0.436)
    wheel.rotation.x = -0.42
    seat.add(wheel)
  }
  if (y < 2) {
    for (const [h, d, H, D] of [
      [-0.061, -0.13, 0.11, 0.44],
      [0.245, 0.13, 0.55, 0.115],
      [0.575, 0.135, 0.185, 0.115],
    ]) {
      const pad = new T.Mesh(block, seatMaterial)
      pad.scale.set(h > 0.5 ? 0.28 : 0.44, H, D)
      pad.position.set(0, h, d)
      seat.add(pad)
    }
  }
  return a
}

// Local metres from the vehicle origin. Grip points lie on the original wheel at ten and two.
const cabins = {
  mini: { width: 0.294, level: 0.367, seat: -0.065, scale: 0.82 },
  porsche: { width: 0.315, level: 0.365, seat: 0.104, scale: 0.82, span: 0.165, height: 0.85, depth: -0.386 },
  compact: { width: 0.356, level: 0.48, seat: 0.045, scale: 0.88, span: 0.18, height: 1.026, depth: -0.345 },
  hatch: { width: 0.324, level: 0.383, seat: 0.01, scale: 0.82, span: 0.164, height: 0.965, depth: -0.411 },
  ford: { width: 0.337, level: 0.46, seat: 0.045, scale: 0.88, span: 0.157, height: 1.01, depth: -0.387 },
  minivan: {
    width: 0.414,
    level: 0.665,
    seat: -0.462,
    scale: 0.88,
    span: 0.164,
    height: 1.16,
    depth: -0.915,
  },
  audi: { width: 0.431, level: 0.401, seat: 0.045, scale: 0.82, span: 0.151, height: 0.883, depth: -0.432 },
}

export function fillCar(body, avatar, model, i) {
  const names = [
    'Female_Adult_08',
    'Business_Male_02',
    'Male_Adult_12',
    'Female_Adult_14',
    'Male_Adult_16',
    'Female_Adult_09',
    'Male_Adult_10',
  ]
  const { width, level, seat, scale, ...grip } = cabins[model]
  const cab = new T.Group()
  body.add(cab)
  rider(cab, avatar, names[i], width, level, seat, 0, true, scale, grip.span ? grip : null)
  if (i % 2 === 0) rider(cab, avatar, names[(i + 3) % 7], -width, level, seat + 0.032, 0, false, scale)
  return cab
}
