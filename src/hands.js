import { trolley } from './equipment.js'
import { basket, foldHandles, BASKET_GRIP } from './basket.js'
import { carryPose } from './carriers.js'
import { firstPersonArms, halfWidth } from './arms.js'
import * as T from 'three'
const V = (...a) => new T.Vector3(...a),
  Q = () => new T.Quaternion()
function add(parent, g, m, x = 0, y = 0, z = 0) {
  let o = new T.Mesh(g, m)
  o.position.set(x, y, z)
  parent.add(o)
  return o
}
const ease = (t) => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t))
export function shopper(r, cam, show, complete) {
  const hands = firstPersonArms(cam),
    { scene, arms, body, way } = hands
  const view = new T.PerspectiveCamera(60, 1, 0.015, 12)
  scene.add(new T.HemisphereLight(0xfffafa, 0xdcd0c4, 1.49))
  let key = new T.DirectionalLight(0xfff1de, 2.0)
  key.position.set(-3, 5, 2)
  scene.add(key)
  let edge = new T.DirectionalLight(0xfff6f0, 1)
  edge.position.set(1, 3, -4)
  scene.add(edge)
  let bin = new T.Group(),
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
    active = { o, t: 0, obj: replica(o), hidden: false }
    active.half = halfWidth(active.obj, o.angle)
    // Step in when the shelf is beyond a comfortable reach.
    const gap = o.pos.clone().sub(cam.position)
    const far = gap.length()
    active.step = gap.setY(gap.y * 0.35).setLength(T.MathUtils.clamp(far - 0.74, 0, 1.35))
    scene.add(active.obj)
    active.obj.visible = false
  }
  // Torso-space rotation for things that hang from the hands.
  const upright = (x, y, z) => hands.facing.multiply(Q().setFromEuler(new T.Euler(x, y, z, 'YXZ')))
  function draw(dt, items, inside, motion, inspect = false, phase = 0, run = 0) {
    const bob = motion * 0.008 * Math.sin(phase * 2 - 0.82)
    const sway = motion * Math.cos(phase + 0.36)
    view.aspect = cam.aspect
    view.fov = cam.fov
    view.updateProjectionMatrix()
    const state = active,
      t = state ? (state.t += dt) : 0
    const narrow = T.MathUtils.clamp(cam.aspect, 0.45, 1)
    let lift = inspect ? 1 : ease((t - 0.62) / 0.6) * (1 - ease((t - 1.88) / 0.58))
    const pushing = kind === 'trolley'
    let approach = 0
    if (arrival > 0) {
      arrival = Math.max(0, arrival - dt)
      approach = ease(arrival / 0.62)
    }
    if (kind && !pushing) {
      bin.visible = inspect || inside || !!state || items.length > 0
      // The handle runs across the body and the basket hangs in front of the hand.
      const grip = body(
        (-0.24 + 0.06 * lift) * narrow,
        -0.345 + 0.05 * lift + bob - approach * 0.4,
        -0.5 - 0.03 * lift - 0.03 * sway,
      )
      bin.quaternion.copy(upright(0.05 + 0.1 * lift - 0.05 * sway, 0.07, 0.02 * sway))
      if (inspect) {
        grip.set(-0.15 * narrow, -0.21, -0.55)
        bin.quaternion.setFromEuler(new T.Euler(0.8, 0, 0))
      }
      bin.position.copy(grip).sub(V(...BASKET_GRIP).applyQuaternion(bin.quaternion))
    }
    bin.updateMatrixWorld()
    const localPoint = (v) => (pushing ? cam.worldToLocal(bin.localToWorld(v)) : bin.localToWorld(v))
    // Palms rest on top of the handle and the fingers close around it.
    function hold(s) {
      const across = localPoint(V(1, 0, 0)).sub(localPoint(V()))
      if (!pushing)
        return { at: localPoint(V(...BASKET_GRIP)), axis: way(1, 0, 0.1), palm: way(0, -1, 0.05), radius: 0.0135, tilt: 0.1, carry: 1 }
      return {
        at: localPoint(V(0.165 * s, 0.046, 0.495)),
        axis: across.multiplyScalar(-s),
        palm: way(0, -0.97, 0.06),
        radius: 0.021,
        tilt: 0.14,
      }
    }
    // Arms hang by the hips while walking. A run lifts bent elbows into view.
    function swing(side) {
      const s = side === 'left' ? -1 : 1,
        forward = s * sway,
        pump = run * motion
      return {
        at: body(
          s * (0.27 - 0.075 * pump - 0.045 * pump * forward),
          -0.67 + 0.028 * forward + pump * (0.27 + 0.11 * forward),
          -0.17 - 0.13 * forward - pump * (0.19 + 0.05 * forward),
        ),
        point: way(-s * (0.08 + 0.2 * pump), -0.85 + pump * (1.02 + 0.3 * forward), -0.5 - 0.4 * pump),
        palm: way(-s, -0.12 * pump, 0.1),
        curl: 0.24 + 0.42 * pump,
      }
    }
    const away = (spec, side) => {
      const gap = spec.at.distanceTo(body(side === 'left' ? -0.185 : 0.185, -0.255, -0.035))
      return T.MathUtils.smoothstep(gap, 0.86, 1.12)
    }
    if (kind) {
      const grip = hold(-1)
      hands.set('left', grip, hands.idle('left'), Math.max(pushing ? approach : 0, away(grip, 'left')))
    } else hands.set('left', swing('left'))

    if (state) {
      const { o, obj, half } = state
      const local = cam.worldToLocal(o.pos.clone()),
        q = cam.quaternion.clone().invert()
      const pull = ease((t - 0.62) / 0.52),
        transfer = ease((t - 1.05) / 0.51),
        lower = ease((t - 1.52) / 0.3)
      const dest = slot(items.length % slots(), o),
        above = localPoint(dest.clone().setY(0.2)),
        end = localPoint(dest.clone())
      if (t > 1.6 && items.length >= slots()) stored.get(items[items.length - slots()]).visible = false
      const size = T.MathUtils.lerp(1, pushing ? 0.68 : 0.48, transfer)
      const pt = local
        .clone()
        .lerp(body(0.06, -0.24 - 0.1 * transfer, -0.46), pull)
        .lerp(above, transfer)
        .lerp(end, lower)
      const binRotation = pushing
        ? cam.quaternion.clone().invert().multiply(bin.quaternion)
        : bin.quaternion.clone()
      const rot = q
        .clone()
        .slerp(hands.facing.multiply(Q().setFromAxisAngle(V(0, 1, 0), -o.angle - 0.14)), pull)
        .slerp(binRotation.multiply(Q().setFromAxisAngle(V(0, 1, 0), -o.angle)), transfer)
      if (t >= 0.62 && !state.hidden) {
        show(o, false)
        state.hidden = true
        obj.visible = true
      }
      pt.addScaledVector(way(0, 1, 0), 0.03 * Math.sin(Math.PI * pull) + 0.05 * Math.sin(Math.PI * transfer))
      obj.position.copy(pt)
      obj.scale.setScalar(size)
      obj.quaternion.copy(rot)
      // Open the hand on the way in, close on the pack, then let go inside the basket.
      const reach = ease((t - 0.04) / 0.5),
        close = ease((t - 0.42) / 0.2),
        release = ease((t - 1.68) / 0.2),
        withdraw = ease((t - 1.8) / 0.56)
      const grasp = hands.beside('right', pt, half * size, {
        down: 0.75 * transfer,
        open: 1 - close * (1 - release),
      })
      grasp.at.addScaledVector(way(0, 0.12, 0.1), Math.sin(Math.PI * withdraw))
      const home = pushing ? hold(1) : hands.idle('right')
      hands.set('right', home, grasp, withdraw > 0 ? 1 - withdraw : reach)
      if (t >= 2.46) {
        bin.add(obj)
        stored.set(o, obj)
        active = null
        complete(o)
        sync(items)
      }
    } else if (pushing) hands.set('right', hold(1), hands.idle('right'), approach)
    else hands.set('right', swing('right'))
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
    carry(bags, phase, lift) {
      view.aspect = cam.aspect
      view.fov = cam.fov
      view.updateProjectionMatrix()
      carryPose({ bin, hands }, bags, cam, phase, lift)
      r.autoClear = false
      r.clearDepth()
      r.render(scene, view)
      r.autoClear = true
    },
    arms,
    hands,
    bin,
    stored,
    detach() {
      foldHandles(small, 0)
      hands.home()
    },
    // Lay the basket handles down on the counter.
    fold: (k) => foldHandles(small, k),
    // World offset of the camera during a pick from a distant shelf.
    get step() {
      if (!active) return V()
      const { t, step } = active
      const near = step.clone().multiplyScalar(ease(t / 0.5) * (1 - ease((t - 0.72) / 0.62)))
      if (kind !== 'trolley') return near
      // Bend over the handle to put the item down instead of dropping it.
      const over = ease((t - 1.05) / 0.5) * (1 - ease((t - 1.82) / 0.55))
      return near.add(V(0, -0.35, -1).applyQuaternion(bin.quaternion).multiplyScalar(0.36 * over))
    },
    get busy() {
      return !!active
    },
  }
}
