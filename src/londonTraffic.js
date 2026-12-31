import * as T from 'three'
import data from './london.json'
import { fit, attachPlates, lengths, wheelRoll } from './motors.js'
import { fillCar } from './riders.js'

const gap = ([x, z], [u, v]) => Math.hypot(x - u, z - v)
const heading = ([x, z], [u, v]) => Math.atan2(u - x, v - z)
const fleet = ['mini', 'evoque', 'ford', 'porsche', 'compact', 'defender', 'hatch', 'mini']
const colours = [0x103e36, 0x3e464e, 0x962e26, 0xd3d5d6, 0x233c54, 0xc5bb9e, 0x7a2736, 0xe8e6dc]

// Join offset left-hand lanes at the original map junctions. Only pair
// directions present in the data; never reverse down a marked one-way road.
function circuits() {
  const lanes = data.drives.map((p) => ({
    p,
    start: p[0],
    end: p.at(-1),
    enter: heading(p[0], p[1]),
    exit: heading(p.at(-2), p.at(-1)),
  }))
  for (const lane of lanes) {
    if (lane.back) continue
    const back = lanes.find(
      (l) =>
        l !== lane &&
        !l.back &&
        gap(lane.end, l.start) < 5.5 &&
        gap(lane.start, l.end) < 5.5 &&
        Math.cos(l.enter - lane.exit) < -0.75 &&
        Math.cos(l.exit - lane.enter) < -0.75,
    )
    if (back) {
      lane.back = back
      back.back = lane
    }
  }
  const paired = lanes.filter((l) => l.back)
  // Continue on the straightest matching arm in both directions.
  for (const lane of paired) {
    let best = 5
    for (const next of paired) {
      if (next === lane.back || next === lane) continue
      const alignment = Math.cos(lane.exit - next.enter)
      if (alignment < 0.42) continue
      const cost = gap(lane.end, next.start) + 6 * (1 - alignment)
      if (cost < best) {
        best = cost
        lane.next = next
      }
    }
  }
  const routes = []
  for (const lane of paired) {
    if (lane.used) continue
    const route = [lane]
    lane.used = lane.back.used = true
    for (const first of [lane, lane.back]) {
      let l = first
      while (l.next && !l.next.used && l.next.back.next === l.back) {
        l = l.next
        l.used = l.back.used = true
        if (first === lane) route.push(l)
        else route.unshift(l.back)
      }
    }
    const outbound = route.flatMap((l) => l.p)
    const inbound = route.reverse().flatMap((l) => l.back.p)
    if (outbound.reduce((s, p, i) => s + (i ? gap(p, outbound[i - 1]) : 0), 0) < 72) continue
    // Round the end turns. Keep long straight segments from making the
    // interpolating spline bow out into a pavement at the junction.
    const points = []
    for (const side of [outbound, inbound]) {
      const end = side.at(-1),
        other = (side === outbound ? inbound : outbound)[0]
      const tangent = heading(side.at(-2), end)
      const radius = gap(end, other) / 2
      for (const [x, z] of side) {
        const a = points.at(-1),
          b = new T.Vector3(x, 0, z)
        const d = a?.distanceTo(b)
        if (d < 0.45) continue
        if (d > 9) {
          points.push(a.clone().lerp(b, 3 / d), b.clone().lerp(a, 3 / d))
        }
        points.push(b)
      }
      points.push(
        new T.Vector3(
          (end[0] + other[0]) / 2 + radius * Math.sin(tangent),
          0,
          (end[1] + other[1]) / 2 + radius * Math.cos(tangent),
        ),
      )
    }
    const path = new T.CatmullRomCurve3(points, true)
    path.arcLengthDivisions = points.length * 8
    routes.push(path)
  }
  return routes
}

function contactShadow() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const c = canvas.getContext('2d'),
    g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, '#120f0be0')
  g.addColorStop(0.6, '#120f0b95')
  g.addColorStop(1, '#120f0b00')
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
  return new T.MeshBasicMaterial({ map: new T.CanvasTexture(canvas), transparent: true, depthWrite: false })
}

export function londonTraffic(scene, avatar, animateBus) {
  const parked = data.parking.map(([x, z, a], i) => ({ x, z, a, id: i }))
  const moving = []
  for (const path of circuits()) {
    const brompton = path.points.some((p) => Math.hypot(p.x - 1308, p.z - 549) < 4)
    const length = path.getLength()
    const count = Math.max(1, Math.round(length / 105))
    const phase = Math.random()
    for (let j = 0; j < count; j++) {
      const id = moving.length + parked.length
      moving.push({
        id,
        bus: brompton && j === 0,
        path,
        length,
        d: ((j + phase) * length) / count,
        speed: 5,
        cruise: 5.6 + (id % 5) * 0.37,
      })
    }
  }
  // A hundred lanes share a small set of reusable scene nodes. Only vehicles
  // close enough to see through the windows need a seated human.
  const shadow = contactShadow(),
    pad = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  const active = new Map(),
    pool = []
  function bodyFor(model) {
    const free = pool.findIndex((o) => o.model === model)
    if (free !== -1) return pool.splice(free, 1)[0]
    const body = new T.Group()
    const i = pool.length + active.size
    fit(model, { body }, colours[i % colours.length])
    const roll = wheelRoll(body)
    attachPlates(body, model, 'LK' + (10 + (i % 14)) + ' ' + String.fromCharCode(65 + (i % 25)) + 'SW')
    body.traverse((o) => (o.castShadow = false))
    const patch = new T.Mesh(pad, shadow)
    patch.scale.set(3.45, 1, lengths[model] * 1.43)
    patch.position.y = 0.038
    body.add(patch)
    return { body, model, roll }
  }
  const centre = new T.Vector3(),
    front = new T.Vector3(),
    back = new T.Vector3()
  function update(dt, x, z, hasCar = false) {
    animateBus.root.visible = false
    const near = []
    for (const c of parked) {
      c.r2 = (c.x - x) ** 2 + (c.z - z) ** 2
      if (c.r2 < 80 ** 2) near.push(c)
    }
    for (const c of moving) {
      c.path.getPointAt(c.d / c.length, centre)
      c.x = centre.x
      c.z = centre.z
      c.r2 = (c.x - x) ** 2 + (c.z - z) ** 2
      if (c.r2 > 125 ** 2) {
        c.speed = c.cruise
        c.d = (c.d + c.speed * dt) % c.length
        continue
      }
      c.path.getPointAt(((c.d + 1.3) % c.length) / c.length, front)
      c.path.getPointAt(((c.d + c.length - 1.3) % c.length) / c.length, back)
      c.a = Math.atan2(front.x - back.x, front.z - back.z)
      c.turn = front.distanceTo(back) < 2.46
      near.push(c)
    }
    near.sort((a, b) => a.r2 - b.r2)
    for (const c of near) {
      if (!c.path) continue
      let desired = c.turn ? 1.7 : c.cruise
      const dx = Math.sin(c.a),
        dz = Math.cos(c.a)
      const yieldTo = (u, v, clearance, width) => {
        const forward = (u - c.x) * dx + (v - c.z) * dz
        if (forward < 0 || forward > 16 || Math.abs((u - c.x) * dz - (v - c.z) * dx) > width) return
        desired = Math.min(desired, Math.max(0, (forward - clearance) * 1.3))
      }
      yieldTo(x, z, (hasCar ? 5.2 : 3.6) + (c.bus ? 3.6 : 0), hasCar ? 2.02 : 1.62)
      if (desired === 0) c.speed = 0
      for (const other of near) {
        if (other === c || !other.path) continue
        // Yield to a car ahead; at a crossing give one stream priority.
        const dot = Math.cos(other.a - c.a)
        if (dot > 0.65 || (dot > -0.65 && c.id > other.id))
          yieldTo(other.x, other.z, 5.9 + (c.bus || other.bus ? 3.6 : 0), 2.05)
      }
      c.speed = T.MathUtils.clamp(desired, Math.max(0, c.speed - dt * 5), c.speed + dt * 1.85)
      c.d = (c.d + c.speed * dt) % c.length
    }
    let driving = 0,
      standing = 0
    const visible = new Set(near.filter((c) => (c.path ? ++driving <= 7 : ++standing <= 10)))
    for (const [c, slot] of active) {
      if (visible.has(c)) continue
      active.delete(c)
      scene.remove(slot.body)
      pool.push(slot)
    }
    for (const c of visible) {
      if (c.bus) {
        animateBus(
          {
            pose: { x: c.x, z: c.z, a: Math.PI / 2 - c.a },
            travel: c.d,
            speed: c.speed,
            braking: c.speed < 2,
            signalling: c.turn,
            elapsed: c.d / 6,
            doors: 0,
            remaining: 0,
          },
          false,
        )
        continue
      }
      if (!active.has(c)) {
        const slot = bodyFor(fleet[c.id % fleet.length])
        active.set(c, slot)
        scene.add(slot.body)
      }
      const slot = active.get(c),
        { body, model } = slot
      const seated = c.path && c.r2 < 27 ** 2 && model !== 'defender' && model !== 'evoque'
      if (seated && !slot.cab) {
        // Seat coordinates are local to an untransformed vehicle.
        body.position.set(0, 0, 0)
        body.rotation.y = 0
        slot.cab = fillCar(body, avatar, model, c.id % 7)
      }
      if (slot.cab) slot.cab.visible = !!seated
      slot.roll?.(c.d || 0)
      body.position.set(c.x, 0.018, c.z)
      body.rotation.y = c.a + Math.PI
    }
  }

  const coach = moving.find((c) => c.bus)
  update.blocked = (x, z) => {
    if (coach && animateBus.root.visible) {
      const dx = x - coach.x,
        dz = z - coach.z,
        s = Math.sin(coach.a),
        c = Math.cos(coach.a)
      if (Math.abs(dx * s + dz * c) < 6.1 && Math.abs(dx * c - dz * s) < 1.58) return true
    }
    for (const [c, { model }] of active) {
      if (!c.path) continue // londonSpace owns parked vehicles
      const dx = Math.sin(c.a),
        dz = Math.cos(c.a)
      if (
        Math.abs((x - c.x) * dx + (z - c.z) * dz) < lengths[model] / 2 + 0.32 &&
        Math.abs((x - c.x) * dz - (z - c.z) * dx) < 1.25
      )
        return true
    }
    return false
  }
  return update
}
