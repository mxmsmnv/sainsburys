import * as T from 'three'
import { mobile } from './mobile.js'
import { aim } from './avatar.js'
import { person } from './people.js'
import { roomLight } from './roomLight.js'

const keepers = [
  ['Asian_F_1_Casual', 0x2f4a40], ['White_M_1_Casual', 0x20262d], ['Black_F_2_Casual', 0x7a2733], ['MENA_M_1_Casual', 0x2f4a40],
  ['White_F_3_Casual', 0x20262d], ['Hispanic_M_1_Casual', 0x7a2733], ['Asian_M_1_Casual', 0x3f5b6b],
]
const customers = ['White_F_1_Casual', 'Black_M_1_Casual', 'Hispanic_F_1_Casual', 'White_M_2_Casual', 'MENA_F_2_Casual', 'Asian_M_3_Casual', 'White_M_3_Casual', 'Black_F_1_Casual', 'Asian_F_3_Casual', 'White_F_2_Casual']

// Every shop has its people. Only the shops nearest the viewer borrow figures from this company.
export function shopPeople(scene, asset, shops) {
  const enlist = (figure, dye) => {
    const a = person(scene, asset, figure, dye ? { dye, hem: 0.9 } : {})
    a.root.traverse((o) => {
      if (!o.isMesh || o === a.shadow) return
      o.castShadow = false
      o.material = Array.isArray(o.material) ? o.material.map(roomLight) : roomLight(o.material)
    })
    a.root.visible = false
    return { a, role: null }
  }
  const staff = keepers.slice(0, mobile ? 3 : 7).map(([f, dye]) => enlist(f, dye)),
    guests = customers.slice(0, mobile ? 3 : 10).map((f) => enlist(f))
  const all = [...staff, ...guests]
  const roles = shops.flatMap((shop) => shop.people.map((r, i) => ({ ...r, shop, seed: r.at[0] * 3.1 + r.at[1] * 1.7 + i })))
  const floor = 0.21
  let next = 0,
    time = 0
  function assign(p) {
    const near = shops
      .map((shop) => ({ shop, d: Math.hypot(shop.x - p.x, shop.z - p.z) }))
      // A shop is seen from the street in front of it.
      .filter(({ shop, d }) => d < (mobile ? 17 : 30) && (p.x - shop.x) * shop.nx + (p.z - shop.z) * shop.nz > 0.5)
      .sort((a, b) => a.d - b.d)
    const wanted = near.flatMap(({ shop }) => roles.filter((r) => r.shop === shop))
    for (const [pool, own] of [[staff, true], [guests, false]]) {
      const list = wanted.filter((r) => !!r.staff === own).slice(0, pool.length)
      for (const b of pool) if (b.role && !list.includes(b.role)) (b.role = null), (b.a.root.visible = false)
      for (const role of list) {
        if (pool.some((b) => b.role === role)) continue
        const b = pool.find((b) => !b.role)
        b.role = role
        b.walked = b.pace = 0
        b.way = 1
        b.a.root.position.set(role.at[0], floor, role.at[1])
        b.a.root.rotation.y = role.turn
        b.a.root.visible = true
      }
    }
  }
  return (dt, p) => {
    time += dt
    if ((next -= dt) <= 0) {
      next = 0.4
      assign(p)
    }
    for (const b of all) if (b.role) act(b, dt)
  }
  function act(b, dt) {
    const { a, role } = b,
      t = time * 0.9 + role.seed,
      pos = a.root.position
    const slow = 0.5 - 0.5 * Math.cos(t),
      down = () => a.dir(0, -1, 0)
    let pace = 0
    if (role.act === 'stroll') {
      const [x, z] = b.way > 0 ? role.to : role.at
      const dx = x - pos.x,
        dz = z - pos.z,
        left = Math.hypot(dx, dz)
      if (b.rest > 0) b.rest -= dt
      else if (left < 0.06) {
        b.way *= -1
        b.rest = 3 + 2 * slow
      } else {
        pace = 0.8
        const step = Math.min(left, b.pace * dt)
        pos.x += (dx / left) * step
        pos.z += (dz / left) * step
        b.walked += step
        const turn = Math.atan2(-dx, -dz) - a.root.rotation.y
        a.root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 5)
      }
    }
    a.model.position.y = 0
    b.pace = T.MathUtils.damp(b.pace, pace, 6, dt)
    a.pose(dt, b.walked, Math.min(1, b.pace), 0.35 * Math.sin(t * 0.43))
    if (role.act === 'sit') {
      sit(a)
      const sip = Math.max(0, Math.sin(t * 0.7)) ** 6
      a.arm(1, a.world(0.13 - 0.07 * sip, 0.86 + 0.42 * sip, -0.34 + 0.14 * sip), a.dir(-1, 0, 0))
      a.arm(-1, a.world(-0.2, 0.82, -0.32), down())
      return
    }
    if (role.act === 'serve' || role.act === 'brew') {
      a.bones.head.rotateX(-0.16 * slow)
      const side = role.act === 'brew' ? 0.12 : 0.05
      a.arm(1, a.world(0.18 + side * Math.sin(t * 1.7), 1.12 + 0.03 * Math.sin(t * 3.1), -0.36), down())
      a.arm(-1, a.world(-0.19 - 0.04 * slow, 1.11, -0.37), down())
    } else if (role.act === 'carry') {
      for (const s of [-1, 1]) a.arm(s, a.world(s * 0.19, 1.14 + 0.02 * slow, -0.33), a.dir(-s * 0.5, 1, 0))
    } else if (role.act === 'read') {
      a.bones.head.rotateX(-0.42)
      for (const s of [-1, 1]) a.arm(s, a.world(s * 0.1, 1.2, -0.33), a.dir(-s * 0.7, 0.6, 0.2))
    } else if (role.act === 'browse' || role.act === 'tidy') {
      // Look along the goods, reach out, look again.
      const reach = T.MathUtils.smoothstep(Math.sin(t * 0.8), 0.25, 0.85)
      a.bones.head.rotateX(-0.2 + 0.16 * Math.sin(t * 0.6))
      if (reach > 0.01) a.arm(1, a.world(0.24 - 0.04 * reach, 0.84 + 0.38 * reach, -0.06 - 0.4 * reach), a.dir(-1, -0.6 * reach, 0))
    }
  }
  // Hips on the chair, knees over its edge, soles on the floor.
  function sit(a) {
    const at = (bone) => a.root.worldToLocal(bone.getWorldPosition(new T.Vector3()))
    a.model.position.y += 0.54 - at(a.legs[0][0]).y
    a.root.updateMatrixWorld(true)
    for (const [thigh, calf, foot] of a.legs) {
      const x = at(thigh).x
      aim(thigh, calf, a.world(x, 0.52, -0.6))
      const knee = at(calf)
      aim(calf, foot, a.world(x, knee.y - 1, knee.z - 0.08))
    }
    a.root.updateMatrixWorld(true)
  }
}
