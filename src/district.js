import { lineup, lengths } from './motors.js'
import { blocks, roads, routeHome, streets, west, east } from './blocks.js'
import * as T from 'three'
import { adult } from './avatar.js'
const pi = Math.PI,
  clamp = T.MathUtils.clamp,
  V = (...p) => new T.Vector3(...p)
const $ = (id) => document.getElementById(id)
export const home = [-7, 48.5]
export function drivable(x, z, angle) {
  const sin = Math.sin(angle),
    cos = Math.cos(angle)
  if (z < 21) {
    // Separate an oriented X5 footprint from parked cars and bay signs.
    const intersects = (px, pz, w, d) => {
      const dx = px - x,
        dz = pz - z,
        a = Math.abs(sin),
        b = Math.abs(cos)
      return (
        Math.abs(dx) < w + 1.02 * b + 2.48 * a &&
        Math.abs(dz) < d + 1.02 * a + 2.48 * b &&
        Math.abs(dx * cos - dz * sin) < 1.02 + w * b + d * a &&
        Math.abs(dx * sin + dz * cos) < 2.48 + w * a + d * b
      )
    }
    if (
      lineup.some(([px, , model]) => intersects(px, 16, 1.02, lengths[model] / 2)) ||
      intersects(-4.03, 17.31, 0.07, 0.07) ||
      intersects(-9.84, 13.52, 0.07, 0.07) ||
      intersects(4.02, 13.52, 0.07, 0.07)
    )
      return false
  }
  for (const f of [-2.43, -1, 0, 1, 2.43])
    for (const s of [-1, 1]) {
      const u = x + f * sin + s * cos,
        v = z + f * cos - s * sin
      if (!roads.some(([l, r, t, b]) => u > l && u < r && v > t && v < b)) return false
    }
  return true
}
export function district({
  furniture,
  contact,
  windows,
  plane,
  form,
  plant,
  box,
  solid,
  sign,
  cyl,
  orb,
  light,
  scene,
}) {
  const white = 0xfff9e8,
    stone = 0xcac5bc,
    iron = 0x30343a,
    glass = 0x3f525d
  box(-6, -0.17, 45, 116, 0.18, 46, 0x777976)
  box(-7.5, -0.052, 47, 65, 0.1, 10, 0x55565a)
  for (const x of [-35, 20]) box(x, -0.06, 35, 10, 0.108, 24, 0x55565a)
  for (let x = -27; x < 14; x += 3.4) box(x, 0.009, 47, 1.65, 0.008, 0.1, white)
  for (let x = 11; x < 30; x += 3.4) box(x, 0.009, 24.25, 1.65, 0.008, 0.1, white)
  for (let x of [-35, 20]) for (let z = 30; z < 42; z += 3.4) box(x, 0.009, z, 0.1, 0.008, 1.64, white)
  for (let z of [29.63, 40.99]) box(-7.5, 0.045, z, 45, 0.11, 1.95, stone)
  for (let x of [-29, 14]) box(x, 0.046, 35.3, 1.95, 0.112, 10.9, stone)
  for (let x of [-41.1, 26.1]) box(x, 0.046, 37, 2.12, 0.112, 30, stone)

  for (let x of [-35, 20]) for (let i = -4; i <= 4; i++) box(x + i, 0.012, 39, 0.52, 0.01, 1.9, white)
  const shops = ['BLOOM', 'NORTH END', 'BAKERY', 'MORROW', 'RECORDS', 'POST', 'CAFÉ']
  for (let j = 0; j < 7; j++) {
    if (j === 4) continue
    const x = -25.5 + 6 * j,
      c = [0x25564c, 0x2d3540, 0xb36636, 0x40394e, 0x195367, 0xa6242f, 0x3e5946][j]
    box(x, 3.6, 35.34, 5.99, 7.2, 8.38, [0xb48063, 0xcab398, 0xa96b55][j % 3])
    solid(x, 35.34, 6, 8.38)
    box(x, 7.25, 35.34, 6.04, 0.23, 8.6, iron)
    for (let s of [-1, 1]) {
      const z = 35.34 + s * 4.21
      box(x, 1.59, z, 5.94, 3.18, 0.13, c)
      form(plane, x, 1.42, z + s * 0.108, 5.38, 2.42, 1, windows.windowFor(j), s > 0 ? 0 : pi)
      box(x, 0.223, z + s * 0.17, 5.6, 0.095, 0.24, 0xccc4b4)
      box(x, 2.36, z + s * 0.142, 5.43, 0.048, 0.068, c)
      box(x - 0.5, 0.26, z + s * 0.16, 0.96, 0.41, 0.08, c)
      box(x - 0.5, 2.28, z + s * 0.16, 0.96, 0.088, 0.08, c)
      box(x - 0.5, 1.86, z + s * 0.17, 0.52, 0.18, 0.025, iron)
      sign(
        'OPEN',
        x - 0.5,
        1.86,
        z + s * 0.188,
        0.47,
        0.15,
        '#233035',
        '#fff2d7',
        s > 0 ? 0 : pi,
        'bold',
        0.72,
      )
      box(x - 0.26, 1.17, z + s * 0.24, 0.04, 0.46, 0.085, 0xc4c6bf)
      for (let i = -2; i <= 2; i++) box(x + i, 1.44, z + s * 0.13, 0.075, 2.44, 0.105, c)
      box(x, 3.09, z + s * 0.18, 5.95, 0.87, 0.41, c)
      sign(shops[j], x, 3.08, z + s * 0.397, 5.25, 0.728, null, 'white', s > 0 ? 0 : pi, 'bold', 0.6)
      for (let i = -1; i <= 1; i++) {
        box(x + i * 1.77, 5.29, z, 1.27, 2, 0.126, white)
        box(x + i * 1.77, 5.29, z + s * 0.079, 1.13, 1.84, 0.049, glass)
        box(x + i * 1.77, 5.64, z + s * 0.12, 1.14, 0.059, 0.05, white)
      }
    }
  }
  // Continuous corner glazing along the pedestrian lane.
  for (const s of [-1, 1]) {
    const x = -1.5 + 2.92 * s
    form(
      plane,
      x - s * 0.106,
      1.54,
      35.34,
      7.6,
      2.76,
      1,
      windows.windowFor(s > 0 ? 5 : 3),
      (-s * pi) / 2,
    )
    for (const k of [-1.5, -0.5, 0.5, 1.5])
      box(x - s * 0.13, 1.54, 35.34 + 2.54 * k, 0.088, 2.8, 0.083, iron)
    for (const y of [0.18, 2.72, 2.94]) box(x - s * 0.13, y, 35.34, 0.094, 0.072, 7.68, iron)
  }
  blocks({ furniture, contact, box, orb, cyl, plant, scene, sign, light, form, plane, windows })
  for (let i = -5; i <= 5; i++) {
    const x = -7 + i * 6
    if (i >= -3 && i <= 3) {
      box(x, 3.12, 58, 5.96, 6.26, 6.64, [0x9e624b, 0xb37450, 0xbb8974, 0xbd9b78][(i + 5) % 4])
      box(x, 6.24, 58, 6.15, 0.25, 7.09, iron)
      box(x + 1.25, 1.17, 54.59, 1.24, 2.36, 0.23, i ? 0x26463e : 0xf48126)
      sign(String(18 + i * 2), x + 1.25, 1.77, 54.459, 0.49, 0.33, null, 'white', pi)
      for (let y of [1.66, 4.58])
        for (let a of [-1.16, 1.23]) {
          if (y < 2 && a > 0) continue
          box(x + a, y, 54.61, 1.84, 1.81, 0.21, white)
          box(x + a, y, 54.49, 1.69, 1.65, 0.087, glass)
          box(x + a, y, 54.43, 0.075, 1.65, 0.066, white)
          box(x + a, y + 0.33, 54.43, 1.7, 0.07, 0.078, white)
        }
    }
    for (let side of [-1, 1]) {
      if (x + 38 > 51 || (side > 0 && i < -3)) continue
      const u = side < 0 ? -45 : 30
      box(u, 4.14, x + 38, 6, 8.28, 5.98, i % 2 ? 0xbb8466 : 0xb7afa1)
      for (let y of [1.8, 4.4, 6.9])
        for (let a of [-1.5, 0, 1.5]) box(u - side * 3, y, x + 38 + a, 0.14, 1.58, 1.04, glass)
    }
  }
  for (let x of [-28, -18, -10, 1, 12, 26])
    for (let z of [40.7, 53.4]) {
      if (z > 52 && x === 26) continue
      plant(scene, x, z, x === 1 ? 0 : z < 50 ? 1 : 2, 0.704 + (x % 3) * 0.053, 0.1)
    }
  for (let x of [-40.6, 25.7])
    for (let z of [27, 37, 48]) {
      furniture.lamp(x, z, x < 0 ? 1 : -1)
      solid(x, z, 0.16, 0.16)
    }
  // Delineate the two closed ends of the high street.
  for (const x of [-41.5, 29.45]) {
    for (let j = 0; j < 8; j++) {
      const z = 19.52 + j * 1.19
      box(x, 0.48, z, 0.22, 0.62, 1.19, j % 2 ? white : 0xc33827)
      if (j % 2) {
        box(x, 0.2, z, 0.42, 0.4, 0.15, iron)
        cyl(x, 0.87, z, 0.15, 0.15, light(0xffae35))
      }
    }
    solid(x, 23.75, 0.32, 9.7, 0.91)
  }
  const goal = new T.Group()
  scene.add(goal)
  goal.position.set(home[0], 0.026, home[1])
  const gold = new T.MeshBasicMaterial({
    color: 0xffcb38,
    transparent: true,
    opacity: 0.85,
    side: T.DoubleSide,
    depthWrite: false,
  })
  const ring = new T.Mesh(new T.RingGeometry(2.74, 2.93, 64), gold)
  ring.rotation.x = -pi / 2
  goal.add(ring)
  const beacon = new T.Mesh(new T.CylinderGeometry(2.92, 2.92, 0.85, 64, 1, true), gold.clone())
  beacon.material.opacity = 0.17
  beacon.position.y = 0.425
  goal.add(beacon)
  const marker = new T.Mesh(new T.ConeGeometry(0.55, 1.05, 4), gold)
  marker.rotation.z = pi
  marker.position.y = 3.3
  goal.add(marker)
  goal.visible = false
  return goal
}

export function streetView(scene, walls, asset) {
  const hero = adult(scene, asset)
  const camera = new T.PerspectiveCamera(55, 1, 0.045, 112)
  let heading = 0.14
  return (dt, p, yaw, pitch, dx, dz, loads, enabled) => {
    hero.root.visible = !!enabled
    if (!enabled) return null
    const moved = Math.hypot(dx, dz)

    // Turn the shoulders with the pointer, letting the hips follow the stride.
    const delta = (a) => Math.atan2(Math.sin(a), Math.cos(a))
    const bearing = moved > 0.0001 ? Math.atan2(-dx, -dz) : yaw
    const angle = enabled.tracking ? bearing + clamp(delta(yaw - bearing), -0.24, 0.24) : bearing
    heading +=
      Math.atan2(Math.sin(angle - heading), Math.cos(angle - heading)) * (1 - Math.exp(-dt * 14))
    const pavement = (p.z >= 28.6 && p.z < 42 && p.x > -30 && p.x < 15) || p.z > 52
    hero.root.position.set(p.x, pavement ? 0.104 : 0, p.z)
    hero.root.rotation.y = enabled.cart ?? heading
    hero.pose(
      dt,
      enabled.phase,
      enabled.stride,
      loads,
      enabled.cart != null ? 0 : clamp(delta(yaw - heading), -0.91, 0.91),
      pitch,
      enabled.handle,
      enabled.small,
      enabled.contents,
      enabled.effort,
    )
    const indoors = p.z <= 2.32
    const a = clamp(0.17 - pitch, -0.15, indoors ? 0.46 : 0.96)
    const viewAngle = yaw + enabled.orbit + (enabled.cart != null ? 0.63 : 0)
    function clearance(angle) {
      const x = Math.sin(angle),
        z = Math.cos(angle)
      for (let i = 0.24; i < enabled.zoom + 0.1; i += 0.12) {
        const u = p.x + i * x,
          v = p.z + i * z
        if (
          (!indoors && v < 0.35) ||
          v < -23.58 ||
          walls.some(
            (b) => b.h > 1.2 && Math.abs(u - b.x) < b.w / 2 + 0.14 && Math.abs(v - b.z) < b.d / 2 + 0.14,
          )
        )
          return i - 0.1
      }
      return enabled.zoom
    }
    // Slide along shelving instead of dropping to first person in narrow aisles.
    let angleView = viewAngle,
      d = clearance(viewAngle)
    if (d < 1.45) {
      let best = d
      for (let i = 1; i <= 12 && d < 1.45; i++) {
        for (const sign of [1, -1]) {
          const candidate = viewAngle + (sign * i * pi) / 12,
            space = clearance(candidate)
          const score = Math.min(space, 1.85) - i * 0.05
          if (score > best) {
            best = score
            angleView = candidate
            d = space
          }
        }
      }
    }
    if (d < 0.72) {
      hero.root.visible = false
      return null
    }
    const x = Math.sin(angleView),
      z = Math.cos(angleView)
    camera.aspect = enabled.aspect
    camera.fov = camera.aspect < 1 ? 77 : 55
    camera.updateProjectionMatrix()
    camera.position.set(
      p.x + d * x,
      Math.min(indoors ? 3.08 : 8, 1.37 + d * Math.tan(a) + 0.48),
      p.z + d * z,
    )
    if (indoors && camera.aspect < 1 && Math.abs(enabled.orbit) < 0.1) {
      // Frame the facing shelf as well as the player on narrow screens.
      camera.lookAt(p.x - 0.75 * Math.sin(yaw), 1.13, p.z - 0.75 * Math.cos(yaw))
    } else if (enabled.cart != null)
      camera.lookAt(p.x - 0.52 * Math.sin(enabled.cart), 0.95, p.z - 0.52 * Math.cos(enabled.cart))
    else if (Math.abs(enabled.orbit) > 0.1 || enabled.zoom < 3)
      camera.lookAt(p.x, enabled.zoom < 2 ? 1.32 : 1.03, p.z)
    else if (indoors) camera.lookAt(p.x - 0.36 * x, 1.02, p.z - 0.36 * z)
    else camera.lookAt(p.x - x * 1.9, 1.31 - 1.9 * Math.tan(a), p.z - z * 1.9)
    return camera
  }
}

export function navigatorUI() {
  const map = document.createElement('canvas')
  map.width = 440
  map.height = 288
  map.id = 'radar'
  document.body.append(map)
  const ctx = map.getContext('2d'),
    task = $('task')
  function rect(x, z, w, h, c) {
    ctx.fillStyle = c
    ctx.fillRect(x, z, w, h)
  }
  return (p, yaw, stage) => {
    const show =
      stage === 'free' ||
      stage === 'drive' ||
      stage === 'finish' ||
      stage === 'street' ||
      stage === 'boot'
    map.hidden = !show
    task.hidden = !show
    document.body.classList.toggle('street', stage === 'street' || stage === 'boot')
    if (!show) return
    const free = stage === 'free',
      driving = stage === 'drive',
      done = stage === 'finish',
      shop = stage === 'street'
    const [x, z] = shop ? [0, 0] : driving || done ? home : [-5.4, 13]
    const dist = Math.round(Math.hypot(p.x - x, p.z - z))
    const mode = free ? 'free' : done ? 'done' : shop ? 'shop' : driving ? 'drive' : 'boot'
    const caption = free
      ? 'Free drive'
      : done
        ? 'Run complete'
        : shop
          ? 'Shop at Sainsbury’s'
          : driving
            ? 'Park at No. 18'
            : 'Load your X5'
    const value = free ? '' : done ? '18' : (driving ? 'No. 18 · ' : shop ? '' : '04 · ') + dist + ' m'
    if (task.dataset.mode !== mode || task.textContent !== value) {
      task.dataset.mode = mode
      task.title = caption
      task.setAttribute('aria-label', caption)
      task.textContent = value
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    rect(0, 0, 440, 288, '#1b2936')
    // Keep the destination and player in frame as the walking distance changes.
    const drivingMap = free || driving || done
    const scale = drivingMap ? 2.44 : Math.min(6.55, 350 / (Math.abs(p.x-x)+1), 208 / (Math.abs(p.z-z)+1))
    const centreX = drivingMap ? 53 / scale - 7 : (p.x + x) / 2
    const centreZ = drivingMap ? 60 : (p.z + z) / 2
    ctx.setTransform(scale, 0, 0, scale, 220-scale*centreX, 144-scale*centreZ)
    for (const [l, r, t, b] of roads) rect(l, t, r - l, b - t, '#526679')
    rect(-13, 9, 26, 10, '#526679')
    rect(-12, -24, 24, 24, '#b65e23')
    rect(-28.5, 31, 24, 8.4, '#86939b')
    rect(1.5, 31, 12, 8.4, '#86939b')
    rect(-4.5, 29, 6, 13, '#697970')
    rect(-27.5, 0.4, 14, 12.8, '#326966')
    rect(16, -12, 16, 24, '#345879')
    if (!drivingMap) {
      ctx.save()
      ctx.fillStyle = '#f3f9ff'
      ctx.textAlign = 'center'
      ctx.font = '700 2.75px Mona Sans'
      ctx.fillText('Library', -20.5, 8, 12.5)
      ctx.font = '800 3.6px Mona Sans'
      ctx.fillText('P', 24, 4)
      ctx.restore()
    }
    rect(-5.1, 0, 10.2, 9, '#85918d')
    for (let i = -3; i <= 3; i++) rect(i * 6 - 9.7, 54.5, 5.4, 15, '#a5a69a')
    rect(-28, 84, 41, 16, '#49765d')
    rect(-8.3, 84, 1.6, 16, '#99b19d')
    rect(-28, 91, 41, 1.6, '#99b19d')
    ctx.strokeStyle = '#a7b3b5'
    ctx.lineWidth = 0.17
    ctx.setLineDash([1, 1])
    ctx.strokeRect(west, 24, east - west, 83)
    for (const z of streets.slice(1, -1)) {
      ctx.beginPath()
      ctx.moveTo(west, z)
      ctx.lineTo(east, z)
      ctx.stroke()
    }
    ctx.setLineDash([])
    ctx.fillStyle = '#f7f7f2'
    ctx.font = 'bold 2.4px Mona Sans'
    ctx.fillText('S', -1, -3)
    if (drivingMap) {
      ctx.font = '800 8.2px Mona Sans'
      for (const [z, text] of [
        [16, 'Sainsbury’s'],
        [35.5, 'Broadway'],
        [62, 'Grove'],
        [92, 'Park'],
      ]) {
        ctx.fillStyle = z === 16 ? '#ffab57' : z === 92 ? '#a5d6ac' : '#f5f2e9'
        ctx.fillText(text, 33, z + 2.7)
      }
      ctx.fillStyle = '#ff982e'
      ctx.fillRect(-13, 4, 15, 4)
    }
    if (driving) {
      ctx.strokeStyle = '#ffc546'
      ctx.lineWidth = 1.24
      ctx.beginPath()
      ctx.moveTo(p.x, p.z)
      for (const [u, v] of routeHome(p)) ctx.lineTo(u, v)
      ctx.lineTo(x, z)
      ctx.stroke()
    }
    if (!free) {
      ctx.fillStyle = '#ff983e'
      ctx.beginPath()
      ctx.arc(x, z, 10/scale, 0, 2 * pi)
      ctx.fill()
      ctx.strokeStyle = '#3e3022'
      ctx.lineWidth = 3/scale
      ctx.stroke()
    }
    ctx.save()
    ctx.translate(p.x, p.z)
    ctx.rotate(-yaw)
    ctx.scale(10/scale,10/scale)
    ctx.fillStyle = '#78d8ff55'
    ctx.beginPath()
    ctx.moveTo(0,0)
    ctx.arc(0,0,4.4,-2.14,-1)
    ctx.fill()
    ctx.lineWidth = .32
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(0, -2.13)
    ctx.lineTo(1.56, 1.55)
    ctx.lineTo(0, 0.94)
    ctx.lineTo(-1.56, 1.55)
    ctx.closePath()
    ctx.fillStyle = '#fff'
    ctx.fill()
    ctx.strokeStyle = '#101416'
    ctx.stroke()
    ctx.restore()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = '#fff'
    ctx.font = 'bold 20px Mona Sans'
    ctx.save()
    ctx.fillStyle='#111d2eee'
    ctx.beginPath()
    ctx.arc(32,32,22,0,2*pi)
    ctx.fill()
    ctx.fillStyle='#ffffff'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.fillText('N',32,34)
    ctx.fillStyle='#ff973c'
    ctx.beginPath()
    ctx.moveTo(25,14)
    ctx.lineTo(32,5)
    ctx.lineTo(39,14)
    ctx.fill()
    ctx.restore()
  }
}
