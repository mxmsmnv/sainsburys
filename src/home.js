import * as T from 'three'
import { apartmentModel } from './apartmentModel.js'
import { findPath } from './storemap.js'
import { WalkingSpace } from './collision.js'
import { foley, fx } from './sound.js'

const $ = (id) => document.getElementById(id)
const clamp = T.MathUtils.clamp

export function dishFor(name) {
  if (
    /espresso|earl grey|330ml|cola|juice|eager |cawston |coffee|tea\b|peppermint|drink|water|milk$|cocoa/i.test(
      name,
    )
  )
    return 'Drink'
  if (/farfalle|rigatoni|orzo|penne|fusilli|spaghetti|pasta|lasagne|barilla|dolmio|sauce/i.test(name))
    return 'Pasta marinara'
  if (/chicken|steak|sausage|salmon|tuna|beef|pork/i.test(name)) return 'Herb skillet'
  if (/chocolate/i.test(name)) return 'Breakfast bowl'
  if (/cheddar|white|rolls|bread|brioche|butter|toast/i.test(name)) return 'Golden toast'
  if (
    /lentils|rice|beans|couscous|peas|carrot|spinach|tomato|potato|soup|pepper|broccoli|onion|vegetable/i.test(
      name,
    )
  )
    return 'Garden rice'
  return 'Breakfast bowl'
}
const colours = {
  'Herb skillet': [0x995437, 0x905233, 0xc4894c, 0x589636],
  'Golden toast': [0xd59746, 0xf5bc63, 0xc1773d],
  'Pasta marinara': [0xf0b358, 0xf4c778, 0xac3723, 0xb3401c],
  'Garden rice': [0xf2d99d, 0xff8932, 0x508142, 0xc84321],
  'Breakfast bowl': [0xeac280, 0xc68f4b, 0x903339, 0xfff6db],
  Drink: [0x80412a],
}
function cookware(scene) {
  const pan = new T.Group()
  pan.position.set(0, 0.95, -3.55)
  scene.add(pan)
  function cyl(r, h, y, c) {
    const obj = new T.Mesh(
      new T.CylinderGeometry(r, r * 0.92, h, 44),
      new T.MeshStandardMaterial({ color: c }),
    )
    obj.position.y = y
    pan.add(obj)
    return obj
  }
  const base = cyl(0.197, 0.075, 0.044, 0x282b2e)
  cyl(0.197, 0.009, 0.083, 0x999893)
  cyl(0.184, 0.006, 0.087, 0x1b1918)
  const handle = new T.Mesh(new T.BoxGeometry(0.36, 0.039, 0.05), base.material)
  pan.add(handle)
  handle.position.set(0.33, 0.063, 0)
  const heat = cyl(0.211, 0.012, 0.003, 0x251c1b)
  const cup = cyl(0.054, 0.16, 0.085, 0xb7cfcc)
  const drink = cyl(0.05, 0.006, 0.166, 0x703c26)
  cup.position.x = drink.position.x = 0.58
  const geometry = new T.SphereGeometry(1, 9, 7)
  const food = new T.InstancedMesh(geometry, new T.MeshStandardMaterial({ roughness: 0.5 }), 70)
  food.visible = false
  pan.add(food)
  const steam = new T.InstancedMesh(
    geometry,
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.085, depthWrite: false }),
    13,
  )
  steam.visible = false
  pan.add(steam)
  const dummy = new T.Object3D()
  const mat = (i, obj, x, y, z, s, h, d) => {
    dummy.position.set(x, y, z)
    dummy.scale.set(s, h, d)
    dummy.rotation.y = i * 1.27
    dummy.updateMatrix()
    obj.setMatrixAt(i, dummy.matrix)
  }
  return (dish, t) => {
    const beverage = dish === 'Drink'
    drink.visible = beverage
    food.visible = !!dish && !beverage
    const hot = food.visible && t < 3.6 && dish !== 'Breakfast bowl'
    steam.visible = hot
    heat.material.emissive.setHex(hot ? 0xc72c09 : 0)
    if (!food.visible) return
    const palette = colours[dish]
    for (let i = 0; i < 70; i++) {
      const r = 0.019 * Math.sqrt(i),
        a = i * 2.4
      mat(
        i,
        food,
        r * Math.cos(a),
        0.098 + 0.013 * Math.sin(i * 12 + t * 3),
        r * Math.sin(a),
        0.029,
        0.016,
        0.015,
      )
      food.setColorAt(i, new T.Color(palette[i % palette.length]))
    }
    food.instanceMatrix.needsUpdate = food.instanceColor.needsUpdate = true
    for (let i = 0; i < 13; i++) {
      const v = (i / 13 + t * 0.64) % 1
      mat(i, steam, 0.106 * Math.sin(i + v), 0.144 + v * 0.34, 0.097 * Math.cos(i), 0.027, 0.046, 0.026)
    }
    steam.instanceMatrix.needsUpdate = true
  }
}

export function apartment(texture, finishes, avatar, trees, streetView) {
  const pantry = []
  let visited = false
  const cam = new T.PerspectiveCamera(68, 1, 0.02, 85)
  const entry = $('enterFlat'),
    bar = $('flatBar'),
    menu = $('pantry')
  let flat,
    space,
    draw,
    phase = 'street',
    t = 0,
    food = '',
    step = 0,
    ready = false
  const pos = cam.position
  let focus = null,
    path = []
  const lightButton = $('flatLight')
  function light() {
    if (phase !== 'walk') return
    flat.toggleLights()
    lightButton.setAttribute('aria-pressed', String(flat.lightsOn))
    fx('latch')
  }
  lightButton.onclick = light
  function target(yaw, pitch) {
    let best = null,
      score = Infinity
    function consider(item) {
      if (item.available && !item.available(pos)) return
      const dx = item.x - pos.x,
        dz = item.z - pos.z,
        range = Math.hypot(dx, dz)
      const facing = -(dx * Math.sin(yaw) + dz * Math.cos(yaw)) / Math.max(range, 0.01)
      if (range > item.range || (range > 0.34 && facing < 0.36)) return
      if (item.name === 'Television' && pos.z < -0.44) return
      if (item.name === 'Dishwasher' && pitch > 0.12) return
      if (item.name === 'Cupboard' && Math.abs(item.x) < 0.8 && Math.abs(pos.x) < 0.51 && pitch < 0.12) return
      for (let i = 1; i < 10; i++) {
        const x = pos.x + (dx * i) / 10,
          z = pos.z + (dz * i) / 10
        if (
          flat.walls.some(
            (w) =>
              Math.abs(x - w.x) < w.w / 2 &&
              Math.abs(z - w.z) < w.d / 2 &&
              !(Math.abs(item.x - w.x) <= w.w / 2 + 0.06 && Math.abs(item.z - w.z) <= w.d / 2 + 0.06),
          )
        )
          return
      }
      const weight = range * 0.28 + 1 - facing + (item.name === 'Cupboard' && pitch > 0.13 ? -0.4 : 0)
      if (weight < score) {
        best = item
        score = weight
      }
    }
    for (const item of flat.rooms.actions) consider(item)
    consider({ name: 'Front door', label: () => 'Go outside', x: 0, z: 4, range: 1.68, run: leave })
    consider({ name: 'Hob', x: 0, z: -3.55, range: 1.94 })
    return best
  }
  function offer(p, parked, available) {
    const door = Math.hypot(p.x + 5.75, p.z - 53.53) < 1.98
    entry.hidden = !(parked || (available && door))
    document.body.classList.toggle('byHome', !entry.hidden)
  }
  function enter(items) {
    if (!flat) {
      flat = apartmentModel(texture, finishes, avatar, trees)
      space = new WalkingSpace(flat.walls)

      draw = cookware(flat.scene)
    }
    flat.setHour?.(Number($('hourSlider').value) / 60)
    pantry.push(...items)
    if (!pantry.length && !items.length && !visited) pantry.push('Penne', 'Cherry tomatoes', 'Whole milk')
    flat.rooms.stockFridge(pantry)
    visited = true
    entry.hidden = true
    document.body.classList.remove('byHome')
    bar.hidden = true
    document.body.classList.add('atFlat')
    $('place').textContent = 'No. 18'
    phase = 'stairs'
    t = step = 0
    ready = false
    $('skipEntry').hidden = false
    flat.doors(0)
    fx('latch')
  }
  function arrive() {
    $('skipEntry').hidden = true
    flat.doors(6.5)
    pos.set(0, 1.61, 2.92)
    phase = 'walk'
    t = step = 0
    bar.hidden = false
    $('goDown').disabled = false
    $('place').textContent = 'Flat 18'
    fx('latch')
  }
  $('skipEntry').onclick = () => (phase === 'stairs' ? arrive() : outside())
  function kitchen() {
    if (phase === 'stairs') return arrive()
    if (phase === 'return' || phase === 'down') return outside()
    if (phase !== 'walk' || !ready) return
    if (focus?.run) {
      focus.run(pos)
      lightButton.setAttribute('aria-pressed', String(flat.lightsOn))
      fx('latch')
      return
    }
    if (food) {
      food = ''
      fx('sip')
      draw('', 0)
      return
    }
    const list = $('ingredients')
    list.replaceChildren()
    for (const name of new Set(pantry)) {
      const button = document.createElement('button')
      const title = document.createElement('strong')
      title.textContent = name + ' × ' + pantry.filter((n) => n === name).length
      const desc = document.createElement('span')
      desc.textContent = dishFor(name)
      button.append(title, desc)
      button.onclick = () => {
        pantry.splice(pantry.indexOf(name), 1)
        flat.rooms.stockFridge(pantry)
        food = dishFor(name)
        menu.close()
        phase = 'cook'
        t = 0
        ready = false
        fx(food === 'Drink' ? 'sip' : 'sizzle')
      }
      list.append(button)
    }
    if (!pantry.length) list.textContent = 'Cupboard empty. Visit Sainsbury’s to restock.'
    menu.showModal()
  }
  function leave() {
    if (phase !== 'walk') return
    flat.showStreet(streetView())
    flat.rooms.clearPath()
    // Translate the apartment grid into the existing indoor navigation grid.
    path = findPath({ x: pos.x, z: pos.z - 8 }, { x: 0, z: -5 }, (x, z) => space.open(x, z + 8)).map((v) => ({
      x: v.x,
      z: v.z + 8,
    }))
    phase = 'return'
    bar.hidden = true
    $('skipEntry').hidden = false
    ready = false
    t = step = 0
  }
  function outside() {
    if (phase !== 'down' && phase !== 'return') return
    $('skipEntry').hidden = true
    document.body.classList.remove('atFlat')
    phase = 'street'
    bar.hidden = true
    ready = false
    api.exit()
  }
  $('cook').onclick = kitchen
  $('goDown').onclick = leave
  $('shutPantry').onclick = () => menu.close()
  function frame(dt, aspect, yaw, pitch, keys, joy, render) {
    if (menu.open) dt = 0
    t += dt
    if (cam.aspect !== aspect) {
      cam.aspect = aspect
      cam.updateProjectionMatrix()
    }
    const now = Number($('hourSlider').value)
    if (flat.minute !== now) {
      flat.setHour(now / 60)
      flat.minute = now
    }
    flat.rooms.update(dt, pos)
    if (phase === 'return') {
      const next = path[0]
      const dx = next ? next.x - pos.x : 0,
        dz = next ? next.z - pos.z : 1
      const angle = Math.atan2(-dx, -dz),
        delta = angle - cam.rotation.y
      const turn = Math.atan2(Math.sin(delta), Math.cos(delta))
      cam.rotation.set(
        T.MathUtils.damp(cam.rotation.x, -0.13, 6, dt),
        cam.rotation.y + turn * (1 - Math.exp(-dt * 8)),
        0,
        'YXZ',
      )
      if (next) {
        const distance = Math.hypot(dx, dz),
          amount = Math.min(distance, dt * 2.35)
        if (distance > 0.001) {
          pos.x += (dx * amount) / distance
          pos.z += (dz * amount) / distance
        }
        if (distance <= amount + 0.001) path.shift()
        step += amount
        if (step > 0.64) {
          foley('shoe' + (Math.floor(t * 3) % 4))
          step = 0
        }
      } else if (Math.abs(turn) < 0.08) {
        phase = 'down'
        step = t = 0
        fx('latch')
      }
      render(flat.scene, cam)
      return
    }
    if (phase === 'down') {
      const ease = (a, b) => T.MathUtils.smoothstep(t, a, b)
      const u = clamp((t - 1.85) / 2.52, 0, 1)
      const z = 3 + 2.71 * ease(0.34, 1.96) + 4.28 * u + 2.19 * ease(4.34, 5.76)
      pos.set(0, 1.61 - 2.7 * u + 0.019 * Math.sin(u * Math.PI * 30), z)
      cam.rotation.set(-0.13 - 0.41 * ease(0.69, 1.87) + 0.36 * ease(3.45, 4.5), Math.PI, 0, 'YXZ')
      flat.doors(6.4 - t)
      if (Math.floor(u * 15) > step) foley('shoe' + (++step % 4))
      render(flat.scene, cam)
      if (t >= 5.72) outside()
      return
    }
    if (phase === 'stairs') {
      const ease = (start, end) => T.MathUtils.smoothstep(t, start, end)
      const u = clamp((t - 1.3) / 2.53, 0, 1)
      const z = 12.66 - 2.64 * ease(0.25, 1.52) - 4.27 * u - 2.83 * ease(4.12, 6.12)
      pos.set(0, 1.61 - 2.7 * (1 - u) + 0.019 * Math.sin(u * Math.PI * 30), z)
      cam.rotation.set(-0.11 + 0.34 * ease(0.52, 1.71) - 0.26 * ease(2.8, 3.91) - 0.085 * ease(4.5, 6), 0, 0)
      flat.doors(t)
      if (Math.floor(u * 15) > step) foley('shoe' + (++step % 4))
      if (t >= 3.74 && step === 15) {
        step++
        fx('latch')
      }
      render(flat.scene, cam)
      if (t >= 6.4) arrive()
      return
    }
    if (phase === 'walk') {
      const x = Number(!!keys.KeyD) - Number(!!keys.KeyA) + joy[0]
      const z = Number(!!(keys.KeyS || keys.ArrowDown)) - Number(!!(keys.KeyW || keys.ArrowUp)) + joy[1]
      const amount = $('thermostat').open ? 0 : (dt * 2) / Math.max(1, Math.hypot(x, z))
      const old = pos.clone()
      space.move(
        pos,
        (x * Math.cos(yaw) + z * Math.sin(yaw)) * amount,
        (z * Math.cos(yaw) - x * Math.sin(yaw)) * amount,
      )
      step += pos.distanceTo(old)
      if (step > 0.65) {
        step = 0
        foley('shoe' + (Math.floor(t * 3) % 4))
      }
      pos.y = 1.61
      cam.rotation.set(pitch, yaw, 0, 'YXZ')
      focus = target(yaw, pitch)
      ready = !!focus
      $('goDown').disabled = focus?.name === 'Front door'
      $('cook').hidden = !ready
      const action = focus?.label?.() || (food ? (food === 'Drink' ? 'Drink' : 'Eat meal') : 'Cook')
      if ($('cook').textContent !== action) $('cook').textContent = action
      const room =
        pos.z > 4.09
          ? pos.x < 0
            ? 'Children’s room'
            : 'Laundry room'
          : pos.z < -0.61
            ? pos.x < -2.37
              ? 'Bedroom'
              : pos.x > 3.34
                ? 'WC'
                : 'Kitchen'
            : pos.x > 1.14
              ? 'Living room'
              : pos.x < -1.12
                ? 'Dining room'
                : 'Hall'
      const tip = focus?.name === 'Hob' ? food || pantry.length + ' in cupboard' : focus?.name || room
      if ($('flatTip').textContent !== tip) $('flatTip').textContent = tip
    } else {
      $('goDown').disabled = true
      $('cook').hidden = true
      $('flatTip').textContent = food + ' · ' + Math.floor(Math.min(1, t / 3.6) * 100) + '%'
      const hold = pos.clone()
      pos.set(0.04, 1.65, -2.77)
      cam.lookAt(0.13, 1.025, -3.55)
      draw(food, t)
      render(flat.scene, cam)
      pos.copy(hold)
      if (t >= 3.6) {
        phase = 'walk'
        fx('ok')
      }
      return
    }
    render(flat.scene, cam)
  }
  const api = {
    enter,
    leave,
    offer,
    frame,
    kitchen,
    light,
    get active() {
      return phase !== 'street'
    },
    get prompt() {
      return !entry.hidden
    },
    get ready() {
      return ready
    },
  }
  return api
}
