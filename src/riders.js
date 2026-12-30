import * as T from 'three'
import { person } from './people.js'
import { aim } from './avatar.js'

const seatMaterial = new T.MeshStandardMaterial({ color: 0x303037 })
const block = new T.BoxGeometry(),
  rim = new T.TorusGeometry(0.178, 0.019, 7, 24)
export function rider(parent, avatar, figure, x, y, z, yaw, driver = false, scale = 0.95) {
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
    a.arm(
      s,
      seat.localToWorld(
        new T.Vector3(s * (driver ? 0.156 : 0.124), driver ? 0.455 : 0.182, driver ? -0.418 : -0.304),
      ),
    )
  }
  if (driver) {
    const wheel = new T.Mesh(rim, seatMaterial)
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
  const level = { compact: 0.48, hatch: 0.383, ford: 0.46, minivan: 0.665, audi: 0.401 }[model]
  const width = model === 'compact' ? 0.324 : 0.376
  const cab = new T.Group()
  body.add(cab)
  const scale = model === 'hatch' || model === 'audi' ? 0.82 : 0.88
  rider(cab, avatar, names[i], width, level, 0.045, 0, true, scale)
  if (i % 2 === 0) rider(cab, avatar, names[(i + 3) % 7], -width, level, 0.077, 0, false, scale)
  return cab
}
