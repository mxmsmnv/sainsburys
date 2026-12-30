import { badge } from './branding.js'
import { trolley } from './equipment.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { carryPose } from './carriers.js'
import * as T from 'three'
import raw from '../assets/right.glb'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const V = (...a) => new T.Vector3(...a),
  Q = () => new T.Quaternion(),
  X = V(1, 0, 0),
  Z = V(0, 0, 1)
const data = new DataView(raw.buffer, raw.byteOffset),
  end = 20 + data.getUint32(12, true),
  meta = JSON.parse(new TextDecoder().decode(raw.slice(20, end)))
function values(i, type = Float32Array) {
  const view = meta.bufferViews[meta.accessors[i].bufferView],
    a = end + 8 + (view.byteOffset || 0)
  return new type(raw.slice(a, a + view.byteLength).buffer)
}
const geo = new T.BufferGeometry()
for (let [i, key, size] of [
  [0, 'position', 3],
  [1, 'normal', 3],
  [3, 'skinIndex', 4],
  [4, 'skinWeight', 4],
])
  geo.setAttribute(key, new T.BufferAttribute(values(i, i === 3 ? Uint8Array : Float32Array), size))
geo.setIndex(new T.BufferAttribute(values(5, Uint16Array), 1))
const inv = values(6),
  bind = Array.from({ length: 25 }, (_, i) => new T.Matrix4().fromArray(inv, i * 16).invert())
const skin = new T.MeshStandardMaterial({ color: ERIC_PLAYER ? 0xb87a5c : 0xd69672, roughness: 0.68 }),
  cloth = new T.MeshStandardMaterial({ color: ERIC_PLAYER ? 0xe2dbdc : 0x213241, roughness: 0.92 }),
  knit = new T.MeshStandardMaterial({ color: ERIC_PLAYER ? 0xf6eeee : 0x36475b }),
  plastic = new T.MeshStandardMaterial({ color: 0xed5905, roughness: 0.42 }),
  rubber = new T.MeshStandardMaterial({ color: 0x252427 }),
  steel = new T.MeshStandardMaterial({ color: 0x99999b, metalness: 0.28 })
function add(parent, g, m, x = 0, y = 0, z = 0) {
  let o = new T.Mesh(g, m)
  o.position.set(x, y, z)
  parent.add(o)
  return o
}
export function rounded(parent, x, y, z, w, h, d, m, r = 0.004) {
  return add(parent, new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z)
}
function rod(parent, a, b, r, m, r2 = r) {
  let o = add(parent, new T.CylinderGeometry(r2, r, a.distanceTo(b), 24), m)
  o.position.lerpVectors(a, b, 0.5)
  o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())
  return o
}
let armsReach = false
function hand(parent, left) {
  let wrist = new T.Group(),
    model = new T.Group()
  parent.add(wrist)
  wrist.add(model)
  let mesh = new T.SkinnedMesh(geo, skin),
    bones = bind.map(() => new T.Bone())
  bones.forEach((b, i) => {
    let j = i === 0 ? -1 : [1, 5, 10, 15, 20].includes(i) ? 0 : i - 1
    ;(j < 0 ? mesh : bones[j]).add(b)
    let local = j < 0 ? bind[i].clone() : bind[j].clone().invert().multiply(bind[i])
    local.decompose(b.position, b.quaternion, b.scale)
    b.rest = b.quaternion.clone()
  })
  mesh.bind(
    new T.Skeleton(
      bones,
      bind.map((m) => m.clone().invert()),
    ),
    new T.Matrix4(),
  )
  mesh.frustumCulled = false
  mesh.position.setFromMatrixPosition(bind[0]).negate()
  model.add(mesh)
  if (left) {
    model.rotation.z = Math.PI / 2
    model.scale.z = -1
  } else model.rotation.x = Math.PI / 2
  let arm = new T.Group()
  parent.add(arm)
  rod(arm, V(), V(0, 0.1, 0), 0.031, skin, 0.038)
  rod(arm, V(0, 0.035, 0), V(0, 0.082, 0), 0.042, knit, 0.044)
  rod(arm, V(0, 0.079, 0), V(0, 0.81, 0), 0.055, cloth, 0.087)
  if (!ERIC_PLAYER)
    for (let j = 0; j < 4; j++)
      rod(arm, V(0, 0.041 + j * 0.009, 0), V(0, 0.044 + j * 0.009, 0), 0.0426 + 0.00045 * j, knit)
  for (let j = 0; j < 4; j++)
    rod(
      arm,
      V(0, 0.08 + j * 0.028, 0),
      V(0, 0.095 + j * 0.028, 0),
      0.059 + 0.002 * j,
      cloth,
      0.055 + 0.002 * j,
    )
  return (pos, elbow, grip, scale, roll = 0, turn = 0) => {
    wrist.position.copy(pos)
    wrist.scale.setScalar(scale)
    wrist.rotation.set(0, (left ? -0.15 : 0.2) + turn, roll, 'YXZ')
    arm.position.copy(pos)
    arm.quaternion.setFromUnitVectors(V(0, 1, 0), elbow.clone().sub(pos).normalize())
    arm.scale.setScalar(scale)
    if (armsReach || pos.z < -0.76) arm.scale.y = Math.max(scale, pos.distanceTo(elbow) * 1.29)
    for (let j of [6, 11, 16, 21])
      for (let n = 0; n < 3; n++) {
        let b = bones[j + n]
        b.quaternion.copy(b.rest)
        b.rotateX(-(0.08 + grip * (left ? [1.05, 1.28, 0.68] : [0.38, 0.81, 0.46])[n] + (j - 6) * 0.005))
      }
    for (let j = 1; j <= 3; j++) {
      let b = bones[j]
      b.quaternion.copy(b.rest)
      b.rotateX(-grip * (j === 1 ? 0.23 : 0.35))
      if (j === 1) b.rotateY(-0.34 + grip * 0.26)
    }
  }
}
let basketTemplate
export function basket() {
  if (basketTemplate) return basketTemplate.clone()
  let g = new T.Group()
  rounded(g, 0, -0.194, 0, 0.435, 0.016, 0.294, plastic)
  for (let s of [-1, 1]) {
    for (let y of [0, -0.034, -0.11, -0.18]) {
      let h = y === 0 ? 0.028 : 0.014
      rounded(g, 0, y, s * 0.148, 0.46, h, 0.016, plastic)
      rounded(g, s * 0.22, y, 0, 0.016, h, 0.297, plastic)
    }
    for (let i = -10; i <= 10; i++)
      rounded(g, 0.0216 * i, -0.099, s * 0.148, 0.009, 0.18, 0.009, plastic)
    for (let i = -6; i <= 6; i++) rounded(g, s * 0.22, -0.099, 0.022 * i, 0.009, 0.18, 0.009, plastic)
    rod(g, V(-0.029, 0, s * 0.148), V(-0.17, 0.119, s * 0.125), 0.009, rubber)
    rod(g, V(-0.17, 0.119, s * 0.125), V(-0.17, 0.119, 0), 0.01, rubber)
    rod(g, V(0.217, 0.002, s * 0.008), V(0.215, 0.009, s * 0.151), 0.009, rubber)
    rod(g, V(0.214, 0.01, s * 0.151), V(-0.214, 0.01, s * 0.151), 0.009, rubber)
    rod(g, V(-0.029, 0.003, s * 0.145), V(-0.029, 0.003, s * 0.16), 0.017, steel)
  }
  rod(g, V(-0.17, 0.119, -0.08), V(-0.17, 0.119, 0.08), 0.017, rubber)
  basketTemplate = new T.Group()
  for (const m of [plastic, rubber, steel]) {
    const parts = g.children
      .filter((o) => o.material === m)
      .map((o) => {
        o.updateMatrix()
        const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry
        return geo.applyMatrix4(o.matrix)
      })
    const mesh = add(basketTemplate, mergeGeometries(parts), m)
    mesh.castShadow = true
    parts.forEach((part) => part.dispose())
  }
  badge(basketTemplate, 0, -0.089, 0.157, 0.251)
  return basketTemplate.clone()
}
const ease = (t) => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t))
export function shopper(r, cam, show, complete) {
  const scene = new T.Scene(),
    view = new T.PerspectiveCamera(60, 1, 0.015, 12)
  scene.add(new T.HemisphereLight(0xfffafa, 0xe7caca, 1.49))
  let key = new T.DirectionalLight(0xfff1de, 2.0)
  key.position.set(-3, 5, 2)
  scene.add(key)
  let edge = new T.DirectionalLight(0xfff6f0, 1)
  edge.position.set(1, 3, -4)
  scene.add(edge)
  let arms = new T.Group()
  scene.add(arms)
  let regular = new T.Group(),
    mirror = new T.Group()
  arms.add(regular, mirror)
  mirror.scale.x = -1
  mirror.visible = false
  const normalHand = hand(regular, false),
    mirrorHand = hand(mirror, true)
  function right(...args) {
    regular.visible = true
    mirror.visible = false
    normalHand(...args)
  }
  function gripRight(pt, elbow) {
    regular.visible = false
    mirror.visible = true
    mirrorHand(V(-pt.x, pt.y, pt.z), V(-elbow.x, elbow.y, elbow.z), 1, 1, -0.045)
  }
  let left = hand(arms, true),
    bin = new T.Group(),
    active = null,
    stored = new Map()
  const small = basket(),
    cart = trolley()
  arms.add(bin)
  bin.add(small, cart)
  let kind = null,
    arrival = 0
  function equip(next, animate = true) {
    arms.add(bin)
    kind = next
    arrival = next && animate ? 0.62 : 0
    small.visible = kind === 'basket'
    cart.visible = kind === 'trolley'
    bin.visible = !!kind
    bin.scale.setScalar(1)
  }
  equip(null)
  function replica(o) {
    let g = new T.Group()
    for (let part of o.parts) {
      let m = part.mesh.material
      if (part.color) m = new T.MeshLambertMaterial({ color: part.color })
      let a = add(g, part.mesh.geometry, m)
      part.matrix.decompose(a.position, a.quaternion, a.scale)
      a.position.sub(o.pos)
    }
    return g
  }
  const slots = () => (kind === 'trolley' ? 12 : 6)
  function slot(i, o) {
    if (kind === 'trolley')
      return V(((i % 3) - 1) * 0.141, o.fruit ? -0.29 : -0.19, (Math.floor(i / 3) - 1.5) * 0.16)
    return V(((i % 3) - 1) * 0.129, o.fruit ? -0.136 : -0.106, i % 6 < 3 ? -0.069 : 0.068)
  }
  function sync(items) {
    for (let [o, g] of stored)
      if (!items.includes(o)) {
        g.removeFromParent()
        stored.delete(o)
        g.children.forEach((m) => {
          if (!m.material.map) m.material.dispose()
        })
      }
    items.forEach((o, i) => {
      let g = stored.get(o)
      if (!g) return
      if (g.parent !== bin) bin.add(g)
      g.visible = i >= items.length - slots()
      g.position.copy(slot(i % slots(), o))
      g.quaternion.setFromAxisAngle(V(0, 1, 0), -o.angle + 0.075 * Math.sin(i * 7))
      g.scale.setScalar(kind === 'trolley' ? 0.68 : 0.48)
    })
  }
  function start(o) {
    let local = cam.worldToLocal(o.pos.clone()),
      q = cam.quaternion.clone().invert()
    active = { o, t: 0, obj: replica(o), local, q, hidden: false }
    scene.add(active.obj)
    active.obj.visible = false
  }
  function draw(dt, items, inside, motion, inspect = false, phase = 0, run = 0) {
    const bob = motion * 0.009 * Math.sin(phase * 2 - 0.82)
    const sway = motion * Math.cos(phase + 0.36)
    view.aspect = cam.aspect
    view.fov = cam.fov
    view.updateProjectionMatrix()
    let slim = Math.min(1, cam.aspect * 0.88),
      span = Math.tan((view.fov * Math.PI) / 360) * view.aspect,
      base = Math.min(0.319, span * 0.39),
      state = active,
      t = state ? (state.t += dt) : 0
    let lift = inspect ? 1 : ease((t - 0.46) / 0.72) * (1 - ease((t - 1.88) / 0.58))
    const pushing = kind === 'trolley'
    if (kind && !pushing) {
      bin.visible = inspect || inside || !!state || items.length > 0
      bin.position.set(
        -base + (0.08 + base * 0.42) * lift,
        -0.414 + 0.208 * lift + bob,
        -0.734 - 0.027 * lift - 0.036 * sway,
      )
      bin.rotation.set(0.35 + 0.15 * lift, -0.22 + 0.16 * lift, 0.046 - 0.048 * lift)
      if (inspect) {
        bin.position.set(-0.145, -0.08, -0.75)
        bin.rotation.set(0.84, -0.04, 0)
      }
      if (slim < 1) {
        bin.position.x *= 0.73
        bin.position.y -= 0.13
        bin.position.z -= 0.14
      }
    }
    let approach = 0
    if (arrival > 0) {
      arrival = Math.max(0, arrival - dt)
      approach = ease(arrival / 0.62)
      if (!pushing) {
        bin.position.y -= approach * 0.49
        bin.position.z -= approach * 0.38
        bin.rotation.z += approach * 0.11
      }
    }
    bin.updateMatrixWorld()
    const localPoint = (v) => (pushing ? cam.worldToLocal(bin.localToWorld(v)) : bin.localToWorld(v))
    const handle = (s) =>
      localPoint(V(0.099 * s, 0.046, 0.495)).add(
        V(0.082 * s, 0.031 - 0.17 * approach, 0.022 + 0.11 * approach),
      )
    const grip = handle(1)
    const held = pushing ? handle(-1) : localPoint(V(-0.17, 0.119, 0)).add(V(-0.082, 0.031, 0.022))
    // Keep the forearm rooted below the camera when looking down or across the cart.
    const elbow = (s) => {
      if (!pushing) return V(0.67 * s, -0.63, 0.05)
      const shoulder = cam.worldToLocal(
        cam.position.clone().add(V(0.42 * s, -0.64, 0.01).applyQuaternion(bin.quaternion)),
      )
      shoulder.z = Math.max(0.08, shoulder.z)
      shoulder.y = Math.min(-0.54, shoulder.y)
      return shoulder
    }
    // Mirror the same relaxed hand across the body. Tuck the elbow back on recovery.
    function freeArm(side) {
      const forward = side * sway
      const reach = 0.445 + 0.105 * forward + 0.065 * run * motion
      const width = Math.min(0.345, span * reach * 0.78 + 0.065)
      const height = (-reach * span) / view.aspect
      const rise = motion * (0.007 + 0.06 * run) + forward * (0.058 + 0.045 * run)
      const wrist = V(-width + 0.053 * forward, height - 0.117 + 0.073 * motion + rise, -reach)
      const back = V(-width - 0.135, -0.58, 0.065 + 0.083 * forward)
      if (side === 1) {
        regular.visible = false
        mirror.visible = true
      }
      const pose = side === 1 ? mirrorHand : left
      pose(wrist, back, 0.25 + 0.37 * run * motion, 0.91, -0.15 + 0.32 * forward, 1.45)
    }
    if (kind) left(held, elbow(-1), 1, 1, -0.09)
    else freeArm(-1)

    if (state) {
      let { o, obj, local, q } = state
      let reach = ease(t / 0.56),
        grip = ease((t - 0.37) / 0.23) * (1 - ease((t - 1.67) / 0.22)),
        pull = ease((t - 0.55) / 0.59),
        transfer = ease((t - 1.05) / 0.51),
        lower = ease((t - 1.52) / 0.3),
        withdraw = ease((t - 1.76) / 0.61)
      let dest = slot(items.length % slots(), o),
        above = localPoint(dest.clone().setY(0.198)),
        end = localPoint(dest.clone())
      if (t > 1.6 && items.length >= slots()) stored.get(items[items.length - slots()]).visible = false
      let size = T.MathUtils.lerp(1, pushing ? 0.73 : 0.53, pull) - 0.05 * lower
      let pt = local
        .clone()
        .lerp(V(0.081, 0.018, -0.57), pull)
        .lerp(above, transfer)
        .lerp(end, lower)
      let binRotation = pushing
        ? cam.quaternion.clone().invert().multiply(bin.quaternion)
        : bin.quaternion.clone()
      let rot = q
        .clone()
        .slerp(Q().setFromAxisAngle(V(0, 1, 0), -o.angle - (o.packWidth ? 0.32 : 0.16)), pull)
        .slerp(binRotation.multiply(Q().setFromAxisAngle(V(0, 1, 0), -o.angle)), transfer)
      if (t >= 0.55 && !state.hidden) {
        show(o, false)
        state.hidden = true
        obj.visible = true
      }
      pt.y += 0.035 * Math.sin(Math.PI * pull) + 0.028 * Math.sin(Math.PI * transfer)
      obj.position.copy(pt)
      obj.scale.setScalar(size)
      obj.quaternion.copy(rot)
      let offset = V(
        (o.packWidth ? 0.111 + o.packWidth * 0.5 : o.fruit ? 0.112 : 0.146) + 0.055 * (1 - grip),
        -0.024,
        0.161,
      ).multiplyScalar(size)
      let wrist = offset
        .applyQuaternion(rot.clone().multiply(Q().setFromAxisAngle(V(0, 1, 0), o.angle)))
        .add(pt)
      let home = pushing ? handle(1) : V(0.29 * slim, -0.44, -0.34)
      wrist.lerp(home, 1 - reach)
      wrist.lerp(home, withdraw)
      wrist.y += 0.145 * Math.sin(Math.PI * withdraw)
      right(wrist, V(0.48, -0.56, 0.04), grip, 1.04 + 0.29 * (1 - pull) * reach, -0.13 * grip)
      if (t >= 2.46) {
        bin.add(obj)
        stored.set(o, obj)
        active = null
        complete(o)
        sync(items)
      }
    } else if (pushing) gripRight(grip, elbow(1))
    else freeArm(1)
    r.autoClear = false
    r.clearDepth()
    r.render(scene, view)
    r.autoClear = true
  }
  return {
    draw,
    start,
    sync,
    equip,
    get kind() {
      return kind
    },
    get glance() {
      return active ? ease((active.t - 0.72) / 0.55) * (1 - ease((active.t - 1.83) / 0.61)) : 0
    },
    get arriving() {
      return arrival > 0
    },
    stretch(v) {
      armsReach = v
    },
    gripRight,
    carry(bags, phase, lift) {
      view.aspect = cam.aspect
      view.fov = cam.fov
      view.updateProjectionMatrix()
      carryPose({ bin, right, left, gripRight }, bags, cam, phase, lift)
      r.autoClear = false
      r.clearDepth()
      r.render(scene, view)
      r.autoClear = true
    },
    arms,
    bin,
    left,
    right,
    stored,
    detach() {
      scene.add(arms)
    },
    get busy() {
      return !!active
    },
  }
}
