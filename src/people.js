import { postal } from './postal.js'
import { scooterRide, pram, elder } from './pavement.js'
import { climate, weather } from './seasons.js'
import { dress } from './wardrobe.js'
import { crewUniform } from './uniforms.js'
import { phaseAt, circuit, cycleTrack, nearBody, x5 } from './traffic.js'
import { journeys, itinerary, footHeight, waitForTraffic } from './pedestrianRoutes.js'
import { neighbours as stories } from './locals.js'
import { touches } from './collision.js'
import * as T from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { basket, BASKET_GRIP } from './basket.js'
import { BAG, carrier } from './carriers.js'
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
export function person(scene, asset, figure, { scale = 1, dye, hem, cyclist = false, crew = null } = {}) {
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
  if (crew) crewUniform(skin, crew)
  else if (dye) uniform(skin, dye, hem)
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
  // Seats and vehicles turn with their passengers.
  const dir = (x, y, z) => V(x, y, z).applyQuaternion(root.getWorldQuaternion(new T.Quaternion()))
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
    walk.time = ((distance / (1.31 * scale)) % 1) * walk.getClip().duration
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
  // Holding hands: the taller person's hand hangs with its palm back. The child reaches across it.
  function hold(s, join, up) {
    if (up > 0) arm(s, join.clone().add(dir(-0.02 * s, 0.075, -0.022)), dir(0, 0, 1), dir(0.03 * s, -1, 0))
    else arm(s, join.clone().add(dir(-0.055 * s, -0.012, 0.045)), dir(-0.5 * s, 0, -1), dir(0.8 * s, 0.05, -0.62))
    const { fingers, thumb } = hands[s < 0 ? 0 : 1]
    fingers.forEach((b, i) => b.rotateX(-[0.45, 0.8, 0.5][i % 3]))
    aim(thumb[0], thumb[1], spot(fingers[1]))
  }
  // Close the hand round a handle. Returns the hollow of the fist and the line through its knuckles.
  function fist(s, curl = 1) {
    const { fingers, thumb } = hands[s < 0 ? 0 : 1]
    fingers.forEach((b, i) => b.rotateX(-[0.95, 1.25, 0.8][i % 3] * curl))
    aim(thumb[0], thumb[1], spot(fingers[1]).lerp(spot(fingers[4]), 0.4))
    root.updateWorldMatrix(true, true)
    const at = spot(fingers[3]).add(spot(fingers[5])).multiplyScalar(0.5)
    return { at, axis: spot(fingers[0]).sub(spot(fingers[9])).normalize() }
  }
  return { root, bones, legs, model, world, dir, pose, arm, shadow, hands, hold, fist }
}
export function shopper(actor) {
  const bin = basket()
  actor.root.add(bin)
  bin.rotation.y = pi / 2
  return (phase) => {
    actor.arm(1, actor.world(0.34, 0.86, 0.044 * Math.sin(phase)), actor.dir(-1, 0, 0), actor.dir(0, -1, -0.12))
    const anchor = actor.root.worldToLocal(actor.fist(1).at)
    bin.rotation.x = 0.064 * Math.sin(phase)
    bin.position.copy(anchor).sub(V(...BASKET_GRIP).applyQuaternion(bin.quaternion))
  }
}
// Out on the street the shopping is already packed: one or two carrier bags.
export function bagged(actor, count = 1) {
  const bags = [1, -1].slice(0, count).map((s) => [s, carrier(actor.root)])
  return (phase) => {
    for (const [s, bag] of bags) {
      const swing = Math.sin(phase + (s < 0 ? pi : 0))
      actor.arm(s, actor.world(s * 0.29, 0.83, 0.05 * swing), actor.dir(-s, 0, 0), actor.dir(0, -1, -0.08))
      bag.position.copy(actor.root.worldToLocal(actor.fist(s).at)).y -= BAG.grip[1]
      bag.rotation.set(0.07 * swing, s * 1.45, 0)
    }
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
  let previousX,previousZ,playerVX=0,playerVZ=0
  function walk(id, figure, offset, options = {}) {
    const { child, bag, scale = 1, speed = 1.08 } = options
    const actor = person(scene, asset, figure, { scale, crew: options.crew })
    const accessory = options.crew === 'post' ? postal(actor) : options.pram ? pram(actor,options.pram) : options.elder ? elder(actor) : null
    const temperament = (id.charCodeAt(0)*13+id.length*17)%11 / 10
    actor.root.name = id
    actor.lines = stories[id]
    people.push(actor)
    const kid = child && person(scene, asset, child, { scale: 0.84 })
    const visitsShop = journeys[id].some(([,z]) => z < 0)
    const carry = bag && (visitsShop ? shopper(actor) : bagged(actor, bag))
    const camera = id === 'kenji' && photographer(actor)
    actor.greet = (dt, t) => {
      actor.pose(dt, 0, 0, 0.07 * Math.sin(t * 1.6))
      actor.bones.head.rotateX(0.095 * Math.sin(t * 5) * Math.exp(-t * 0.91))
      if (carry) carry(0)
      if (camera) camera(0)
      accessory?.(0)
      if (kid) kid.pose(dt, 0, 0, 0.22 * Math.sin(t))
    }
    const route = itinerary(journeys[id], speed)
    let time = offset,
      yieldSide = 0,
      slide = 0, lateral = 0, stride = 0, facing = 0, slowing = 1, seen = false
    paths.push((dt, p, bus, cars, driver, trading) => {
      const previous = time
      let point = route(time + dt * slowing)
      const crossing = Math.abs(point.z-65)<1 && Math.abs(Math.sin(point.yaw))>.95 &&
        (Math.sin(point.yaw)<0 ? [-40,15] : [-30,25]).some(edge => {
          const gap = (point.x-edge)*Math.sin(point.yaw)
          return gap>.25 && gap<.87
        })
      const waiting = crossing ? !phaseAt(bus?.seconds||0,point.x>0).walk : (bus?.services || [bus]).some(b=>waitForTraffic(point,b,cars))
      if (!waiting) time += dt * slowing
      else point = route(time)
      const { x, z, yaw, distance, pace, pause, turn: browse } = point
      const height = footHeight(x, z)
      // Only turn at the long stop, never while queued at the crossing.
      const photo = camera && z === 36 ? pause : 0
      const angle = yaw + browse + pi * smooth(photo * 1.8)
      const range = Math.hypot(x - p.x, z - p.z)
      const schoolAge = id==='kit'||id==='jay'||id==='nina'
      const visible = (!schoolAge || climate.value.x>.16) && (trading || !visitsShop) && range < 25 && !(z > 3 && p.z < -5)
      actor.root.visible = visible
      if (kid) kid.root.visible = visible
      if (!visible) {
        yieldSide = slide = lateral = 0
        seen = false
        slowing = 1
        return
      }
      const weight = waiting ? 0 : smooth(pace / 0.23)
      const lift = smooth((photo - 0.42) * 2.3)
      const turn = (Math.sin(time * 1.71) * 0.14 + (1 - weight) * 0.24) * (1 - lift)
      const side = kid ? 0.306 : 0
      // Look ahead along the walking direction. Someone behind or just
      // beside us should never push the whole crowd sideways.
      const tx = Math.cos(yaw), tz = -Math.sin(yaw)
      const lookAhead = 1.75 + temperament*.94 + (options.pram ? .95 : 0)
      const width = kid ? 1.02 : options.pram ? .88 : .71
      let ahead = lookAhead, cross = 0
      const consider = body => {
        const dx = body.x-x, dz = body.z-z
        const forward = dx*tz-dz*tx
        const across = -dx*tx-dz*tz
        // Make room for a faster walker overtaking, without reacting to
        // someone standing behind us or moving away from our path.
        const passing = body===p && forward<-.25 &&
          (playerVX*tz-playerVZ*tx>speed+.18 || (yieldSide && forward>-.92))
        if (forward < (passing ? -1.8 : -.25) || forward >= ahead || Math.abs(across+slide)>width+.19) return
        if (body !== p && forward>1 && (body.vx*tz-body.vz*tx)>speed-.1) return
        ahead = passing ? Math.abs(forward) : forward
        cross = across
      }
      consider(p)
      for (const body of moving) consider(body)
      const sx = side * Math.cos(angle),
        sz = -side * Math.sin(angle)
      // Do not sidestep through a shelf, shop window or entrance pillar.
      const clear = (offset) => {
        const u = x + Math.cos(yaw) * offset, v = z - Math.sin(yaw) * offset
        return open(u - sx, v - sz) && (!kid || open(u + sx, v + sz))
      }
      if (ahead === lookAhead && Math.abs(slide)<.08) yieldSide=0
      if (!yieldSide && ahead < lookAhead && !waiting && weight>.08) {
        const preferred = Math.abs(cross)>.08 ? Math.sign(cross) : temperament>.7 ? -1 : 1
        for (const sign of [preferred,-preferred]) {
          const candidate = sign*width-cross
          if (Math.abs(candidate)<=width+.35 && clear(candidate) && clear(candidate*.5)) {
            yieldSide=sign
            break
          }
        }
      }
      const response = smooth((lookAhead-ahead)/(lookAhead-.62))
      // Return to the route before reaching the next wall, not in a
      // single frame when the offset would already be inside the wall.
      const probe=slide || yieldSide ? route(time+.52*slowing) : point
      const freeAhead = d => {
        const a=probe.yaw, l=Math.cos(a), n=-Math.sin(a)
        return open(probe.x+(d-side)*l,probe.z+(d-side)*n)
          && (!kid || open(probe.x+(d+side)*l,probe.z+(d+side)*n))
      }
      const wanted=yieldSide*response*T.MathUtils.clamp(width-cross*yieldSide,0,width+.17)
      const goal = wanted && freeAhead(wanted) ? wanted : 0
      const desired = waiting || !weight ? 0 : T.MathUtils.clamp((goal-slide)*2.6,-.89,.89)
      lateral = T.MathUtils.damp(lateral,desired,5+temperament*2,dt)
      let shift = slide+dt*lateral
      if (!clear(shift)) {
        shift = clear(slide) ? slide : 0
        lateral = 0
      }
      slowing = T.MathUtils.damp(slowing,1-response*(yieldSide ? .23 : .76),5,dt)
      const px = x + Math.cos(yaw) * shift,
        pz = z - Math.sin(yaw) * shift
      const occupied = (x, z, r) => {
        const point = { x, z }
        return (driver ? nearBody(driver, point, r + 0.16) : touches(p, x, z, r)) ||
          (z > 38 && cars?.some(car => nearBody(car, point, r + 0.12)))
      }
      const blocked = seen && (occupied(px - sx, pz - sz, 0.295) || (kid && occupied(px + sx, pz + sz, 0.206)) ||
        (options.pram && occupied(px-.82*Math.sin(angle), pz-.82*Math.cos(angle),.4)))
      if (blocked) {
        time = previous
        lateral=0
      } else slide = shift
      const actual = actor.root.position
      const travel = !seen || blocked ? 0 : Math.min(dt*2.2,Math.hypot(px-sx-actual.x,pz-sz-actual.z))
      stride += travel
      const target = angle - (blocked ? 0 : Math.atan2(lateral,Math.max(.88,speed*slowing))*.93)
      const diff = target-facing
      facing = seen ? facing+Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*8)) : angle
      const place = (who, s, r) => {
        const pos = who.root.position
        const ox=pos.x, oz=pos.z
        if (!blocked) pos.set(px+s*sx,height,pz+s*sz)
        who.root.rotation.y = facing
        const rate = seen && dt>0 ? 1/dt : 0
        moving.push({ x: pos.x,z:pos.z,r,vx:(pos.x-ox)*rate,vz:(pos.z-oz)*rate })
        who.pose(dt,stride,smooth(travel*rate/.68),kid ? s*turn+pause*.35 : turn)
      }
      place(actor, -1, 0.295)
      seen=true
      accessory?.(stride, pause)
      if (options.pram) moving.push({x:actual.x-.8*Math.sin(facing),z:actual.z-.8*Math.cos(facing),r:.38})
      if (camera) camera(lift)
      if (kid) {
        place(kid, 1, 0.206)
        const join = actor.root.position.clone().lerp(kid.root.position, 0.55)
        join.y = height + 0.86
        actor.hold(1, join, 1)
        kid.hold(-1, join, -1)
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
  walk('kit','Male_Child_01',3,{scale:.9,speed:1.32})
  walk('nina','Hispanic_F_1_Casual',7,{scale:.92,speed:1.36})
  walk('jay','Black_M_3_Casual',11,{scale:.91,speed:1.23})
  walk('kasia', 'White_F_2_Casual', 1.2, { child: 'Male_Child_01', speed: 0.82 })
  walk('samuel', 'Black_M_1_Casual', 0, { child: 'Female_Child_01', speed: 0.85 })
  walk('ines', 'Hispanic_F_1_Casual', 2.4, { bag: true, speed: 0.82 })
  walk('priya', 'MENA_F_2_Casual', 1.7, { bag: true, scale: 0.98 })
  walk('diego', 'Hispanic_M_1_Casual', 3, { bag: true })
  walk('june', 'Black_F_3_Busi', 6.4)
  walk('amina', 'Black_F_1_Casual', 3.2, { speed: 0.94 })
  walk('adam', 'MENA_M_1_Casual', 3, { speed: 1.18 })
  walk('kenji', 'Asian_M_1_Casual', 1.1, { speed: 1.2 })
  walk('elena', 'Asian_F_2_Busi', 17)
  walk('daniel', 'White_M_1_Casual', 12, { speed: 1.33 })
  walk('olena', 'White_F_3_Casual', 5)
  walk('luca', 'MENA_M_3_Busi', 13, { speed: 1.21 })
  walk('tom', 'White_M_2_Casual', 8, { speed: 1.74 })
  walk('anna', 'White_F_1_Casual', 44, { pram: 0x33675c, speed: .92 })
  walk('noor', 'Asian_F_3_Casual', 10, { speed: 1.12 })
  walk('ellis', 'White_M_2_Busi', 5, { elder:true, speed:.82 })
  walk('ben', 'Asian_M_3_Casual', 30, { bag: 2 })
  walk('iris', 'Black_F_2_Casual', 4, { pram: 0x813954, speed: .9 })
  walk('rose', 'White_F_2_Casual', 2, { child: 'Male_Child_01', speed: 0.79 })
  walk('theo', 'Hispanic_M_2_Util', 2, { crew: 'post', speed: 1.24 })
  walk('camille', 'White_F_3_Casual', 6, { bag: 1, speed: 1.02 })
  walk('lena', 'White_F_2_Medi', 14, { speed: 1.18 })
  walk('hugo', 'MENA_M_1_Casual', 22, { bag: 2, speed: 1.1 })
  walk('maeve', 'White_F_1_Casual', 7, { elder:true, speed:.76 })
  // A circuit with no vertical straight forms a pair of parallel straights and two U-turns.
  const forecourt = circuit(-7.38, 7.38, 6.34, 7.9, .78, false)
  const brompton = circuit(-27.52, 11.52, 23.48, 26.52, 1.52, false)
  function cycle(track, v, start, color, figure = 'White_M_2_Casual', electric = false) {
    const rider = person(scene, asset, figure, { cyclist: true }),
      pedal = electric ? scooterRide(rider,color) : ride(rider, color)
    let distance = start,
      rate = 1,
      offset = 0
    paths.push((dt, p, bus, cars, driver) => {
      const previous = distance
      distance += dt * v * rate * (1-.18*weather.value.x-.26*weather.value.y-.08*climate.value.z)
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
        if (moving.some(body => touches(body, px, pz, body.r))) return true
        if (cars?.some(c => nearBody(c,{x:px,z:pz},.29)) || (bus && (bus.services||[bus]).some(b=>nearBody({...b,l:5.74,w:1.34},{x:px,z:pz},.29)))) return true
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
      rider.root.name = electric ? "Scooter" : "Bicycle"
      rider.pose(dt, 0, 0, 0)
      pedal(distance)
    })
  }
  cycle(forecourt, 2.32, 8.55, 0x15847b)
  cycle(brompton, 4.45, 22, 0xdb5140)
  cycle(cycleTrack, 3.95, 24, 0x245f81)
  cycle(cycleTrack, 3.95, 24 + cycleTrack.length / 2, 0xe69d1f, 'White_F_2_Casual')
  cycle(cycleTrack,3.95,24+cycleTrack.length*.25,0x2abba2,'White_M_1_Casual',true)
  cycle(cycleTrack,3.95,24+cycleTrack.length*.75,0xff793e,'Asian_F_1_Casual',true)
  const tick = (dt, p, bus, cars, vehicle, trading = true) => {
    const driver = vehicle && x5(p.x, p.z, vehicle.rotation.y)
    const dx=p.x-previousX,dz=p.z-previousZ
    if (dt>0 && Math.hypot(dx,dz)<dt*6) {
      playerVX=T.MathUtils.damp(playerVX,dx/dt,9,dt)
      playerVZ=T.MathUtils.damp(playerVZ,dz/dt,9,dt)
    } else playerVX=playerVZ=0
    previousX=p.x
    previousZ=p.z
    moving.length = 0
    for (const update of paths) update(dt, p, bus, cars, driver, trading)
  }
  tick.people = people
  return tick
}
