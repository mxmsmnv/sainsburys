import { chaseFoliage } from './trees.js'
import { beams } from './seasons.js'
import { streetName } from './blocks.js'
import { neighbourhood } from './neighbourhood.js'
import { neighbours } from './motors.js'
import { drivable, home } from './district.js'
const clamp = T.MathUtils.clamp
import { car, V, pi } from './vehicle.js'
import { driver } from './driver.js'
import { driveControls } from './driveControls.js'
import { BAG, dropStraps } from './carriers.js'
import { foley, motor, rpm } from './sound.js'
import * as T from 'three'
const $ = (id) => document.getElementById(id),
  ease = (t) => ((t = Math.min(1, Math.max(0, t))), t * t * (3 - 2 * t))
export function parking({ form, plane, windows, furniture, scene, plant, box, orb, cyl, solid, sign, contact, light }) {
  const chalk = 0xf9f2df,
    grey = 0x313639
  box(-7, -0.056, 23.6, 84, 0.101, 10.4, 0x55565a)
  for (let j = 0; j < 17; j++) {
    let x = 9 - j * 3.4
    box(x, 0.002, 24.25, 1.65, 0.01, 0.093, chalk)
    for (let z of [19.23, 28.22]) {
      if (Math.abs(x) < 2.3 || (z < 20 && x < -1 && x > -10) || (z > 20 && x > -42 && x < -28)) continue
      box(x, 0.041, z, 3.39, 0.115, 0.26, 0xb3ad9f)
      furniture.hedge(x, z + (z > 20 ? 0.56 : -0.56))
      solid(x, z + (z > 20 ? 0.56 : -0.56), 3.39, 0.83, 0.36)
    }
  }
  for (let i of [-4, -3, -2]) box(i * 3.4, 0.007, 19.23, 3.45, 0.04, 0.33, 0x55565a)
  for (let x of [-12, -28, -39]) {
    box(x, 0.007, 22.23, 2, 0.009, 0.13, chalk)
    for (let s of [-1, 1]) box(x - 0.644, 0.008, 22.23 + s * 0.26, 0.877, 0.009, 0.133, chalk, -s * 0.68)
  }
  for (let i = 0; i < 8; i++) {
    let x = -10 - i * 5
    if (x === -35) continue
    for (let z of [18.99, 28.39]) {
      if (x !== -15 || z > 22) furniture.lamp(x, z, z < 22 ? 1 : -1, true)
      if (i % 2 === 0 && z > 22) plant(scene, x, 29.73, i % 3, 0.87)
    }
  }
  for (let x of [-15]) {
    solid(x, 19.66, 0.116, 0.116, 5.93)
    box(x, 5.31, 22, 0.16, 1.23, 4.8, grey)
    box(x, 2.96, 19.66, 0.116, 5.93, 0.116, grey)
    sign('Way out|up', x + 0.089, 5.31, 22, 4.68, 1.1, '#19624c', 'white', pi / 2, 'bold', 0.64)
  }
  for (const u of [-19, -11.5, 6, 13]) plant(scene, u, 29.85, u === 6 ? 1 : 2, 0.822)
  // Approach to the street beyond the exit
  box(-62, -0.054, 23.6, 27, 0.1, 10.4, 0x55565a)
  for (let i = 0; i < 9; i++) {
    let u = -48 - i * 3
    box(u, 0.003, 24.25, 1.69, 0.009, 0.091, chalk)
    for (let side of [-1, 1]) {
      let z = 23.6 + side * 6.2
      box(u, 0.037, z, 3, 0.13, 2, 0xc5c2b0)
      if (i % 2 === 0) plant(scene, u, z, i % 3, 0.805)
      box(u, 2.33, z + side * 4.1, 3.03, 4.74, 6.02, i % 2 ? 0xc39476 : 0x9f6752)
    }
  }
  for (let i = 0; i < 7; i++) {
    let z = 8 + i * 5.2
    box(-76, 3.04, z, 5, 6.12, 5.17, 0xbb9375)
    box(-76, 6.28, z, 5.16, 0.31, 5.2, grey)
    for (let a of [-1, 1]) for (let y of [1.55, 4.55]) box(-73.46, y, z + a * 1.13, 0.1, 1.52, 1.15, 0x44566a)
  }
  for (let x of [-31, -38, -45]) {
    box(x, 2.4, 9, 6.92, 4.86, 8.7, 0xb7977a)
    solid(x, 9, 6.92, 8.88)
    for (let i = -2; i < 3; i++) box(x + 1.2 * i, 2.54, 13.37, 0.836, 2.56, 0.09, 0x566777)
  }
  neighbourhood({ box, sign, cyl, solid, orb, plant, scene, light, form, plane, windows })
  neighbours(scene, solid, contact, sign)
  for (let s of [-1, 1]) {
    const pole = s < 0 ? -9.84 : 4.02
    cyl(pole, 1.23, 13.52, 0.066, 2.46, grey)
    cyl(pole, 0.12, 13.52, 0.125, 0.24, grey)
    cyl(pole, 0.025, 13.52, 0.24, 0.05, grey)
    box(pole, 2.04, 13.52, 0.55, 0.24, 0.084, grey)
    for (const face of [-1, 1])
      sign(
        'Customers only',
        pole,
        2.04,
        13.52 + face * 0.047,
        0.53,
        0.21,
        '#fff',
        '#14344a',
        face < 0 ? pi : 0,
      )
    box(s < 0 ? -9.84 : 4.02, 2.47, 13.52, 0.55, 0.55, 0.084, grey)
    sign('P', s < 0 ? -9.84 : 4.02, 2.47, 13.567, 0.53, 0.53, '#206498', 'white', 0, 'bold', 0.79)
    sign('P', s < 0 ? -9.84 : 4.02, 2.47, 13.473, 0.53, 0.53, '#206498', 'white', pi, 'bold', 0.79)
    solid(s < 0 ? -9.84 : 4.02, 13.52, 0.086, 0.086)
  }
  solid(-5.4, 16, 2.22, 5.06)
  cyl(-4.03, 1.26, 17.31, 0.062, 2.52, grey)
  box(-4.03, 2.43, 17.31, 0.722, 0.561, 0.084, grey)
  sign('04', -4.03, 2.43, 17.263, 0.683, 0.528, '#ec6500', 'white', pi, 'bold', 0.73)
  sign('04', -4.03, 2.43, 17.357, 0.683, 0.528, '#ec6500', 'white', 0, 'bold', 0.73)
  solid(-4.03, 17.31, 0.123, 0.123)
}
export function trip(scene, cam, rig, getBags, ok, nav, goal, reset, transit) {
  const model = car(scene),
    { root, hatch, door, wheel, wheels, starter } = model
  const sitter = driver(root)
  let delayed = 0,
    backView = 0,
    pullback = 0
  let pointer = null,
    stickX = 0,
    stickY = 0
  const controls = driveControls()
  const pad = document.createElement('div')
  pad.id = 'drivePad'
  pad.hidden = true
  pad.setAttribute('aria-hidden', 'true')
  pad.append(document.createElement('span'))
  document.body.append(pad)
  function release(e) {
    if (e && e.pointerId !== pointer?.id) return
    pad.hidden = true
    pointer = null
    stickX = stickY = 0
  }
  function press(e) {
    if (pointer || phase !== 'drive' || (!inside && !throttle)) return
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY }
  }
  function drag(e) {
    if (pointer?.id !== e.pointerId) return
    if (inside) {
      lookX = clamp(lookX - (e.clientX - pointer.x) * 0.006, -1.53, 1.53)
      lookY = clamp(lookY - (e.clientY - pointer.y) * 0.005, -0.77, 0.54)
      pointer.x = e.clientX
      pointer.y = e.clientY
      stale = true
      return
    }
    const x = e.clientX - pointer.x,
      y = pointer.y - e.clientY
    const length = Math.hypot(x, y)
    if (length < 8 && pad.hidden) return
    const axis = (v) => Math.sign(v) * clamp((Math.abs(v) - 8) / 62, 0, 1)
    stickX = axis(x)
    stickY = axis(y)
    pad.hidden = false
    pad.style.left = pointer.x + 'px'
    pad.style.top = pointer.y + 'px'
    const k = 33 / Math.max(70, length)
    pad.firstChild.style.transform = 'translate(' + x * k + 'px,' + -y * k + 'px)'
  }
  function resetWheels() {
    sitter.visible = false
    beams.value.set(0, 0, 0, 0)
    release()
    backView = pullback = 0
    wheel.rotation.z = 0
    for (const hub of wheels) hub.rotation.set(0, 0, 0, 'YXZ')
  }
  let inside = false,
    lookX = 0,
    lookY = 0
  const view = $('carView')
  function flipView() {
    if (phase !== 'drive') return
    release()
    inside = !inside
    lookX = lookY = 0
    stale = true
    view.textContent = inside ? 'Chase · V' : 'Cockpit · V'
  }
  function wheelView(external) {
    if (phase !== 'drive' || external !== inside) return
    flipView()
    pullback = external ? 1 : 0
  }
  view.onclick = flipView
  function hideView() {
    chaseFoliage.value = false
    inside = false
    view.hidden = true
    view.textContent = 'Cockpit · V'
    lookX = lookY = 0
  }
  let phase = 'walk',
    clock = 0,
    once = false,
    twice = false,
    loaded = 0,
    from,
    look,
    path = [],
    guide = false,
    stale = true,
    size = '',
    speed = 0,
    free = false,
    steer = 0,
    throttle = false,
    held = {}
  const button = $('route'),
    label = $('place'),
    { hands } = rig
  function near() {
    return cam.position.distanceTo(V(-5.4, 1.61, 12.74)) < 1.58 && cam.position.z < 13.54
  }
  function set(s, title, lock = false) {
    phase = s
    clock = 0
    once = twice = false
    stale = true
    button.disabled = lock
    button.textContent = title
  }
  function face(pos, target) {
    cam.position.copy(root.localToWorld(pos))
    cam.lookAt(root.localToWorld(target))
    cam.updateMatrixWorld()
  }
  function hud() {
    if (phase !== 'walk') return
    let d = Math.hypot(cam.position.x + 5.4, cam.position.z - 12.65)
    label.textContent = near() ? 'Bay 04 · Your car' : 'Bay 04 · ' + Math.ceil(d) + ' m'
    button.textContent = guide ? 'Stop walking' : near() ? 'Open boot · E' : 'Walk to car'
  }
  function cancel() {
    guide = false
    path = []
    delayed = 0
  }
  function route(clear = ok) {
    // A short collision-aware walk to the back of bay 04.
    const unit = 0.25,
      start = [Math.round(cam.position.x / unit), Math.round(cam.position.z / unit)],
      queue = [start],
      visited = new Map([[start.join(), null]])
    for (let i = 0; i < queue.length && i < 19000; i++) {
      let cur = queue[i],
        [x, z] = cur
      if (x === -22 && z === 51) {
        path = []
        for (let q = cur; q; q = visited.get(q.join())) path.unshift({ x: q[0] * unit, z: q[1] * unit })
        path.shift()
        guide = true
        return
      }
      for (let [u, v] of [
        [0, 1],
        [-1, 1],
        [-1, 0],
        [1, 1],
        [1, 0],
        [0, -1],
        [-1, -1],
        [1, -1],
      ]) {
        let p = [x + u, z + v],
          id = p.join()
        if (
          visited.has(id) ||
          !clear(p[0] * unit, p[1] * unit) ||
          !clear((x + u * 0.5) * unit, (z + v * 0.5) * unit)
        )
          continue
        visited.set(id, cur)
        queue.push(p)
      }
    }
  }
  function checkProgress(travel, dt, clear) {
    if (!guide) return
    delayed = travel < dt * 0.12 ? delayed + dt : 0
    if (delayed > 0.55) {
      delayed = 0
      route(clear)
    }
  }
  function walk(p) {
    while (path.length && Math.hypot(path[0].x - p.x, path[0].z - p.z) < 0.155) path.shift()
    if (!path.length) {
      cancel()
      return [0, 0]
    }
    let a = path[0],
      dx = a.x - p.x,
      dz = a.z - p.z,
      n = Math.hypot(dx, dz)
    return [dx / n, dz / n]
  }
  function roam() {
    if (phase !== 'walk') return
    free = true
    cam.updateMatrixWorld()
    root.add(rig.arms)
    rig.bin.visible = false
    view.hidden = false
    document.body.classList.add('atcar', 'paid')
    $('journey').hidden = false
    $('pedals').hidden = false
    throttle = true
    motor('start')
    held = {}
    prev = -1
    set('drive', 'End drive · F')
  }
  function leaveFree() {
    hideView()
    rig.detach()
    rpm(-1)
    free = false
    speed = steer = 0
    held = {}
    throttle = false
    root.position.set(-5.4, 0, 16)
    root.rotation.y = pi
    resetWheels()
    rig.arms.visible = true
    model.speed('P    0 mph')
    $('pedals').hidden = true
    document.body.classList.remove('atcar')
    cam.position.set(2.2, 1.61, 15)
    cam.fov = cam.aspect < 1 ? 81 : 60
    cam.updateProjectionMatrix()
    set('walk', 'Walk to exit')
    reset()
  }
  function action() {
    if (button.disabled) return
    if (free) {
      clearInput()
      leaveFree()
      return
    }
    $('receipt').hidden = true
    $('toast').hidden = true
    if (phase === 'walk') {
      if (guide) {
        cancel()
        hud()
        if (!near()) return
      }
      if (!near()) {
        route()
        hud()
        return
      }
      cancel()
      from = cam.position.clone()
      look = cam.quaternion.clone()
      document.body.classList.add('atcar')
      root.add(rig.arms)
      rig.bin.visible = false
      set('open', 'Opening boot…', true)
      motor('unlock')
      label.textContent = 'Bay 04 · Your car'
    } else if (phase === 'load') {
      set('loading', 'Loading bag ' + (loaded + 1) + '…', true)
      foley('liftBag')
    } else if (phase === 'close') set('closing', 'Closing boot…', true)
    else if (phase === 'enter') {
      set('boarding', 'Getting in…', true)
      label.textContent = 'Driver’s door'
    } else if (phase === 'start') {
      set('starting', 'Starting engine…', true)
      motor('start')
    } else if (phase === 'ready') {
      set('drive', 'Pause · E')
      view.hidden = false
      goal.visible = true
      throttle = true
      motor('road')
      $('pedals').hidden = false
    } else if (phase === 'drive') {
      release()
      throttle = !throttle
      if (!throttle) {
        speed = 0
        rpm(-1)
      }
      stale = true
      button.textContent = throttle ? 'Pause · E' : 'Resume · E'
    } else if (phase === 'finish') {
      goal.visible = false
      rpm(-1)
      rig.detach()
      root.position.set(-5.4, 0, 16)
      rig.arms.visible = true
      root.rotation.y = pi
      resetWheels()
      model.speed('P    0 mph')
      document.body.classList.remove('atcar')
      cam.position.set(2.2, 1.61, 15)
      cam.fov = cam.aspect < 1 ? 81 : 60
      cam.updateProjectionMatrix()
      reset()
      loaded = 0
      speed = steer = 0
      held = {}
      throttle = false
      set('walk', 'Walk to exit')
    }
  }
  // Fist around both straps, knuckles up.
  function strap(b) {
    return {
      at: V(...BAG.grip)
        .multiplyScalar(b.scale.x)
        .applyQuaternion(b.quaternion)
        .add(b.position),
      axis: V(1, 0, 0).applyQuaternion(b.quaternion),
      palm: V(0.1, -0.97, -0.12),
      radius: 0.011,
      tilt: 0.1,
    }
  }
  function waiting() {
    let b = getBags()[loaded]
    for (let i = loaded; i < getBags().length; i++) {
      let a = getBags()[i]
      a.visible = i < loaded + 2
      a.position.set(...(i === loaded ? [-0.35, 0.55, 2.72] : [-0.68, 0, 2.86]))
      a.rotation.set(0.04, 0.14, 0.06)
      a.scale.setScalar(0.94)
    }
    return b && strap(b)
  }
  function bagAction() {
    const bags = getBags(),
      t = clock
    let lean = phase === 'loading' ? ease(clock / 0.88) * (1 - ease((clock - 1.58) / 0.57)) : 0
    let high = phase === 'closing' || phase === 'open' ? Math.sin(Math.min(1, clock / 2.25) * pi) : 0
    // Stand at the bumper and bend from the waist to reach into the boot.
    face(
      V(0, 1.55 - 0.08 * lean, 3.2 - 0.74 * lean),
      V(0, 1.02 + 0.36 * high - 0.18 * lean, 1.94 - 0.2 * lean),
    )
    hands.set('right')
    const held = waiting()
    hands.set('left', held)
    if (phase === 'open' || phase === 'closing') {
      const up = phase === 'open'
      if (up) {
        let u = ease(t / 0.54)
        cam.position.lerp(from, 1 - u)
        cam.quaternion.slerp(look, 1 - u)
      }
      let grab = ease((t - (up ? 0.34 : 0)) / 0.48),
        move = ease((t - (up ? 0.81 : 0.5)) / 1.05),
        away = ease((t - (up ? 1.73 : 1.52)) / 0.48)
      hatch.rotation.x = -1.875 * (up ? move : 1 - move)
      // Fingers under the tailgate lip. The struts finish the lift once it leaves reach.
      const lip = V(0.13, -0.792, up ? 0.43 : 0.3)
        .applyQuaternion(hatch.quaternion)
        .add(hatch.position)
      const fold = hatch.rotation.x
      const tilted = (x, y, z) => V(x, y, z).applyAxisAngle(V(1, 0, 0), fold * 0.5)
      const edge = {
        at: lip.add(V(0, -0.045, 0.075)),
        point: up ? tilted(-0.1, 0.35, -0.93) : V(-0.08, 0.62 - 0.5 * move, -0.78),
        palm: up ? tilted(0, 0.94, 0.34) : V(-0.1, -0.5, -0.85),
        curl: up ? [0.34, 0.36, 0.38, 0.42] : 0.3,
      }
      // Never stretch. Touch the tailgate only while it passes within an arm's length.
      const shoulder = V(0.185, 1.29, 3.23),
        gap = edge.at.distanceTo(shoulder),
        near = 1 - ease((gap - 0.6) / 0.2)
      if (gap > 0.57) edge.at.sub(shoulder).setLength(0.57).add(shoulder)
      const free = near * (up ? 1 - ease((move - 0.34) / 0.34) : 1 - away)
      hands.set('right', null, edge, grab * free)
      if (!once && t > (up ? 0.75 : 1.47)) {
        motor(up ? 'open' : 'close')
        once = true
      }
      if (t > (up ? 2.26 : 2.06)) {
        if (up) {
          set('load', 'Load bag 1 of ' + bags.length + ' · E')
          label.textContent = '0 / ' + bags.length + ' loaded'
        } else set('enter', 'Get in · E')
      }
    } else if (phase === 'loading') {
      let b = bags[loaded],
        lift = ease(t / 0.54),
        push = ease((t - 0.49) / 0.82),
        drop = ease((t - 1.27) / 0.39),
        back = ease((t - 1.61) / 0.49)
      let x = [0, -0.465, 0.465][loaded % 3],
        z = 1.34 + 0.31 * Math.floor((loaded % 9) / 3)
      if (bags.length === 2) x = loaded ? 0.245 : -0.245
      if (bags.length <= 3) z = 1.772
      const pos = V(-0.345, 0.54, 2.68)
        .lerp(V(-0.2, 0.8, 2.46), lift)
        .lerp(V(x, 0.8, z), push)
        .lerp(V(x, 0.705, z), drop)
      b.position.copy(pos)
      b.rotation.set(0, 0.14 * (1 - push), 0.043 * Math.sin(t * 5) * (1 - drop))
      hands.set('left', strap(b), hands.idle('left'), back)
      dropStraps(b, back)
      // The other hand steadies the side of the bag.
      const support = ease((t - 0.12) / 0.4) * (1 - back)
      const side = pos.clone().add(V(0.02, 0.17, 0.04))
      hands.set('right', null, hands.beside('right', side, 0.195, { down: 0.2 }), support)
      if (t > 1.59 && !once) {
        once = true
        foley('drop')
        foley('brush')
      }
      if (t > 2.14) {
        if (loaded >= 9) bags[loaded - 9].visible = false
        loaded++
        label.textContent = loaded + ' / ' + bags.length + ' loaded'
        if (loaded < bags.length) set('load', 'Load bag ' + (loaded + 1) + ' of ' + bags.length + ' · E')
        else set('close', 'Close boot · E')
      }
    }
  }
  function cabin() {
    let t = clock,
      car = phase === 'boarding'
    let eye = V(0.411, 1.326, 0.226),
      aim = V(
        0.411 + Math.sin(lookX) * 1.7,
        1.326 + 1.7 * Math.tan(lookY - 0.245),
        0.226 - 1.7 * Math.cos(lookX),
      )
    if (car) {
      let a = ease(t / 1.07),
        side = ease((t - 1.01) / 1.04),
        reach = ease((t - 2) / 0.51),
        open = ease((t - 2.46) / 0.7),
        enter = ease((t - 3.17) / 1.12),
        close = ease((t - 4.39) / 0.66)
      let pos = V(0, 1.55, 3.2)
        .lerp(V(1.501, 1.57, 2.71), a)
        .lerp(V(1.534, 1.45, 0.714), side)
        .lerp(eye, enter)
      let target = V(0, 1.08, 1.94)
        .lerp(V(0.922, 0.958, 0.232), a)
        .lerp(aim, enter)
      face(pos, target)
      door.rotation.y = 1.008 * (open - close)
      hands.hide()
      if (t > 1.7 && t < 3.3) {
        // Hook the fingers behind the exterior handle, pull, then let the door swing.
        const handle = V(0.048, 0.034, 1.195).applyQuaternion(door.quaternion).add(door.position)
        const pull = {
          at: handle,
          axis: V(0, 0, 1).applyQuaternion(door.quaternion),
          palm: V(-0.8, -0.6, 0).applyQuaternion(door.quaternion),
          radius: 0.012,
          tilt: 0.1,
          loose: 0.55 * (1 - ease((t - 2.3) / 0.16)),
        }
        hands.set('right', null, pull, reach * (1 - ease((t - 2.8) / 0.4)))
      } else if (t > 3.95) {
        seat()
        hands.set('right', null, doorPull(), ease((t - 3.95) / 0.45))
        hands.set('left', null, wheelGrip(-1), ease((t - 4.4) / 0.6))
      }
      if (!once && t > 2.39) {
        motor('handle')
        once = true
      }
      if (!twice && t > 4.94) {
        motor('shut')
        twice = true
      }
      if (t > 5.14) {
        label.textContent = 'Driver’s seat'
        set('start', 'Start engine · E')
      }
      return
    }
    face(eye, aim)
    seat()
    let left = wheelGrip(-1)
    let target = null,
      press = 0
    if (phase === 'starting') {
      press = ease(t / 0.42) * (1 - ease((t - 0.68) / 0.52))
      const point = V(-0.1, 0.06, -1).normalize()
      target = {
        at: starter.position
          .clone()
          .addScaledVector(point, -0.172)
          .add(V(0.004, 0.014, 0)),
        point,
        palm: V(0.25, -0.95, 0),
        curl: [0.06, 0.62, 0.74, 0.8],
        thumb: [0.35, 0.55, 0.5, 0.9],
      }
      if (t > 1.08 && !once) {
        once = true
        model.speed('D    0 mph')
        rpm(0)
      }
      if (t > 2.11) {
        set('ready', 'Drive away · E')
        label.textContent = 'Exit lane · Drive'
      }
    }
    hands.set('left', left, target, press)
    // Carry on from the door pull to the wheel after the door has shut.
    if (phase === 'start') hands.set('right', doorPull(), wheelGrip(1), ease(clock / 0.5))
    else hands.set('right', wheelGrip(1))
  }
  // The seat fixes the shoulders. Looking around the cabin leaves the hands on the wheel.
  function seat() {
    hands.brace(V(0.418, 1.235, 0.205))
    sitter.visible = true
  }
  function doorPull() {
    const turn = (x, y, z) => V(x, y, z).applyQuaternion(door.quaternion)
    return {
      at: turn(-0.15, -0.125, 0.79).add(door.position),
      point: V(0.32, 0.02, -0.95),
      palm: turn(0.55, -0.83, 0.1),
      curl: 0.38,
    }
  }
  // Quarter to three with the thumbs along the rim. The grip follows the wheel.
  function wheelGrip(s) {
    const a = 0.25,
      out = V(s * Math.cos(a), Math.sin(a), 0)
    const turn = (v) => v.applyQuaternion(wheel.quaternion)
    return {
      at: turn(out.clone().multiplyScalar(0.181)).add(wheel.position),
      axis: turn(V(-s * Math.sin(a), Math.cos(a), 0)),
      palm: turn(
        out
          .clone()
          .multiplyScalar(-0.86)
          .add(V(0, 0, -0.5)),
      ),
      radius: 0.0185,
      tilt: 0.3,
      thumb: [0.16, 0.24, 0.2, 0.5],
    }
  }
  function drive(dt, tilt) {
    const gas = held.KeyW || held.ArrowUp,
      reverse = held.KeyS || held.ArrowDown
    const brake = held.Space
    if (throttle) {
      const torque = gas ? 1 : reverse ? -1 : stickY
      if (brake || !torque || torque * speed < 0) {
        const loss = (brake ? 14 : torque ? 9 : 3.2) * dt
        speed = Math.sign(speed) * Math.max(0, Math.abs(speed) - loss)
      } else speed = clamp(speed + torque * dt * 5, -4, 10)
      const axis =
        Number(!!(held.KeyD || held.ArrowRight)) - Number(!!(held.KeyA || held.ArrowLeft)) || controls.axis || stickX || tilt
      // Let a held turn take effect as the front of the X5 clears bay 04.
      const pos = root.position
      const limit = transit.speedLimit(pos.x, pos.z, root.rotation.y, speed < 0, Math.abs(axis) > 0.15)
      speed = Math.sign(speed) * Math.min(Math.abs(speed), limit)
      const inBay =
        Math.abs(pos.x + 5.4) < 0.17 && pos.z > 13.7 && pos.z < 18.31 && Math.cos(root.rotation.y) < -0.995
      steer = T.MathUtils.damp(steer, inBay ? 0 : axis, 9, dt)
      const turn = (steer * speed * dt) / 4.2
      let moved = false
      for (const fraction of [1, 0.65, 0.3, 0]) {
        const angle = root.rotation.y - turn * fraction
        const x = pos.x - Math.sin(angle) * speed * dt,
          z = pos.z - Math.cos(angle) * speed * dt
        if (!drivable(x, z, angle) || transit.hitsCar(x, z, angle)) continue
        pos.set(x, 0, z)
        root.rotation.y = angle
        moved = true
        break
      }
      if (!moved) speed = 0
      wheel.rotation.z = -steer * 0.93
      for (const hub of wheels) {
        hub.rotation.order = 'YXZ'
        if (hub.position.z < 0) hub.rotation.y = -Math.atan2(steer * 2.99, 4.2 - steer * hub.position.x)
        hub.rotation.x -= (speed * dt) / 0.36
      }
    }
    beams.value.set(root.position.x, root.position.z, -Math.sin(root.rotation.y), -Math.cos(root.rotation.y))
    const mph = Math.round(Math.abs(speed) * 2.237)
    if (mph !== prev) {
      prev = mph
      model.speed((speed < 0 ? 'R' : 'D') + '    ' + mph + ' mph')
    }
    const distance = Math.hypot(root.position.x - home[0], root.position.z - home[1])
    label.textContent =
      (!free && distance < 3 ? 'Brake here' : speed < 0 ? 'Reverse' : streetName(root.position)) +
      (throttle ? '' : ' · Paused')
    controls.show(speed, steer, speed < 0 ? 'R' : throttle ? 'D' : 'P')
    if (throttle) rpm(Math.abs(speed))
    else rpm(-1)
    if (!free && distance < 3 && Math.abs(speed) < 0.35) {
      speed = 0
      model.speed('P    0 mph')
      rpm(-1)
      $('pedals').hidden = true
      release()
      hideView()
      set('finish', 'Shop again')
      label.textContent = 'Journey complete'
      $('toast').textContent = 'Grocery Run complete  ·  No. 18'
      $('toast').hidden = false
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearInput()
      if (free) {
        speed = 0
        rpm(-1)
      } else if (phase === 'drive' && throttle) action()
      if (phase === 'ready') rpm(-1)
    }
  })
  let prev = -1
  function frame(dt, tilt = 0) {
    let id = cam.aspect + '-' + innerWidth
    if (
      !stale &&
      id === size &&
      !button.disabled &&
      !(phase === 'start' && clock < 0.6) &&
      (phase !== 'drive' || (!throttle && speed === 0 && !held.KeyW && !held.ArrowUp))
    ) {
      if (phase === 'ready' && clock < 12) {
        clock += dt
        if (clock >= 12) rpm(-1)
      }
      return false
    }
    stale = false
    size = id
    clock += dt
    cam.fov =
      cam.aspect < 1
        ? 85
        : phase === 'open' ||
            phase === 'load' ||
            phase === 'loading' ||
            phase === 'close' ||
            phase === 'closing' ||
            phase === 'enter'
          ? 63
          : 78
    cam.updateProjectionMatrix()
    if (['open', 'load', 'loading', 'close', 'closing', 'enter'].includes(phase)) bagAction()
    else if (phase === 'drive' || phase === 'finish') {
      if (phase === 'drive') drive(dt, tilt)
      chaseFoliage.value = !inside && phase === 'drive'
      rig.arms.visible = sitter.visible = inside
      nav(root.position, root.rotation.y, free ? 'free' : phase)
      if (inside) {
        cabin()
        cam.fov = cam.aspect < 1 ? 91 : 75
        cam.updateProjectionMatrix()
        return true
      }
      backView = T.MathUtils.damp(backView, speed < -0.08 ? 1 : 0, 6, dt)
      pullback = T.MathUtils.damp(pullback, 0, 13, dt)
      face(
        V(0, 3.29 + 3.85 * backView - 0.72 * pullback, 6.85 + 1.5 * backView - 2.4 * pullback),
        V(0, 0.79, -2.15 + 3.45 * backView),
      )
      cam.fov = cam.aspect < 1 ? 79 : 58
      cam.updateProjectionMatrix()
    } else {
      cabin()
    }
    return true
  }
  const pedalResets = []
  for (let id of ['brake', 'gas', 'reverse']) {
    let b = $(id),
      key = { brake: 'Space', gas: 'KeyW', reverse: 'KeyS' }[id]
    let finger = null
    pedalResets.push(() => {
      finger = null
    })
    b.onpointerdown = (e) => {
      if (finger !== null) return
      finger = e.pointerId
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      held[key] = true
      b.classList.add('held')
      if (e.pointerType === 'touch') navigator.vibrate?.(8)
    }
    b.onpointerup =
      b.onpointercancel =
      b.onlostpointercapture =
        (e) => {
          if (finger !== e.pointerId) return
          finger = null
          held[key] = false
          b.classList.remove('held')
        }
  }
  function clearInput() {
    for (const reset of pedalResets) reset()
    controls.release()
    release()
    held = {}
    $('pedals')
      .querySelectorAll('.held')
      .forEach((b) => b.classList.remove('held'))
  }
  function pauseForReceipt() {
    clearInput()
    if (phase === 'drive' && throttle && !free) action()
  }
  return {
    pauseForReceipt,
    wheelView,
    press,
    drag,
    release,
    mirror(renderer) {
      if (inside || phase === 'start' || phase === 'starting' || phase === 'ready') model.reflect(renderer)
    },
    roam,
    action,
    cancel,
    frame,
    hud,
    walk,
    checkProgress,
    get vehicle() {
      return root
    },
    get atHome() {
      return phase === 'finish'
    },
    get inCabin() {
      return inside || ['start', 'starting', 'ready'].includes(phase)
    },
    get driving() {
      return phase === 'drive' || phase === 'finish'
    },
    get walking() {
      return guide
    },
    get active() {
      return phase !== 'walk'
    },
    key(k, down) {
      if (k === 'KeyV' && down) return flipView()
      if ((free ? k === 'KeyF' : k === 'KeyE') && down) action()
      else {
        held[k] = down
        const id = { KeyW: 'gas', KeyS: 'reverse', KeyA: 'left', KeyD: 'right', Space: 'brake' }[k]
        if (id) $(id).classList.toggle('held', down)
      }
    },
    blur: clearInput,
  }
}
