import * as T from 'three'
import { person, shopper } from './people.js'
import { inHall } from './hallBounds.js'
import { nameBadge } from './service.js'

const pi = Math.PI
// Who serves where: x, z, the way they face, apron and sleeve length.
const crew = [
  ['Hispanic_M_1_Casual', -8.6, -40.72, pi, 'Marco', 0x1d4f66, 0.93],
  ['White_M_3_Casual', -2.3, -40.72, pi, 'Tom', 0x5b1a20, 0.93],
  ['Asian_F_3_Casual', 3.6, -40.72, pi, 'Mei', 0x2c4a3c, 0.9],
  ['Black_M_3_Casual', 9.9, -40.66, pi, 'Isaac', 0x2b2a2c, 0.93],
  ['White_F_2_Casual', -11.02, -36.6, -pi / 2, 'Kate', 0xa3171d, 0.9],
]
// Customers walk a loop and stop to look at the goods: x, z, seconds spent, facing.
const rounds = [
  ['Asian_F_1_Casual', [[9.4, -26, 0], [6.2, -29.6, 0], [7.7, -34.3, 0], [7.5, -38.2, 5, 0], [3.6, -38.2, 9, 0], [-0.4, -38.2, 0], [-0.4, -34, 0], [5.9, -33.7, 4, 0], [9.4, -31.4, 5, -pi / 2]]],
  ['White_M_2_Casual', [[-4.9, -38.2, 0], [-8.6, -38.25, 11, 0], [-4.9, -38.2, 0], [-4.3, -34.4, 0], [-2.3, -34.35, 5, 0], [-2.2, -29.5, 0], [-3.4, -26.2, 6, pi], [-2.3, -29.2, 0], [-4.35, -34.4, 0]]],
  ['White_F_1_Casual', [[-7.6, -28.6, 7, 0], [-9.15, -28.6, 4, 0], [-7.75, -31.5, 0], [-7.55, -34.7, 9, pi / 2], [-7.4, -31.6, 0]]],
]

export function hallStaff(scene, asset, texture, space) {
  const staff = crew.map(([figure, x, z, turn, name, dye, hem]) => {
    const a = person(scene, asset, figure, { dye, hem })
    a.root.position.set(x, 0, z)
    a.root.rotation.y = turn
    nameBadge(a, texture, name)
    return a
  })
  const visitors = rounds.map(([figure, stops], i) => {
    const a = person(scene, asset, figure)
    a.root.position.set(stops[0][0], 0, stops[0][1])
    return { a, carry: shopper(a), stops, at: 0, wait: i * 2, walked: 0, speed: 0 }
  })
  let time = 0
  return (dt, p) => {
    // The opening looks into the hall from the chilled aisle.
    const active = inHall(p) || (p.z < -15 && p.x > 6)
    for (const { root } of [...staff, ...visitors.map((v) => v.a)]) root.visible = active
    if (!active) return
    time += dt
    staff.forEach((a, i) => {
      const t = time * 1.1 + i * 2.3,
        busy = 0.5 - 0.5 * Math.cos(t)
      const away = new T.Vector3(p.x, 0, p.z).sub(a.root.position)
      const near = away.length() < 4.2
      const look = Math.atan2(-away.x, -away.z) - a.root.rotation.y
      const turn = near ? T.MathUtils.clamp(Math.atan2(Math.sin(look), Math.cos(look)), -0.7, 0.7) : 0
      a.gaze = T.MathUtils.damp(a.gaze || 0, turn, 5, dt)
      a.pose(dt, 0, 0, a.gaze)
      a.bones.head.rotateX(near ? 0 : -0.2)
      // Wrapping and trimming on the worktop in front.
      const down = a.dir(0, -1, 0)
      a.arm(1, a.world(0.17 + 0.05 * busy, 1.09 + 0.035 * Math.sin(t * 2), -0.36), down)
      a.arm(-1, a.world(-0.19, 1.08, -0.37 - 0.03 * busy), down)
    })
    for (const v of visitors) {
      const { a, stops } = v,
        pos = a.root.position
      const [x, z, , face] = stops[v.at]
      const dx = x - pos.x,
        dz = z - pos.z,
        left = Math.hypot(dx, dz)
      let heading = face
      let pace = 0
      if (v.wait > 0) v.wait -= dt
      else if (left < 0.05) {
        v.wait = stops[v.at][2]
        v.at = (v.at + 1) % stops.length
        v.face = face
      } else {
        heading = Math.atan2(-dx, -dz)
        // Give way to the player and to each other.
        const block = (q) => q !== pos && (q.x - pos.x) * dx + (q.z - pos.z) * dz > 0 && Math.hypot(q.x - pos.x, q.z - pos.z) < 0.85
        if (!block(p) && !visitors.some((o) => block(o.a.root.position))) pace = 0.95
      }
      if (v.wait > 0 && v.face !== undefined) heading = v.face
      v.speed = T.MathUtils.damp(v.speed, pace, 7, dt)
      if (pace) {
        const step = Math.min(left, v.speed * dt)
        pos.x += (dx / left) * step
        pos.z += (dz / left) * step
        v.walked += step
      }
      if (heading !== undefined) {
        const d = heading - a.root.rotation.y
        a.root.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 6)
      }
      a.pose(dt, v.walked, Math.min(1, v.speed), v.wait > 0 ? 0.3 * Math.sin(time * 0.7) : 0)
      if (v.wait > 0) a.bones.head.rotateX(-0.16)
      v.carry(v.walked * 4.8)
      space.moving.push({ x: pos.x, z: pos.z, r: 0.27 })
    }
  }
}
