import * as T from 'three'
import data from './london.json'
import { fit, attachPlates, wheelRoll } from './motors.js'
import { fillCar } from './riders.js'

// The closest legal lane is also the heading when switching from walking.
export function londonDrive(scene, avatar, space, traffic) {
  const body = new T.Group()
  fit('mini', { body }, 0x124535)
  attachPlates(body, 'mini')
  const roll = wheelRoll(body)
  fillCar(body, avatar, 'mini', 1)
  body.visible = false
  scene.add(body)
  const segments = []
  for (const [, width, kind, p] of data.roads) {
    if (kind !== 1) continue
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [u, v] = p[i],
        len = Math.hypot(u - x, v - z)
      if (len > 0.01) segments.push({ x, z, u, v, dx: (u - x) / len, dz: (v - z) / len, len, width })
    }
  }
  let speed = 0,
    a = 0,
    travel = 0
  function locate(l, x, z) {
    const d = T.MathUtils.clamp((x - l.x) * l.dx + (z - l.z) * l.dz, 0, l.len)
    return [l.x + l.dx * d, l.z + l.dz * d]
  }
  function onRoad(x, z) {
    for (const l of segments) {
      if (Math.abs(x - l.x) > l.len + 6 || Math.abs(z - l.z) > l.len + 6) continue
      const [u, v] = locate(l, x, z)
      if (Math.hypot(u - x, v - z) < l.width / 2 + 0.45) return true
    }
    return false
  }
  function fits(x, z, angle) {
    const dx = Math.sin(angle),
      dz = Math.cos(angle)
    for (const i of [-1.25, 0, 1.25])
      for (const s of [-0.65, 0.65]) {
        const u = x + i * dx + s * dz,
          v = z + i * dz - s * dx
        if (!space.free(u, v) || traffic.blocked(u, v) || !onRoad(u, v)) return false
      }
    return true
  }
  const button = document.getElementById('driveDistrict')
  function stop() {
    speed = 0
    body.visible = false
    button.textContent = 'Mini · F'
  }
  function start(x, z) {
    let best = Infinity,
      spot
    for (const l of segments) {
      if (l.len < 6 || Math.hypot(x - l.x, z - l.z) > l.len + Math.min(best + 5, 160)) continue
      const [px, pz] = locate(l, x, z)
      for (const offset of [0, -5, 5]) {
        const u = px + l.dz * l.width * 0.21 + l.dx * offset,
          v = pz - l.dx * l.width * 0.21 + l.dz * offset
        const d = Math.hypot(x - u, z - v),
          angle = Math.atan2(-l.dx, -l.dz)
        if (d < best && fits(u, v, angle)) {
          best = d
          spot = [u, v]
          a = angle
        }
      }
    }
    if (!spot) return
    body.visible = true
    button.textContent = 'Walk · F'
    return spot
  }
  function frame(dt, x, z, keys, joy, cam) {
    const throttle = Number(!!(keys.KeyW || keys.ArrowUp)) - Number(!!(keys.KeyS || keys.ArrowDown)) - joy[1]
    const axis = Number(!!(keys.KeyD || keys.ArrowRight)) - Number(!!(keys.KeyA || keys.ArrowLeft)) + joy[0]
    if (keys.Space || Math.abs(throttle) < 0.05)
      speed = Math.sign(speed) * Math.max(0, Math.abs(speed) - dt * (keys.Space ? 13 : 4))
    else speed = T.MathUtils.clamp(speed + throttle * dt * (throttle * speed < 0 ? 9 : 5), -4, 11)
    const angle = a - (axis * speed * dt) / 4.5
    const u = x - Math.sin(angle) * speed * dt,
      v = z - Math.cos(angle) * speed * dt
    if (fits(u, v, angle)) {
      x = u
      z = v
      a = angle
      travel += speed * dt
    } else speed = 0
    roll?.(travel)
    body.position.set(x, 0.025, z)
    body.rotation.y = a
    let d = 1.8
    while (d < 6 && space.free(x + d * Math.sin(a), z + d * Math.cos(a))) d += 0.15
    cam.position.set(x + d * Math.sin(a), 2.6 + d * 0.11, z + d * Math.cos(a))
    cam.rotation.set(-0.31, a, 0, 'YXZ')
    return [x, z, a]
  }
  return {
    start,
    stop,
    frame,
    get active() {
      return body.visible
    },
  }
}
