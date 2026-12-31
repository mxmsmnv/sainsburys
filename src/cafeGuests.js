import * as T from 'three'
import { rider } from './riders.js'
import { mobile } from './mobile.js'
import { climate, weather } from './seasons.js'
import { court } from './courtBounds.js'

// People at the pavement tables of Café Rosa and on the terrace in Cour des Lilas.
const rosa = (table, side) => ({ x: 69.175 + table * 1.3 + side * 0.683, y: 0.6, z: 88.24, yaw: (side * Math.PI) / 2, cup: 0.461 })
const lilas = (i, s) => {
  const [dx, dz] = [[6.9, 3.2], [7.3, 5.6], [7, 8.1], [4.5, 4.4], [4.4, 7]][i]
  const a = 0.5 + i * 1.1 + s * Math.PI
  return { x: court.x + dx + 0.56 * Math.sin(a), y: 0.585, z: court.z + dz + 0.56 * Math.cos(a), yaw: a, cup: 0.39 }
}
const guests = [
  ['White_M_2_Casual', rosa(-1, -1)], ['Black_F_2_Casual', rosa(-1, 1)], ['MENA_M_1_Casual', rosa(1, 1)],
  ['White_F_3_Casual', lilas(0, 0)], ['MENA_M_3_Busi', lilas(0, 1)], ['Asian_F_2_Busi', lilas(3, 0)], ['Black_M_1_Casual', lilas(4, 1)], ['White_F_2_Casual', lilas(4, 0)],
]
export function cafeGuests(scene, asset) {
  const seated = guests.filter((_, i) => !mobile || i % 2 === 0).map(([figure, at], i) => {
    const actor = rider(scene, asset, figure, at.x, at.y, at.z, at.yaw, false, 0.97, null, null, false)
    const seat = actor.root.parent
    // One forearm rests on the table beside the cup, the other hand stays in the lap.
    const s = i % 2 ? 1 : -1
    actor.arm(s, seat.localToWorld(new T.Vector3(s * 0.19, 0.305, -at.cup + 0.1)), actor.dir(0, -1, 0), actor.dir(-s * 0.4, -0.05, -1))
    actor.hands[s < 0 ? 0 : 1].fingers.forEach((b, k) => b.rotateX(-[0.2, 0.35, 0.3][k % 3]))
    const { head, chest } = actor.bones
    return { seat, at, head, chest, rest: head.quaternion.clone(), lean: chest.quaternion.clone(), phase: i * 2.1 }
  })
  const turn = new T.Quaternion(), e = new T.Euler()
  return (time, p, moving) => {
    const open = climate.value.x > 0.14 && weather.value.x < 0.5 && weather.value.y < 0.3 && climate.value.w !== 3
    for (const g of seated) {
      g.seat.visible = open && Math.hypot(p.x - g.at.x, p.z - g.at.z) < 32
      if (!g.seat.visible) continue
      const t = time * 0.55 + g.phase
      const glance = Math.sin(t) * 0.5 + Math.sin(t * 0.37) * 0.5
      g.head.quaternion.copy(g.rest).multiply(turn.setFromEuler(e.set(0.05 + 0.07 * Math.sin(t * 2.3), 0.34 * glance, 0.04 * Math.sin(t * 1.3))))
      g.chest.quaternion.copy(g.lean).multiply(turn.setFromEuler(e.set(0.012 * Math.sin(time * 1.5 + g.phase), 0.06 * glance, 0)))
      moving.push({ x: g.at.x, z: g.at.z, r: 0.25 })
    }
  }
}
