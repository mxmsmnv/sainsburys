import { badge } from './branding.js'
import * as T from 'three'
import { Kit, disc, finishes } from './forms.js'
import { basket, foldHandles } from './basket.js'
const V = (...v) => new T.Vector3(...v)
const lerp = T.MathUtils.lerp
let model
// Nested wire trolley with a bent tube chassis, child seat and swivel castors.
export function trolley() {
  if (model) return model.clone()
  model = new T.Group()
  const { chrome, orange, charcoal, rubber, grey, red, steel } = finishes()
  const wires = []
  const wire = (a, b, r = 0.0024) => wires.push([a, b, r])
  // s: left to right, t: front to rear, h: floor to rim.
  const at = (s, t, h) =>
    V(
      s * lerp(lerp(0.196, 0.232, t), lerp(0.238, 0.284, t), h),
      lerp(-0.339, lerp(-0.036, 0.004, t), h),
      lerp(lerp(-0.335, 0.335, t), lerp(-0.402, 0.362, t), h),
    )
  const rows = [0, 0.13, 0.27, 0.42, 0.58, 0.76, 1]
  for (const h of rows) {
    const heavy = h === 1 ? 0.0052 : h === 0 ? 0.0042 : 0.0026
    for (const s of [-1, 1]) wire(at(s, 0, h), at(s, 1, h), heavy)
    wire(at(-1, 0, h), at(1, 0, h), heavy)
    if (h <= 0.58) wire(at(-1, 1, h), at(1, 1, h), heavy)
  }
  for (let i = 0; i <= 24; i++) for (const s of [-1, 1]) wire(at(s, i / 24, 0), at(s, i / 24, 1))
  for (let i = 1; i < 16; i++) {
    const s = i / 8 - 1
    wire(at(s, 0, 0), at(s, 0, 1))
    wire(at(s, 1, 0), at(s, 1, 0.58))
    wire(at(s, 0, 0), at(s, 1, 0))
  }
  for (let i = 1; i < 9; i++) wire(at(-1, i / 9, 0), at(1, i / 9, 0), 0.0032)
  // Lower rack for heavy items.
  const rack = (s, z) => V(s * lerp(0.205, 0.243, (z + 0.33) / 0.66), -0.756, z)
  for (let i = -6; i <= 6; i++) wire(rack(i / 6.4, -0.32), rack(i / 6.4, 0.3), 0.0026)
  for (const z of [-0.32, -0.16, 0, 0.16, 0.3]) wire(rack(-1, z), rack(1, z), 0.0034)
  const geo = new T.CylinderGeometry(1, 1, 1, 7, 1, true),
    part = new T.Object3D()
  const mesh = new T.InstancedMesh(geo, chrome, wires.length)
  wires.forEach(([a, b, r], i) => {
    part.position.lerpVectors(a, b, 0.5)
    part.scale.set(r, a.distanceTo(b), r)
    part.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())
    part.updateMatrix()
    mesh.setMatrixAt(i, part.matrix)
  })
  mesh.castShadow = mesh.receiveShadow = true
  model.add(mesh)

  const kit = new Kit()
  for (const s of [-1, 1]) {
    // One bent tube carries the handle, the basket and the rear castor.
    kit.pipe(
      chrome,
      [
        V(s * 0.279, 0.034, 0.483),
        V(s * 0.273, -0.07, 0.424),
        V(s * 0.262, -0.36, 0.352),
        V(s * 0.248, -0.77, 0.335),
        V(s * 0.204, -0.77, -0.335),
      ],
      0.0125,
      { radius: 0.07, sides: 12 },
    )
    kit.pipe(chrome, [V(s * 0.212, -0.77, -0.22), V(s * 0.2, -0.56, -0.262), at(s * 0.98, 0.12, 0)], 0.0095, {
      radius: 0.06,
    })
    kit.block(charcoal, s * 0.279, 0.036, 0.482, 0.036, 0.052, 0.062, 0.013)
    // Bumpers at the front corners and along the rim.
    const corner = at(s, 0, 1)
    kit.block(orange, corner.x, corner.y - 0.012, corner.z, 0.026, 0.052, 0.034, 0.011)
    const waist = at(s, 0.42, 1)
    kit.block(orange, waist.x + s * 0.003, waist.y, waist.z, 0.015, 0.02, 0.11, 0.007)
    for (const z of [-0.32, 0.33]) {
      const x = s * 0.236,
        hub = [x, -0.902, z + 0.029]
      kit.add(disc(0.017, 0.03, 18), steel, [x, -0.79, z])
      kit.add(disc(0.025, 0.012, 20), charcoal, [x, -0.811, z])
      for (const a of [-1, 1])
        kit.block(steel, x + a * 0.0185, -0.861, z + 0.015, 0.004, 0.1, 0.034, 0.0018, [-0.29, 0, 0])
      kit.block(steel, x, -0.818, z + 0.003, 0.041, 0.005, 0.04, 0.002)
      kit.add(disc(0.06, 0.02, 30), rubber, hub, [0, 0, Math.PI / 2])
      kit.add(disc(0.045, 0.024, 26), grey, hub, [0, 0, Math.PI / 2])
      kit.add(disc(0.011, 0.047, 14), steel, hub, [0, 0, Math.PI / 2])
    }
  }
  for (const z of [-0.325, 0.31])
    kit.rod(chrome, V(-0.204 - (z > 0 ? 0.042 : 0), -0.77, z), V(0.204 + (z > 0 ? 0.042 : 0), -0.77, z), 0.011)
  // Double top wire with rounded corners.
  const [a, b, c, d] = [at(-1, 1, 1), at(-1, 0, 1), at(1, 0, 1), at(1, 1, 1)]
  kit.pipe(chrome, [a, b, c, d].map((v) => v.clone().add(V(0, 0.011, 0))), 0.0058, { radius: 0.035 })
  // Push bar: a soft orange sleeve between two end grips.
  kit.rod(steel, V(-0.27, 0.046, 0.495), V(0.27, 0.046, 0.495), 0.012, 14)
  kit.rod(orange, V(-0.246, 0.046, 0.495), V(0.246, 0.046, 0.495), 0.0195, 24)
  for (const s of [-1, 1]) {
    kit.rod(charcoal, V(s * 0.244, 0.046, 0.495), V(s * 0.262, 0.046, 0.495), 0.0215, 24)
    kit.block(orange, s * 0.078, 0.046, 0.495, 0.004, 0.047, 0.047, 0.002)
  }
  // Name plate faces the shopper from the middle of the bar.
  kit.block(orange, 0, 0.058, 0.499, 0.158, 0.042, 0.03, 0.01, [-0.57, 0, 0])
  // Pound-coin lock with its key and chain.
  kit.block(charcoal, 0.206, 0.082, 0.47, 0.064, 0.036, 0.086, 0.011, [0.12, 0, 0])
  kit.block(orange, 0.206, 0.1005, 0.476, 0.046, 0.003, 0.05, 0.0012, [0.12, 0, 0])
  kit.block(steel, 0.206, 0.098, 0.437, 0.03, 0.006, 0.004, 0.001, [0.12, 0, 0])
  kit.block(steel, 0.206, 0.076, 0.42, 0.021, 0.009, 0.03, 0.003)
  kit.pipe(steel, [V(0.182, 0.066, 0.45), V(0.186, -0.05, 0.43), V(0.215, -0.09, 0.42), V(0.24, -0.03, 0.42)], 0.0028, {
    radius: 0.06,
    sides: 6,
  })
  // Folded child seat with leg openings and a red flap.
  kit.block(orange, 0, -0.078, 0.376, 0.42, 0.118, 0.009, 0.0045, [-0.1, 0, 0])
  for (const s of [-1, 1]) kit.block(charcoal, s * 0.176, -0.076, 0.3825, 0.042, 0.082, 0.004, 0.0018, [-0.1, 0, 0])
  kit.block(red, 0, -0.152, 0.366, 0.4, 0.016, 0.022, 0.006)
  kit.pipe(chrome, [at(-1, 1, 1), V(-0.27, 0.02, 0.41), V(0.27, 0.02, 0.41), at(1, 1, 1)], 0.0052, { radius: 0.03 })
  kit.finish(model)
  badge(model, 0, 0.0679, 0.5139, 0.139, -0.57)
  return model.clone()
}
export function equipmentBay({ scene, box, solid, sign, contact }) {
  const hits = [],
    stock = []
  function hit(kind, x, y, z, w, h, d) {
    hits.push({ kind, bounds: new T.Box3().setFromCenterAndSize(V(x, y, z), V(w, h, d)) })
  }
  for (let i = 0; i < 6; i++) {
    const x = 4.65 + i * 0.674,
      cart = trolley()
    badge(cart, 0, -0.078, 0.3822, 0.27, -0.1)
    cart.position.set(x, 0.966, 1.55)
    scene.add(cart)
    stock.push({ kind: 'trolley', obj: cart })
    contact(x, 0.009, 1.55, 0.98, 1.58)
  }
  solid(6.33, 1.6, 4.08, 1.04, 1.1)
  hit('trolley', 6.33, 0.54, 1.6, 4.08, 1.08, 1.09)
  box(7.03, 2.26, 0.296, 3.11, 0.58, 0.089, 0x273336)
  sign('Trolleys & baskets', 7.03, 2.26, 0.349, 3.04, 0.536, '#263538', 'white', 0, 'bold', 0.48)
  for (const [x, z] of [
    [-2.42, -1.34],
    [3.91, 1.55],
  ]) {
    // Baskets nest on a low wheeled base with an open guide frame.
    const base = 0x33383c
    box(x, 0.075, z, 0.52, 0.05, 0.37, base)
    for (let s of [-1, 1]) {
      box(x + s * 0.2, 0.026, z, 0.05, 0.052, 0.29, 0x1c1f22)
      box(x + s * 0.252, 0.33, z, 0.014, 0.5, 0.03, base)
    }
    for (let i = 0; i < 8; i++) {
      const nested = basket()
      nested.position.set(x, 0.312 + i * 0.066, z)
      foldHandles(nested, 1)
      scene.add(nested)
    }
    const top = basket()
    top.position.set(x, 0.312 + 8 * 0.066, z)
    foldHandles(top, 1)
    scene.add(top)
    stock.push({ kind: 'basket', obj: top })
    solid(x, z, 0.59, 0.47, 1.1)
    hit('basket', x, 0.56, z, 0.6, 1.12, 0.5)
    sign('Baskets', x, 0.1, z + 0.19, 0.3, 0.075, '#30383a')
    contact(x, 0.006, z, 0.99, 0.78)
  }
  return {
    pick(ray, p) {
      const pt = V()
      for (const { kind, bounds } of hits)
        if (ray.intersectBox(bounds, pt) && pt.distanceTo(p) < 3.4) return { kind, point: pt }
    },
    set(kind, p) {
      for (const s of stock) s.obj.visible = true
      const closest = stock
        .filter((s) => s.kind === kind)
        .sort((a, b) => a.obj.position.distanceToSquared(p) - b.obj.position.distanceToSquared(p))[0]
      if (closest) closest.obj.visible = false
    },
  }
}

// Resolve the heading separately from camera pitch. Test the body along its
// length, allowing a shorter reach or a turn alongside an obstacle.
export function pushCart(world, bin, clear) {
  let heading,
    reach = 1.13,
    spin = 0
  const wheels = []
  const { orange } = finishes()
  const stripe = new T.BoxGeometry(0.003, 0.009, 0.075)
  for (let s of [-1, 1])
    for (let z of [-0.32, 0.33]) {
      const spoke = new T.Mesh(stripe, orange)
      spoke.position.set(s * 0.2495, -0.902, z + 0.029)
      spoke.visible = false
      wheels.push(spoke)
      bin.add(spoke)
    }
  const mark = new T.Mesh(
    new T.PlaneGeometry(0.67, 0.96),
    new T.MeshBasicMaterial({ color: 0x241d16, transparent: true, opacity: 0.14, depthWrite: false }),
  )
  mark.rotation.x = -Math.PI / 2
  world.add(mark)
  mark.visible = false
  const delta = (a) => Math.atan2(Math.sin(a), Math.cos(a))
  function valid(p, a, d) {
    const x = Math.sin(a),
      z = Math.cos(a)
    for (let t = 0.4; t <= d + 0.401; t += 0.135) if (!clear(p.x - x * t, p.z - z * t)) return false
    return clear(p.x - x * (d + 0.4), p.z - z * (d + 0.4))
  }
  function move(p, yaw, dt, travel) {
    const start = heading === undefined || bin.parent !== world
    if (start) {
      world.add(bin)
      heading = yaw
      // A moving trolley uses the ground shadow below. Static shadows are baked.
      bin.traverse((o) => {
        if (o.isMesh) o.castShadow = false
      })
    }
    const steer = travel > 0.0001 || start
    const turn = steer ? T.MathUtils.clamp(delta(yaw - heading), -dt * 5, dt * 5) : 0
    const want = heading + turn
    let chosen = false
    for (let i = 0; i <= 32 && !chosen; i++) {
      for (let k of i ? [1, -1] : [1]) {
        const angle = want + (i * k * Math.PI) / 32
        for (let d of [1.13, 0.99, 0.86]) {
          if (!valid(p, angle, d)) continue
          heading = angle
          reach = d < reach ? d : Math.min(d, reach + dt * 0.9)
          chosen = true
          break
        }
        if (chosen) break
      }
    }
    const x = p.x - Math.sin(heading) * reach,
      z = p.z - Math.cos(heading) * reach
    if (!start)
      spin -=
        ((x - bin.position.x) * Math.sin(heading) + (z - bin.position.z) * Math.cos(heading)) / 0.06
    for (const wheel of wheels) {
      wheel.visible = true
      wheel.rotation.x = spin
    }
    const raised = (z >= 28.6 && z < 42 && x > -30 && x < 15) || z > 52
    bin.position.set(x, 0.966 + (raised ? 0.104 : 0), z)
    bin.rotation.set(0, heading, 0)
    bin.scale.setScalar(1)
    bin.updateMatrixWorld(true)
    mark.position.set(x, bin.position.y - 0.958, z)
    mark.rotation.z = heading
    mark.visible = true
  }
  return {
    move,
    get heading() {
      return heading
    },
    clear() {
      heading = undefined
      mark.visible = false
      for (const wheel of wheels) wheel.visible = false
    },
  }
}
