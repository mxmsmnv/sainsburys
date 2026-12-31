import * as T from 'three'
import { person } from './people.js'
import data from './london.json'
import { climate } from './seasons.js'
export function londonPeople(scene, avatar) {
  const walkers = [
    'White_F_1_Casual',
    'Black_M_3_Casual',
    'White_F_2_Casual',
    'Hispanic_M_1_Casual',
    'Black_F_3_Busi',
    'Asian_M_3_Casual',
    'Asian_F_3_Casual',
    'White_M_1_Casual',
    'Black_F_1_Casual',
    'White_F_3_Casual',
  ].map((id) => person(scene, avatar, id))
  const paths = data.walks.map((p) => {
    let length = 0
    const steps = p.slice(1).map(([x, z], i) => {
      const [u, v] = p[i],
        l = Math.hypot(x - u, z - v)
      length += l
      return { x, z, dx: (x - u) / l, dz: (z - v) / l, end: length }
    })
    return { steps, length }
  })
  const playgrounds = [
    [1368, 158],
    [1501, 740],
    [324, 250],
  ]
  const players = playgrounds.map(([x, z]) => {
    const kids = ['Female_Child_01', 'Male_Child_01'].map((id) => person(scene, avatar, id, { scale: 0.86 }))
    const ball = new T.Mesh(
      new T.SphereGeometry(0.145, 16, 10),
      new T.MeshStandardMaterial({ color: 0xff6828 }),
    )
    scene.add(ball)
    const bench = new T.Group()
    for (const i of [-1, 1]) {
      const leg = new T.Mesh(
        new T.BoxGeometry(0.09, 0.47, 0.42),
        new T.MeshLambertMaterial({ color: 0x35373b }),
      )
      leg.position.set(i * 0.8, 0.23, 0)
      bench.add(leg)
    }
    for (let i = 0; i < 6; i++) {
      const seat = new T.Mesh(
        new T.BoxGeometry(2.1, 0.065, 0.145),
        new T.MeshLambertMaterial({ color: 0x97592b }),
      )
      seat.position.set(0, i < 3 ? 0.48 : 0.62 + (i - 3) * 0.17, i < 3 ? i * 0.17 : 0)
      if (i >= 3) seat.rotation.x = 1.43
      bench.add(seat)
    }
    bench.position.set(x, 0.01, z - 3)
    scene.add(bench)
    return { kids, x, z, ball }
  })
  let time = 0,
    season = -1
  return (dt, x, z) => {
    time += dt
    if (season !== climate.value.w) {
      season = climate.value.w
      scene.traverse((o) => o.userData.dressFor?.(season))
    }
    const near = []
    for (let i = 0; i < paths.length; i++) {
      const { steps, length } = paths[i],
        d = (time * (0.91 + (i % 5) * 0.09) + i * 13.762) % (2 * length),
        t = d > length ? 2 * length - d : d
      const s = steps.find((v) => v.end >= t) || steps.at(-1)
      const u = s.x - (s.end - t) * s.dx,
        v = s.z - (s.end - t) * s.dz
      const dist = (u - x) ** 2 + (v - z) ** 2
      if (dist < 69 ** 2) near.push({ u, v, s, dist, reverse: d > length, d: t, id: i })
    }
    near.sort((a, b) => a.dist - b.dist)
    const used = new Set()
    for (const a of walkers) {
      const q = near.find((q) => q.id === a.path)
      if (q) used.add(q.id)
    }
    for (const a of walkers) {
      const q = near.find((q) => q.id === a.path) || near.find((q) => !used.has(q.id))
      a.root.visible = !!q
      if (!q) continue
      used.add(q.id)
      a.path = q.id
      a.root.position.set(q.u, 0, q.v)
      a.root.rotation.y = Math.atan2(q.s.dx, q.s.dz) + (q.reverse ? 0 : Math.PI)
      a.pose(dt, q.reverse ? -q.d : q.d, 1, 0)
    }
    for (const p of players) {
      const show = climate.value.x > 0.28 && Math.hypot(x - p.x, z - p.z) < 70
      p.ball.visible = show
      const f = (time * 0.63) % 1
      p.ball.position.set(p.x + 2.55 * Math.cos(time * 0.63 * Math.PI), 0.15 + 2.6 * f * (1 - f), p.z)
      p.kids.forEach((kid, i) => {
        kid.root.visible = show
        if (!show) return
        const sign = i ? 1 : -1
        kid.root.position.set(
          p.x + sign * (3.1 + 0.18 * Math.sin(time * 4)),
          0,
          p.z + 0.32 * Math.sin(time * 3 + i),
        )
        kid.root.rotation.y = (sign * Math.PI) / 2
        kid.pose(dt, time * 0.91, 0.65, 0)
      })
    }
  }
}
