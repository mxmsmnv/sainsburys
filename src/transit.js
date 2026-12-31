import { busCover } from './seasons.js'
import * as T from 'three'
import { BusRoute, sample, stops, overlaps, localPoint } from './busRoute.js'
import { busModel } from './busModel.js'
import { person } from './people.js'
import { fx, rpm } from './sound.js'

const smooth = (t) => T.MathUtils.smoothstep(t, 0, 1)
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const $ = (id) => document.getElementById(id)

export function stopSigns({ sign, box, cyl, orb, solid }) {
  for (const s of stops) {
    if (s.index === 2) continue // Existing Hans Crescent shelter.
    const { x, z } = localPoint(s, s.index === 0 ? 6.79 : 5.82, s.index === 0 ? 2.81 : s.index === 1 ? 2.93 : 2.45)
    const angle = -s.a
    cyl(x, 1.57, z, 0.083, 3.14, 0x242c32)
    cyl(x, 0.12, z, 0.145, 0.24, 0x30353b)
    box(x, 2.14, z, 1.39, 0.34, 0.104, 0x242c32, angle)
    box(x, 1.41, z, 0.46, 0.71, 0.117, 0x58616a, angle)
    solid(x, z, 0.12, 0.12)
    box(x, 2.89, z, 0.92, 1.11, 0.085, 0xffffff, angle)
    for (const side of [-1, 1]) {
      const a = angle + (side < 0 ? Math.PI : 0)
      const panel = (t, y, d, w, h, bg, fg) =>
        sign(t, x - s.dz * d * side, y, z + s.dx * d * side, w, h, bg, fg, a)
      for (const [w, d, c] of [
        [0.7, 0.056, 0xd41e39],
        [0.44, 0.087, 0xffffff],
      ])
        orb(x - s.dz * d * side, 3.01, z + s.dx * d * side, w, w, 0.047, c, angle)
      panel('Route 14', 1.67, 0.065, 0.42, 0.13, '#bf1532', 'white')
      stops.forEach((stop, i) =>
        panel(stop.name, 1.535 - 0.119 * i, 0.065, 0.42, 0.12, '#f5f3e9', stop === s ? '#b51c32' : '#243143'),
      )
      panel('BUS STOP', 3.01, 0.115, 0.84, 0.2, '#c51533', 'white')
      panel('14', 2.51, 0.057, 0.88, 0.28, '#282828', 'white')
      panel(s.name, 2.14, 0.061, 1.37, 0.32, '#262626', 'white')
    }
  }
}

// The rider who steps off walks to the queue and boards on the following lap.
function passengers(scene, avatar, routes) {
  const cast = ['Female_Adult_08', 'Male_Adult_12', 'Female_Adult_09', 'Business_Male_02']
  return stops.map((s) => {
    let waiting = person(scene, avatar, cast[s.index])
    let arriving = person(scene, avatar, cast[(s.index + 3) % 4])
    let served = false, route=routes[0]
    const kerb = s.index === 0 ? 2.37 : s.index === 1 ? 2.84 : 2.28
    // On Sloane Street the rear swings over the front-door queue on departure.
    const queue = s.index === 0 ? 3.9 : s.index === 1 ? -.22 : 3.45
    function place(actor, forward, left, motion, walked, heading, dt) {
      const p = localPoint(s, forward, left)
      actor.root.visible = true
      actor.root.position.set(p.x, (s.index === 0 ? 0 : 0.104) + 0.33 * smooth((1.78 - left) / 0.85), p.z)
      actor.root.rotation.y = heading - s.a
      actor.pose(dt, walked, motion, 0.045 * Math.sin(route.travel + 0.7))
    }
    return (dt, p, moving) => {
      route=routes.find(r=>r.stop===s && r.remaining>0) || route
      const here = route.stop === s && route.remaining > 0
      const t = here ? route.dwell - route.remaining : 0
      if (served && !here) {
        ;[arriving, waiting] = [waiting, arriving]
        served = false
      }
      if (here) served = true
      const approach = smooth((t - 0.7) / 0.92),
        inDoor = smooth((t - 1.62) / 1.31)
      const outDoor = smooth((t - 0.69) / 1.29),
        walk = smooth((t - 1.98) / 3.3)
      arriving.root.visible = t > 0.69
      waiting.root.visible = inDoor < 1
      if (distance(p, s) > 42) {
        arriving.root.visible = waiting.root.visible = false
        return
      }
      if (waiting.root.visible) {
        place(
          waiting,
          queue + (4.47 - queue) * approach,
          kerb - (kerb - 0.56) * inDoor,
          t > 0.7 ? 1 : 0,
          approach + inDoor * 1.74,
          approach < 1 ? -Math.PI / 2 : Math.PI,
          dt,
        )
      }
      if (arriving.root.visible) {
        place(
          arriving,
          0.64 + (queue - 0.64) * walk,
          0.64 + (kerb - 0.64) * outDoor,
          walk < 1 ? 1 : 0,
          1.7 * outDoor + walk * (queue - 0.64),
          outDoor < 1 ? 0 : walk < 1 ? -Math.PI / 2 : Math.PI,
          dt,
        )
      }
      for (const a of [waiting, arriving])
        if (a.root.visible) {
          const { x, z } = a.root.position
          moving.push({ x, z, r: 0.245 })
        }
    }
  })
}

export function transit(scene, avatar, texture, space, arrivals) {
  const routes = [new BusRoute(),new BusRoute()]
  Object.assign(routes[1],{stop:stops[2],pose:sample(stops[2],0),dwell:8,remaining:8})
  const buses = [busModel(scene,avatar,texture),busModel(scene,avatar,texture,'LT14 KBT')]
  const actors = passengers(scene, avatar, routes)
  const firstAt = stop => routes[1].estimate(stop)<routes[0].estimate(stop)?routes[1]:routes[0]
  let route=routes[0]
  function animate(service,inside) { buses[routes.indexOf(service)](service,inside) }
  const blocked = space.blocked
  space.blocked = (x, z) => blocked(x, z) || routes.some(r=>overlaps(r.pose,x,z))
  const hitsCar = (x, z, angle) => routes.some(r=>overlaps(r.pose,x,z,angle,2.48,1.02))
  const view = new T.PerspectiveCamera(70, 1, 0.035, 118)
  const hud = $('busPanel'),
    action = $('busAction')
  let riding = false,
    external = false,
    request = false,
    near,
    doors = [false,false]
  let previous = '',
    currentStop,
    lastBoarded
  function updateUI(p, available) {
    near =
      available && !riding
        ? stops.find(
            (s) => distance(p, s.door) < 3.35 || (s.index === 2 && distance(p, { x: 7, z: 52.8 }) < 2.65),
          )
        : null
    hud.hidden = !near && !riding
    if (hud.hidden) return
    if(near) route=firstAt(near)
    const { stop, remaining, next, open } = route
    const here = near === stop && remaining > 0
    const atStop = riding ? remaining > 0 : here
    const board = here && open
    const label = riding
      ? remaining > 0 && !open
        ? ''
        : open
          ? 'Get off'
          : request
            ? 'Cancel stop'
            : 'Request stop'
      : board
        ? 'Board bus'
        : ''
    const title = riding ? (atStop ? stop : next).name : near.name
    const eta = riding ? 0 : route.estimate(near)
    let line = 'Next stop'
    if (riding && request) line = 'Stop requested'
    else if (atStop)
      line = open
        ? 'Departs in ' + Math.ceil(remaining) + 's'
        : remaining < 1
          ? 'Doors closing'
          : 'Doors opening'
    else if (route.blocked) line = 'Waiting for traffic'
    else if (!riding) line = eta < 5 ? 'Approaching' : 'Due in ~' + eta + 's'
    const key = [label, title, line, riding, request].join()
    if (previous === key) return
    previous = key
    $('busStop').textContent = title
    $('busStatus').textContent = line
    $('busLabel').textContent = label
    action.hidden = !label
    hud.classList.toggle('requested', request)
    for (const [i, dot] of [...$('busLine').children].entries()) {
      dot.classList.toggle('here', i === (riding ? (atStop ? stop : next) : near).index)
    }
  }
  function exitPoint() {
    const s = route.stop
    for (const offset of [3.16, 4.47, 5, 3.65, 1.32, 0.65, -0.5, -1.3]) {
      for (const left of [2.88, 2.3, 3.3, 1.96]) {
        const point = localPoint(s, offset, left)
        if (space.available(point.x, point.z)) return point
      }
    }
  }
  function leave() {
    const point = exitPoint()
    if (!point) return false
    riding = request = false
    rpm(-1)
    document.body.classList.remove('onBus')
    animate(route, false)
    hud.hidden = true
    api.exit(point, route.stop.a)
    return true
  }
  function use() {
    if (riding) {
      if (route.remaining > 0 && !route.open) return true
      if (route.open) return leave()
      request = !request
      if (request) fx('busBell')
      return true
    }
    if (near !== route.stop || !route.open || hud.hidden) return false
    riding = true
    action.blur()
    external = request = false
    lastBoarded = route.stop
    fx('ok')
    document.body.classList.add('onBus')
    api.enter()
    return true
  }
  function step(dt, p, car, walking, enabled) {
    const obstacle = (b) =>
      !!(
        api.trafficBlocks?.(b) ||
        (walking && overlaps(b, p.x, p.z, 0, 0.32, 0.32)) ||
        space.moving.some((t) => overlaps(b, t.x, t.z, 0, t.r, t.r)) ||
        (car &&
          (overlaps(b, car.position.x, car.position.z, car.rotation.y, 2.48, 1.02) ||
            overlaps(
              { ...b, x: b.x + 1.6 * b.dx, z: b.z + 1.6 * b.dz },
              car.position.x,
              car.position.z,
              car.rotation.y,
              2.48,
              1.02,
            )))
      )
    for(const service of routes) {
      const other=routes[service===routes[0]?1:0]
      service.step(dt,b=>obstacle(b)||overlaps(other.pose,b.x,b.z,Math.PI/2-b.a,6.84,1.34))
    }
    const observer = riding ? route.pose : (car?.position ?? p)
    arrivals(firstAt(stops[2]), observer)
    routes.forEach((service,i)=>{
      const {x,z,dx,dz}=service.pose
      busCover.value[i].set(x,z,dx,dz)
      if(doors[i]!==service.open) {
        doors[i]=service.open
        if(distance(observer,service.pose)<15)fx('busDoors')
      }
      animate(service,service===route && riding && !external)
    })
    for (const tick of actors) tick(dt, observer, space.moving)
    updateUI(p, enabled)
    if (!riding) return
    if (route.stop !== currentStop) {
      currentStop = route.stop
      if (currentStop !== lastBoarded) fx('busBell')
    }
    if (
      request &&
      route.open &&
      route.remaining < route.dwell - 1.45 &&
      route.stop !== lastBoarded &&
      leave()
    )
      return
    if (route.remaining === 0) lastBoarded = null
    rpm(route.speed * 0.77)
  }
  function camera(aspect, yaw, pitch) {
    const b = route.pose
    if (view.aspect !== aspect) {
      view.aspect = aspect
      view.updateProjectionMatrix()
    }
    const bounce = (0.009 * Math.sin(route.travel * 3) * route.speed) / 6
    if (external) {
      const angle = b.a - yaw - 0.36
      const h = T.MathUtils.clamp(5.6 - pitch * 5, 2, 11)
      view.position.set(b.x - 10 * Math.cos(angle), h, b.z - 10 * Math.sin(angle))
      view.lookAt(b.x, 2.14, b.z)
    } else {
      const eye = localPoint(b, 4.19, 0.59)
      view.position.set(eye.x, 3.69 + bounce, eye.z)
      view.rotation.set(T.MathUtils.clamp(pitch, -1.15, 0.93), yaw - b.a - Math.PI / 2, 0, 'YXZ')
    }
    return view
  }
  const api = {
    animate,
    routes,
    get route(){ return route },
    hitsCar,
    step,
    camera,
    use,
    get riding() {
      return riding
    },
    get actionable() {
      return riding || (!hud.hidden && !action.hidden)
    },
    flip(value = !external) {
      external = value
      $('place').textContent = external ? 'Bus 14' : 'Upper deck'
    },
  }
  action.onclick = use
  return api
}
