import * as T from 'three'
import { person } from './people.js'
import { aim, gripBar } from './avatar.js'

const seatMaterial = new T.MeshStandardMaterial({ color: 0x303037 })
const block = new T.BoxGeometry(),
  busRim = new T.TorusGeometry(0.178, 0.019, 7, 24)
export function rider(parent, avatar, figure, x, y, z, yaw, driver = false, scale = 0.95, grip = null, crew = null, pads = y < 2) {
  const seat = new T.Group()
  seat.position.set(x, y, z)
  seat.rotation.y = yaw
  parent.add(seat)
  const a = person(seat, avatar, figure, { scale, crew })
  a.shadow.visible = false
  a.pose(0.16, 0, 0, driver ? 0 : 0.14 * Math.sin(x * 3 + z))
  const hip = seat.worldToLocal(a.legs[0][0].getWorldPosition(new T.Vector3()))
  a.root.position.y = 0.085 - hip.y
  a.root.updateWorldMatrix(true, true)
  for (const [thigh, calf, foot] of a.legs) {
    const side = seat.worldToLocal(thigh.getWorldPosition(new T.Vector3())).x
    aim(thigh, calf, seat.localToWorld(new T.Vector3(side, 0.071, -0.43)))
    // Low cars have less room below the seat. Stretch the shin towards the pedals
    // so that the shoes rest on the floor pan instead of hanging through it.
    const shin = calf.getWorldPosition(new T.Vector3()).distanceTo(foot.getWorldPosition(new T.Vector3()))
    const drop = Math.min(0.411, Math.max(0.05, 0.071 + y - (y < 0.9 ? 0.235 : 0)), shin * 0.98)
    aim(calf, foot, seat.localToWorld(new T.Vector3(side, 0.071 - drop, -0.43 - Math.sqrt(Math.max(0.005, shin * shin - drop * drop)))))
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
  if (pads) {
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
  ambulance: { width: 0.44, level: 0.82, seat: -1.2, scale: 0.9 },
  audi: { width: 0.431, level: 0.401, seat: 0.045, scale: 0.82, span: 0.151, height: 0.883, depth: -0.432 },
}

export function fillCar(body, avatar, model, i, crew = null) {
  const names = [
    'Hispanic_F_1_Casual',
    'White_M_2_Busi',
    'Black_M_3_Casual',
    'Black_F_1_Casual',
    'Asian_M_3_Casual',
    'White_F_2_Casual',
    'Hispanic_M_1_Casual',
  ]
  // Patrol cars and ambulances always carry a uniformed pair.
  if (crew) i = crew === 'police' ? 2 : 0
  const { width, level, seat, scale, ...grip } = cabins[model]
  const cab = new T.Group()
  body.add(cab)
  rider(cab, avatar, names[i], width, level, seat, 0, true, scale, grip.span ? grip : null, crew)
  // Most people drive alone. One car in seven has a front passenger, and one a passenger in the back.
  const rear = { minivan: 0.93, audi: 0.86, ford: 0.84, hatch: 0.8 }[model]
  if (i === 4 && rear && !crew)
    rider(cab, avatar, names[1], -width, level + 0.02, seat + rear, 0, false, scale * 0.97)
  if (i === 3 || crew) rider(cab, avatar, names[(i + 3) % 7], -width, level, seat + 0.032, 0, false, scale, null, crew)
  return cab
}
