import { dress } from './wardrobe.js'
import { circuit, cycleTrack, nearBody, x5 } from './traffic.js'
import { journeys, itinerary, footHeight, waitForTraffic } from './pedestrianRoutes.js'
import { neighbours as stories } from './locals.js'
import { touches } from './collision.js'
import * as T from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { basket } from './basket.js'
import { reach, aim, gripBar, hang, face } from './avatar.js'
import { bicycle } from './bike.js'
import { helmet, uniform } from './figures.js'

const V = (...v) => new T.Vector3(...v),
  pi = Math.PI
const spot = (bone) => bone.getWorldPosition(V())
const smooth = (t) => T.MathUtils.smoothstep(t, 0, 1)
const disc = new T.CircleGeometry(1, 24).rotateX(-pi / 2)
const shade = new T.MeshBasicMaterial({
  color: 0x24170e,
  opacity: 0.25,
  transparent: true,
  depthWrite: false,
})
export function person(scene, asset, figure, { scale = 1, dye, hem, cyclist = false } = {}) {
  const { scene: source, animations } = asset.figures[figure]
  const root = new T.Group(),
    model = clone(source),
    shadow = new T.Mesh(disc, shade)
  scene.add(root)
  root.add(shadow, model)
  root.scale.setScalar(scale)
  shadow.scale.set(0.27, 1, 0.21)
  shadow.position.y = 0.02
  model.rotation.y = pi
  const skin = model.getObjectByProperty('isSkinnedMesh', true)
  skin.boundingSphere = new T.Sphere(V(0, 0.85, 0), 1.23)
  skin.receiveShadow = true
  if (dye) uniform(skin, dye, hem)
  else dress(skin, { cyclist })
  const bones = Object.fromEntries(skin.skeleton.bones.map((b) => [b.name, b]))
  const mixer = new T.AnimationMixer(model)
  const play = (name) => mixer.clipAction(T.AnimationClip.findByName(animations, name)).play()
  const idle = play('idle'),
    walk = play('walk')
  walk.paused = true
  const arms = [],
    legs = []
  for (const s of [-1, 1]) {
    const joint = (n) => bones[n + (s < 0 ? '_L' : '_R')]
    arms.push([joint('upperarm'), joint('forearm'), joint('hand')])
    legs.push([joint('thigh'), joint('calf'), joint('foot')])
  }
  const world = (x, y, z) => root.localToWorld(V(x, y, z))
  const dir = (x, y, z) => V(x, y, z).applyQuaternion(root.quaternion)
  const hands = ['_L', '_R'].map((suffix) => ({
    middle: bones['middle_01' + suffix],
    thumb: [1, 2].map((i) => bones['thumb_0' + i + suffix]),
    fingers: ['index', 'middle', 'ring', 'pinky'].flatMap((n) =>
      [1, 2, 3].map((i) => bones[n + '_0' + i + suffix]),
    ),
  }))
  const edited = [
    ...arms.flat(),
    ...legs.flat(),
    bones.spine,
    bones.head,
    ...hands.flatMap((h) => [...h.fingers, h.thumb[0]]),
  ]
  const rest = edited.map((b) => b.quaternion.clone())
  function pose(dt, distance, speed, look) {
    edited.forEach((b, i) => b.quaternion.copy(rest[i]))
    walk.time = ((distance / (1.36 * scale)) % 1) * walk.getClip().duration
    walk.setEffectiveWeight(speed)
    idle.setEffectiveWeight(1 - speed)
    mixer.update(dt)
    edited.forEach((b, i) => rest[i].copy(b.quaternion))
    bones.head.rotateY(look)
    relax()
  }
  function relax() {
    root.updateMatrixWorld(true)
    for (const s of [-1, 1]) hang(root, arms[s < 0 ? 0 : 1], hands[s < 0 ? 0 : 1], s)
  }
  // Reach for a point, then set the wrist in line with the forearm or along `fingers`.
  function arm(s, goal, palm = dir(-s, 0, 0), fingers = null) {
    const side = s < 0 ? 0 : 1,
      [upper, fore, wrist] = arms[side]
    reach(upper, fore, wrist, goal, dir(s * 0.48, -1, 0.62))
    face(wrist, hands[side], fingers || spot(wrist).sub(spot(fore)).normalize(), palm, s)
    return wrist
  }
  function hold(s, join) {
    const wrist = arm(s, join.clone().add(dir(-0.045 * s, 0.037 * s, 0)))
    const { middle, fingers } = hands[s < 0 ? 0 : 1]
    aim(wrist, middle, join)
    fingers.forEach((b, i) => b.rotateX(-[0.26, 0.55, 0.34][i % 3]))
  }
  return { root, bones, legs, model, world, dir, pose, arm, shadow, hands, hold }
}
export function shopper(actor) {
  const bin = basket()
  actor.root.add(bin)
  bin.rotation.y = pi / 2
  return (phase) => {
    const wrist = actor.arm(1, actor.world(0.355, 0.84, 0.044 * Math.sin(phase)))
    const anchor = actor.root.worldToLocal(wrist.getWorldPosition(V()))
    bin.position.copy(anchor).sub(V(0, 0.233, 0))
    bin.rotation.x = 0.064 * Math.sin(phase)
  }
}
// Kenji carries a compact camera and frames the supermarket from the far pavement.
function photographer(actor) {
  const camera = new T.Group()
  actor.root.add(camera)
  const black = new T.MeshStandardMaterial({ color: 0x222529, roughness: 0.45 })
  const silver = new T.MeshStandardMaterial({ color: 0xc2c3bd, metalness: 0.35 })
  const glass = new T.MeshStandardMaterial({ color: 0x16465c, roughness: 0.14 })
  const cube = new T.BoxGeometry()
  const lens = new T.CylinderGeometry(0.5, 0.5, 1, 24).rotateX(pi / 2)
  function part(shape, material, x, y, z, w, h, d) {
    const piece = new T.Mesh(shape, material)
    piece.position.set(x, y, z)
    piece.scale.set(w, h, d)
    camera.add(piece)
  }
  part(cube, black, 0, 0, 0, 0.155, 0.09, 0.058)
  part(cube, silver, 0, 0.038, 0, 0.158, 0.017, 0.061)
  part(cube, black, 0, 0.05, 0, 0.046, 0.031, 0.069)
  part(cube, glass, 0, -0.006, 0.03, 0.093, 0.059, 0.005)
  part(lens, black, 0, 0, -0.063, 0.087, 0.087, 0.076)
  part(lens, silver, 0, 0, -0.095, 0.089, 0.089, 0.008)
  part(lens, glass, 0, 0, -0.101, 0.071, 0.071, 0.004)
  return (lift) => {
    const head = actor.root.worldToLocal(spot(actor.bones.head))
    camera.position.set(head.x, head.y - 0.45 + lift * 0.5, head.z - 0.31 + lift * 0.115)
    camera.rotation.x = -0.24 + lift * 0.34
    for (const side of [-1, 1]) {
      const grip = camera.localToWorld(V(side * 0.091, -0.012, 0.012))
      actor.arm(
        side,
        grip.add(actor.dir(side * 0.018, -0.034, 0.06)),
        actor.dir(-side, 0, 0),
        actor.dir(-side * 0.19, 0.33, -1),
      )
      actor.hands[side < 0 ? 0 : 1].fingers.forEach((bone, index) => {
        bone.rotateX(-[0.27, 0.64, 0.44][index % 3])
      })
    }
  }
}
function ride(actor, color) {
  const roll = bicycle(actor.root, color)
  actor.shadow.scale.set(0.2, 1, 0.88)
  actor.model.position.y = 0.12
  const lid = helmet(color)
  lid.position.set(0, 0.137, 0.022)
  actor.bones.head.add(lid)
  return (distance) => {
    const angle = roll(distance)
    actor.bones.spine.rotateX(0.49)
    actor.bones.head.rotateX(-0.37)
    actor.root.updateMatrixWorld(true)
    for (const s of [-1, 1]) {
      const leg = actor.legs[s < 0 ? 0 : 1],
        foot = leg[2]
      const orientation = foot.getWorldQuaternion(new T.Quaternion())
      const goal = actor.world(
        0.112 * s,
        0.41 + s * 0.155 * Math.cos(angle),
        -0.066 + s * 0.155 * Math.sin(angle),
      )
      reach(...leg, goal, actor.dir(s * 0.11, 0, -1))
      foot.quaternion.copy(
        foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(orientation),
      )
      const hand = actor.arm(s, actor.world(s * 0.18, 1.103, -0.402))
      const { middle, fingers } = actor.hands[s < 0 ? 0 : 1]
      gripBar(hand, middle, fingers, actor.world(s * 0.18, 1.05, -0.47), actor.dir, s)
    }
  }
}
export function neighbours(scene, asset, moving, open = () => true) {
  const paths = [],
    people = []
  function walk(id, figure, offset, options = {}) {
    const { child, bag, scale = 1, speed = 1.08 } = options
    const actor = person(scene, asset, figure, { scale })
    actor.lines = stories[id]
    people.push(actor)
    const kid = child && person(scene, asset, child, { scale: 0.84 })
    const carry = bag && shopper(actor)
    const camera = id === 'kenji' && photographer(actor)
    actor.greet = (dt, t) => {
      actor.pose(dt, 0, 0, 0.07 * Math.sin(t * 1.6))
      actor.bones.head.rotateX(0.095 * Math.sin(t * 5) * Math.exp(-t * 0.91))
      if (carry) carry(0)
      if (camera) camera(0)
      if (kid) kid.pose(dt, 0, 0, 0.22 * Math.sin(t))
    }
    const visitsShop = journeys[id].some(([,z]) => z < 0)
    const route = itinerary(journeys[id], speed)
    let time = offset,
      yieldSide = 0,
      slide = 0
    paths.push((dt, p, bus, cars, driver, trading) => {
      const previous = time
      let point = route(time + dt)
      const waiting = waitForTraffic(point, bus, cars)
      if (!waiting) time += dt
      else point = route(time)
      const { x, z, yaw, distance, pace, pause, turn: browse } = point
      const height = footHeight(x, z)
      // Only turn at the long stop, never while queued at the crossing.
      const photo = camera && z === 36 ? pause : 0
      const angle = yaw + browse + pi * smooth(photo * 1.8)
      const range = Math.hypot(x - p.x, z - p.z)
      const visible = (trading || !visitsShop) && range < 25 && !(z > 3 && p.z < -5)
      actor.root.visible = visible
      if (kid) kid.root.visible = visible
      if (!visible) {
        yieldSide = slide = 0
        return
      }
      const weight = waiting ? 0 : smooth(pace / 0.23)
      const lift = smooth((photo - 0.42) * 2.3)
      const turn = (Math.sin(time * 1.71) * 0.14 + (1 - weight) * 0.24) * (1 - lift)
      const side = kid ? 0.306 : 0
      // Both members of a family yield together so their hands stay joined.
      let avoid = p, separation = range
      // Give the player priority, then step around earlier groups on this path.
      if (range > 2.24) {
        for (const body of moving) {
          const gap = Math.hypot(body.x - x, body.z - z)
          if (gap < separation) {
            avoid = body
            separation = gap
          }
        }
      }
      const cross = (x - avoid.x) * Math.cos(yaw) - (z - avoid.z) * Math.sin(yaw)
      // Keep to the same side until the player has passed, even if they turn.
      if (separation > 2.24) yieldSide = 0
      else if (!yieldSide || yieldSide * (cross + slide) < -0.1)
        yieldSide = Math.sign(cross + slide) || 1
      const clearance =
        yieldSide * smooth((2.22 - separation) / 1.32) * Math.max(0, (kid ? 1.02 : 0.73) - cross * yieldSide)
      let shift = slide + T.MathUtils.clamp(clearance - slide, -dt * 1.68, dt * 1.68)
      const sx = side * Math.cos(angle),
        sz = -side * Math.sin(angle)
      // Do not sidestep through a shelf, shop window or entrance pillar.
      const clear = (offset) => {
        const u = x + Math.cos(yaw) * offset, v = z - Math.sin(yaw) * offset
        return open(u - sx, v - sz) && (!kid || open(u + sx, v + sz))
      }
      while (Math.abs(shift) > 0.01 && !clear(shift)) shift *= 0.7
      if (!clear(shift)) shift = 0
      const px = x + Math.cos(yaw) * shift,
        pz = z - Math.sin(yaw) * shift
      const occupied = (x, z, r) => {
        const point = { x, z }
        return (driver ? nearBody(driver, point, r + 0.16) : touches(p, x, z, r)) ||
          (z > 38 && cars?.some(car => nearBody(car, point, r + 0.12)))
      }
      const blocked = occupied(px - sx, pz - sz, 0.295) || (kid && occupied(px + sx, pz + sz, 0.206))
      if (blocked) {
        time = previous
        // Pause forward progress but keep yielding sideways when approached head-on.
        const step = shift - slide,
          dx = step * Math.cos(yaw),
          dz = -step * Math.sin(yaw)
        const safe = (who, r) => {
          const pos = who.root.position
          return open(pos.x + dx, pos.z + dz) && !occupied(pos.x + dx, pos.z + dz, r)
        }
        if (safe(actor, 0.295) && (!kid || safe(kid, 0.206))) {
          for (const who of kid ? [actor, kid] : [actor]) {
            who.root.position.x += dx
            who.root.position.z += dz
          }
          slide = shift
        }
      } else slide = shift
      const place = (who, s, r) => {
        const pos = who.root.position
        if (!blocked) {
          pos.set(px + s * sx, height, pz + s * sz)
          who.root.rotation.y = angle
        }
        const velocity = blocked ? 0 : speed * weight
        moving.push({ x: pos.x, z: pos.z, r, vx: -Math.sin(yaw) * velocity, vz: -Math.cos(yaw) * velocity })
        who.pose(dt, distance, blocked ? 0 : weight, kid ? s * turn + pause * 0.35 : turn)
      }
      place(actor, -1, 0.295)
      if (camera) camera(lift)
      if (kid) {
        place(kid, 1, 0.206)
        const join = actor.root.position.clone().lerp(kid.root.position, 0.55)
        join.y = height + 0.86
        actor.hold(1, join)
        kid.hold(-1, join)
      }
      if (carry) {
        carry(distance * 4.5)
        // Browse a shelf during the pause at the end of each shopping aisle.
        if (z < 0 && browse) {
          const stretch = pause ** 4
          const wrist = actor.world(-0.32, 0.84 + 0.48 * stretch, -0.08 - 0.52 * stretch)
          actor.arm(-1, wrist)
        }
      }
    })
  }
  walk('kasia', 'Female_Adult_01', 1.2, { child: 'Male_Child_01', speed: 0.82 })
  walk('samuel', 'Male_Adult_12', 0, { child: 'Female_Child_01', speed: 0.85 })
  walk('ines', 'Female_Adult_09', 2.4, { bag: true, speed: 0.82 })
  walk('priya', 'Female_Adult_08', 1.7, { bag: true, scale: 0.98 })
  walk('diego', 'Male_Adult_10', 3, { bag: true })
  walk('june', 'Business_Female_01', 6.4)
  walk('amina', 'Female_Adult_06', 3.2, { child: 'Female_Child_02', speed: 0.94 })
  walk('adam', 'Male_Adult_16', 3, { child: 'Male_Child_01' })
  walk('kenji', 'Business_Male_02', 1.1, { speed: 1.2 })
  walk('elena', 'Female_Adult_14', 17)
  walk('daniel', 'Male_Adult_04', 12, { speed: 1.33 })
  walk('olena', 'Female_Adult_17', 5)
  walk('luca', 'Male_Adult_10', 13, { speed: 1.21 })
  walk('tom', 'Male_Adult_04', 8, { speed: 1.74 })
  walk('anna', 'Female_Adult_17', 44, { child: 'Female_Child_01', speed: .92 })
  walk('noor', 'Female_Adult_14', 10, { speed: 1.12 })
  walk('ellis', 'Business_Male_02', 5)
  walk('ben', 'Male_Adult_12', 30, { bag: true })
  walk('iris', 'Female_Adult_08', 4, { child: 'Female_Child_02', speed: .9 })
  walk('rose', 'Female_Adult_09', 2, { child: 'Male_Child_01', speed: 0.79 })
  walk('maeve', 'Female_Adult_13', 7)
  // A circuit with no vertical straight forms a pair of parallel straights and two U-turns.
  const forecourt = circuit(-7.38, 7.38, 6.34, 7.9, .78, false)
  const brompton = circuit(-27.52, 11.52, 23.48, 26.52, 1.52, false)
  function cycle(track, v, start, color, figure = 'Sports_Male_04') {
    const rider = person(scene, asset, figure, { cyclist: true }),
      pedal = ride(rider, color)
    let distance = start,
      rate = 1,
      offset = 0
    paths.push((dt, p, bus, cars, driver) => {
      const previous = distance
      distance += dt * v * rate
      const { x, z: lane, dx, dz } = track.pose(distance)
      // Ease away from an approaching X5 before it reaches the bicycle.
      const previousOffset = offset
      const room = Math.min(x + 26, 10 - x)
      const proximity = driver ? smooth((12 - Math.abs(p.x - x)) / 6) : 0
      const desired = driver && track === brompton && room > 0 && Math.abs(lane - p.z) < 1.9
        ? clampLane(p.z < lane ? p.z + 1.9 : p.z - 1.9) * proximity * smooth(room / 3)
        : 0
      function clampLane(target) {
        return T.MathUtils.clamp(target, 23.23, 28.06) - lane
      }
      offset += T.MathUtils.clamp(desired - offset, -dt * 1.9, dt * 1.9)
      const y = lane + offset
      const ahead = (p.x - x) * dx + (p.z - y) * dz
      const across = Math.abs((p.z - y) * dx - (p.x - x) * dz)
      rate = T.MathUtils.damp(
        rate,
        ahead > 0 && across < 1.28 ? smooth((ahead - 1.54) / 1.48) : 1,
        10,
        dt,
      )
      rider.root.visible = p.z > -4 && Math.hypot(p.x - x, p.z - y) < 32
      if (!rider.root.visible) return
      // Three overlapping discs follow the frame and wheels around both bends.
      const angle = Math.atan2(-dx, -dz)
      const offsets = [-0.56, 0, 0.56]
      if (offsets.some(t => {
        const px = x + t * Math.sin(angle), pz = y + t * Math.cos(angle)
        if (track === cycleTrack && moving.some(body => touches(body, px, pz, body.r))) return true
        return driver ? nearBody(driver, { x: px, z: pz }, 0.42) : touches(p, px, pz, 0.266)
      })) {
        offset = previousOffset
        distance = previous
        rate = 0
      } else {
        rider.root.position.set(x, 0, y)
        rider.root.rotation.y = angle
      }
      const pos = rider.root.position,
        a = rider.root.rotation.y
      for (const t of offsets)
        moving.push({ x: pos.x + t * Math.sin(a), z: pos.z + t * Math.cos(a), r: 0.266 })
      rider.pose(dt, 0, 0, 0)
      pedal(distance)
    })
  }
  cycle(forecourt, 2.32, 8.55, 0x15847b)
  cycle(brompton, 4.45, 22, 0xdb5140)
  cycle(cycleTrack, 3.95, 24, 0x245f81)
  cycle(cycleTrack, 3.95, 24 + cycleTrack.length / 2, 0xe69d1f, 'Female_Adult_09')
  const tick = (dt, p, bus, cars, vehicle, trading = true) => {
    const driver = vehicle && x5(p.x, p.z, vehicle.rotation.y)
    moving.length = 0
    for (const update of paths) update(dt, p, bus, cars, driver, trading)
  }
  tick.people = people
  return tick
}
