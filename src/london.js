import { tradingHours } from './entrance.js'
import { londonDrive } from './londonDrive.js'
import * as T from 'three'
import data from './london.json'
import { londonSpace, inside } from './londonSpace.js'
import { londonMesh, store } from './londonMesh.js'
import { londonPeople } from './londonPeople.js'
import { londonTraffic } from './londonTraffic.js'
import { daylight } from './sky.js'
import { climate, precipitation } from './seasons.js'
import { adult } from './avatar.js'
import { tubeRide } from './tubeRide.js'

const $ = (id) => document.getElementById(id)
export function london(avatar, trees, world, turn, leave, renderer, bus) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(65, 1, 0.065, 205)
  const space = londonSpace(),
    hero = adult(scene, avatar),
    tube = tubeRide(avatar)
  scene.fog = world.fog.clone()
  daylight(scene)
  const sky = new T.HemisphereLight(0xe8f2ff, 0xd9cbbf, 1.4)
  const sun = new T.DirectionalLight(0xffecd5, 2)
  sun.castShadow = true
  sun.shadow.normalBias = 0.065
  sun.shadow.bias = -0.00018
  sun.shadow.mapSize.setScalar(1024)
  Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 148 })
  scene.add(sky, sun, sun.target)
  const rain = precipitation(scene),
    original = world.getObjectByName('London weather')
  const draw = londonMesh(scene, trees),
    people = londonPeople(scene, avatar),
    traffic = londonTraffic(scene, avatar, bus.animate)
  const car = londonDrive(scene, avatar, space, traffic)
  const drive = $('driveDistrict')
  function toggleDrive() {
    if (tube.active) return
    if (car.active) {
      car.stop()
      turn(heading)
      return
    }
    const spot = car.start(x, z)
    if (spot) [x, z] = spot
  }
  drive.onclick = toggleDrive
  let x = 1304,
    z = 545,
    phase = 0,
    third = false,
    active = false,
    near,
    arrival,
    heading = 0
  const template = $('planTemplate')
  template.replaceWith(template.content)
  const map = $('borough'),
    action = $('districtUse'),
    plan = $('boroughPlan'),
    select = $('streetPick')
  const destinations = [
    ['Store · Brompton Road', 1304, 545, 0.79],
    ['Harrods', 1311, 535, -2.36],
    ['Hyde Park playground', 1369, 166, 0],
    ['Royal Albert Hall', 354, 341, Math.PI],
    ['Hans Place', 1502, 747, 0],
    ['Knightsbridge Underground', 1381, 508, Math.PI],
    ['South Kensington Underground', 594, 780, 0],
    ['Kensington Gardens', 324, 259, 0],
  ]
  const streets = new Map()
  for (const [name, w, k, p] of data.roads) {
    if (!name) continue
    for (let j = 1; j < p.length; j++) {
      const [a, b] = p[j - 1],
        [u, v] = p[j],
        l = Math.hypot(a - u, b - v)
      const cx = (a + u) / 2,
        cz = (b + v) / 2
      if (l > (streets.get(name)?.[3] || 0) && inside(data.bounds, cx, cz)) {
        const pt = space.nearest(cx, cz)
        if (pt) streets.set(name, [...pt, Math.atan2(a - u, b - v), l])
      }
    }
  }
  // Short street stubs can end just inside the boundary.
  for (const [name, , , p] of data.roads) {
    if (!name || streets.has(name)) continue
    for (const [u, v] of p)
      if (inside(data.bounds, u, v)) {
        const pt = space.nearest(u, v)
        if (pt) {
          streets.set(name, [...pt, 0, 0])
          break
        }
      }
  }
  const points = [...destinations, ...[...streets.keys()].sort().map((n) => [n, ...streets.get(n)])]
  points.forEach(([n], i) => select.add(new Option(n, i)))
  function go(a, b, angle = 0) {
    const pos = space.nearest(a, b)
    if (!pos) return
    car.stop()
    ;[x, z] = pos
    turn(angle)
    heading = angle
    map.close()
  }
  $('jumpStreet').onclick = () => go(...points[select.selectedIndex].slice(1))
  $('closeBorough').onclick = () => map.close()
  function show() {
    if (tube.active) return
    if (map.open) {
      map.close()
      return
    }
    const c = plan.getContext('2d')
    c.setTransform(1, 0, 0, 1, -100, -25)
    c.fillStyle = '#ebe8df'
    c.fillRect(100, 25, 1700, 1300)
    function path(p, col, width) {
      c.beginPath()
      for (const [u, v] of p) c.lineTo(u, v)
      if (width) {
        c.strokeStyle = col
        c.lineWidth = width
        c.stroke()
      } else {
        c.fillStyle = col
        c.fill()
      }
    }
    for (const [, water, p] of data.gardens) path(p, water ? '#8dc0cb' : '#acd2a4')
    for (const [, , p] of data.buildings) path(p, '#c8c5bc')
    for (const [, w, k, p] of data.roads) path(p, k === 2 ? '#6eb59a' : '#ffffff', w)
    path([...data.bounds, data.bounds[0]], '#999486', 2)
    for (const [name, u, v] of destinations.slice(1, 7)) {
      c.fillStyle = '#103e53'
      c.font = 'bold 24px Inter'
      c.textAlign = 'center'
      c.fillText(name, u, v - 16)
      c.beginPath()
      c.arc(u, v, 9, 0, 7)
      c.fill()
    }
    c.fillStyle = '#ef6200'
    c.fillRect(store[0] - 12, store[1] - 12, 24, 24)
    c.translate(x, z)
    c.rotate(-heading)
    path(
      [
        [0, -23],
        [16, 17],
        [0, 10],
        [-16, 17],
      ],
      '#003786',
    )
    map.showModal()
  }
  plan.onclick = (e) => {
    const b = plan.getBoundingClientRect()
    go(
      100 + ((e.clientX - b.left) / b.width) * plan.width,
      25 + ((e.clientY - b.top) / b.height) * plan.height,
      heading,
    )
  }
  function close(enter = false) {
    active = false
    car.stop()
    tube.skip()
    arrival = null
    near = null
    world.add(bus.animate.root)
    bus.animate(bus.route, false)
    map.close()
    document.body.classList.remove('inLondon')
    $('districtHud').hidden = true
    leave(enter)
  }
  const storeOpen = () => tradingHours(Number($('hourSlider').value))
  function use() {
    if (tube.active) {
      tube.skip()
      return
    }
    if (!near || car.active) return
    if (near === store) {
      if (storeOpen()) close(true)
      return
    }
    const from = near[2]
    arrival = data.tube[from === 'Knightsbridge' ? 0 : 4]
    tube.start(from, arrival[2])
  }
  action.onclick = use
  $('districtMap').onclick = show
  $('backShop').onclick = () => close()
  function frame(dt, aspect, yaw, pitch, keys, joy, render) {
    $('districtMap').hidden = tube.active
    if (tube.active) {
      drive.hidden = true
      $('place').textContent = 'Piccadilly line'
      action.hidden = false
      action.disabled = false
      action.textContent = 'To ' + arrival[2] + ' · Skip'
      tube.frame(dt, aspect, render)
      return
    }
    if (arrival) {
      go(arrival[0], arrival[1] + 1.2, Math.PI)
      arrival = null
    }
    drive.hidden = false
    const a = Number(!!keys.KeyD) - Number(!!keys.KeyA) + joy[0],
      b = Number(!!(keys.KeyW || keys.ArrowUp)) - Number(!!(keys.KeyS || keys.ArrowDown)) - joy[1]
    const run = keys.ShiftLeft || keys.ShiftRight || Math.hypot(...joy) > 0.9
    const speed = (dt * (run ? 5.7 : 1.85)) / Math.max(1, Math.hypot(a, b))
    const dx = speed * (a * Math.cos(yaw) - b * Math.sin(yaw)),
      dz = speed * (-a * Math.sin(yaw) - b * Math.cos(yaw))
    const ox = x,
      oz = z
    if (!car.active) {
      if (space.free(x + dx, z) && (!traffic.blocked(x + dx, z) || traffic.blocked(x, z))) x += dx
      if (space.free(x, z + dz) && (!traffic.blocked(x, z + dz) || traffic.blocked(x, z))) z += dz
    }
    const step = Math.hypot(x - ox, z - oz)
    phase += step * 4.3
    if (!car.active) heading = yaw
    near =
      Math.hypot(x - store[0], z - store[1]) < 7.5
        ? store
        : data.tube.find(([u, v]) => Math.hypot(x - u, z - v) < 6.5)
    action.hidden = !near || car.active
    action.disabled = near === store && !storeOpen()
    if (near)
      action.textContent =
        near === store
          ? (storeOpen() ? 'Enter store · E' : 'Closed · Opens 07:00')
          : 'Tube to ' + (near[2] === 'Knightsbridge' ? 'South Kensington' : 'Knightsbridge') + ' · E'
    let closest = 45,
      name = 'Knightsbridge'
    for (const [n, , k, p] of data.roads) {
      if (!n) continue
      for (let j = 1; j < p.length; j++) {
        const [u, v] = p[j - 1],
          du = p[j][0] - u,
          dv = p[j][1] - v
        const t = T.MathUtils.clamp(((x - u) * du + (z - v) * dv) / (du ** 2 + dv ** 2 || 1), 0, 1)
        const d = Math.hypot(x - u - du * t, z - v - dv * t)
        if (d < closest) {
          closest = d
          name = n
        }
      }
    }
    for (const [n, , p] of data.gardens) if (n && inside(p, x, z)) name = n
    if ($('place').textContent !== name) $('place').textContent = name
    if (Math.hypot(sun.target.position.x - x, sun.target.position.z - z) > 12) {
      sun.target.position.set(x, 0, z)
      sun.position.set(x - 38, 65, z + 26)
      renderer.shadowMap.needsUpdate = true
    }
    const day = climate.value.x
    scene.fog.color.copy(world.fog.color)
    scene.fog.density = world.fog.density * 0.8
    sky.intensity = 0.42 + day * 1.37
    sun.intensity = 0.21 + day * 2.05
    sky.color.setHex(day < 0.35 ? 0x91adf4 : 0xe1efff)
    if (original) {
      rain.points.visible = original.visible
      rain.mode.value = original.material.uniforms.mode.value
      rain.points.geometry.setDrawRange(0, original.geometry.drawRange.count)
    }
    draw(x, z)
    people(dt, x, z)
    traffic(dt, x, z, car.active)
    cam.aspect = aspect
    cam.fov = aspect < 1 ? 81 : 66
    cam.updateProjectionMatrix()
    if (car.active) {
      hero.root.visible = false
      ;[x, z, heading] = car.frame(dt, x, z, keys, joy, cam)
      render(scene, cam)
      return
    }
    const cos = Math.cos(yaw),
      sin = Math.sin(yaw)
    let dist = 0
    if (third)
      for (let d = 0.2; d <= 3.31; d += 0.15) {
        if (!space.free(x + d * sin, z + d * cos)) break
        dist = d
      }
    hero.root.visible = dist > 0.78
    if (hero.root.visible) {
      hero.root.position.set(x, 0, z)
      hero.root.rotation.y = step > 0.001 ? Math.atan2(ox - x, oz - z) : yaw
      hero.pose(dt, phase, step > 0.001 ? 1 : 0, 0, 0, pitch, null, false, null, run ? 1 : 0)
    } else dist = 0
    cam.position.set(x + dist * sin, 1.62 + dist * 0.16, z + dist * cos)
    cam.rotation.set(pitch - (dist ? 0.18 : 0), yaw, 0, 'YXZ')
    render(scene, cam)
  }
  return {
    frame,
    show,
    use,
    close,
    toggleDrive,
    flip() {
      third = !third
    },
    get active() {
      return active
    },
    open() {
      active = true
      scene.add(bus.animate.root)
      document.body.classList.add('inLondon')
      $('districtHud').hidden = false
      go(1309, 551, 0.96)
    },
  }
}
