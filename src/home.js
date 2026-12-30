import * as T from 'three'
import { apartmentModel } from './apartmentModel.js'
import { WalkingSpace } from './collision.js'
import { foley, fx } from './sound.js'

const $ = (id) => document.getElementById(id)
const clamp = T.MathUtils.clamp

function stairwell(texture) {
  const scene = new T.Scene()
  const box = (x, y, z, w, h, d, color) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color }))
    m.position.set(x, y, z)
    scene.add(m)
    return m
  }
  scene.background = new T.Color(0xfff4df)
  box(0, 6.2, -0.54, 2.2, 0.1, 7, 0xfff4df)
  scene.add(new T.HemisphereLight(0xfff5db, 0xd3b795, 1.3))
  for (const z of [1, -2]) {
    const lamp = new T.PointLight(0xffdc99, 11, 6)
    lamp.position.set(0.26, z === 1 ? 2.99 : 5, z)
    scene.add(lamp)
  }
  for (let i = 0; i < 16; i++) {
    const y = i * 0.18,
      z = 2 - i * 0.281
    box(0, y - 0.1, z, 2, 0.2, 0.283, 0x6e432a)
    box(0, y - 0.077, z, 1.14, 0.18, 0.3, 0x364d50)
    for (const s of [-1, 1]) {
      box(s * 0.5, y + 0.013, z, 0.027, 0.008, 0.28, 0xcaa869)
      box(s * 0.88, y + 0.48, z, 0.03, 0.96, 0.03, 0x343633)
    }
  }
  for (const s of [-1, 1]) {
    box(s * 1.06, 2.8, -0.54, 0.12, 7, 7, 0xf3e4ca)
    box(s * 0.88, 2.34, -0.1, 0.068, 0.07, 5.35, 0x734324).rotation.x = 0.57
  }
  box(0, 2.66, -3.1, 2, 0.1, 1.6, 0x905f3f)
  box(0, 3, -3.8, 2, 6.6, 0.08, 0xf4e6c6)
  box(0, 3.88, -3.69, 1.18, 2.35, 0.12, 0x174447)
  for (const x of [-0.255, 0.255])
    for (const y of [3.31, 4.44]) box(x, y, -3.61, 0.44, 0.83, 0.053, 0x235454)
  box(0.437, 3.75, -3.53, 0.095, 0.095, 0.09, 0xc49755)
  const plate = new T.Mesh(
    new T.PlaneGeometry(0.29, 0.17),
    texture(256, 144, (c) => {
      c.fillStyle = '#b89755'
      c.fillRect(0, 0, 256, 144)
      c.fillStyle = '#1b2726'
      c.font = 'bold 110px Arial'
      c.fillText('18', 60, 111)
    }),
  )
  plate.position.set(0, 4.36, -3.57)
  scene.add(plate)
  return scene
}

export function dishFor(name) {
  if (/cola|juice|eager |cawston |coffee|tea\b|peppermint|drink|water|milk$|cocoa/i.test(name)) return 'Drink'
  if (/penne|fusilli|spaghetti|pasta|lasagne|barilla|dolmio|sauce/i.test(name)) return 'Pasta marinara'
  if (/chicken|steak|sausage|salmon|tuna|beef|pork/i.test(name)) return 'Herb skillet'
  if (/cheddar|white|rolls|bread|brioche|butter|toast/i.test(name)) return 'Golden toast'
  if (
    /rice|beans|couscous|peas|carrot|spinach|tomato|potato|soup|pepper|broccoli|onion|vegetable/i.test(name)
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

export function apartment(texture) {
  const pantry = []
  let visited = false
  const cam = new T.PerspectiveCamera(68, 1, 0.02, 85)
  const entry = $('enterFlat'),
    bar = $('flatBar'),
    menu = $('pantry')
  let flat,
    stairs,
    space,
    draw,
    phase = 'street',
    t = 0,
    food = '',
    step = 0,
    ready = false
  const pos = cam.position
  function offer(p, parked, available) {
    const door = Math.hypot(p.x + 5.75, p.z - 53.53) < 1.98
    entry.hidden = !(parked || (available && door))
  }
  function enter(items) {
    if (!flat) {
      flat = apartmentModel(texture)
      space = new WalkingSpace(flat.walls)
      stairs = stairwell(texture)
      draw = cookware(flat.scene)
    }
    flat.setHour?.(Number($('hourSlider').value) / 60)
    pantry.push(...items)
    if (!pantry.length && !items.length && !visited) pantry.push('Penne', 'Cherry tomatoes', 'Whole milk')
    visited = true
    entry.hidden = true
    bar.hidden = true
    document.body.classList.add('atFlat')
    $('place').textContent = 'No. 18'
    phase = 'stairs'
    t = step = 0
    ready = false
    fx('busDoors')
  }
  function kitchen() {
    if (phase !== 'walk' || !ready) return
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
    document.body.classList.remove('atFlat')
    phase = 'street'
    bar.hidden = true
    ready = false
    api.exit()
  }
  $('cook').onclick = kitchen
  $('goDown').onclick = leave
  $('shutPantry').onclick = () => menu.close()
  function frame(dt, aspect, yaw, pitch, keys, joy, r) {
    if (menu.open) dt = 0
    t += dt
    if (cam.aspect !== aspect) {
      cam.aspect = aspect
      cam.updateProjectionMatrix()
    }
    if (phase === 'stairs') {
      const u = clamp(t / 2.9, 0, 1)
      pos.set(0, 1.58 + 2.72 * u + 0.026 * Math.sin(u * 100), 2.39 - 5.25 * u)
      cam.rotation.set(-0.16 + 0.42 * Math.sin(u * Math.PI), 0, 0)
      if (Math.floor(u * 16) > step) {
        step++
        foley('shoe' + (step % 4))
      }
      r.render(stairs, cam)
      if (u >= 1) {
        pos.set(0, 1.61, 2.92)
        phase = 'walk'
        t = step = 0
        bar.hidden = false
        $('place').textContent = 'Flat 18'
      }
      return
    }
    if (phase === 'walk') {
      const x = Number(!!keys.KeyD) - Number(!!keys.KeyA) + joy[0]
      const z = Number(!!(keys.KeyS || keys.ArrowDown)) - Number(!!(keys.KeyW || keys.ArrowUp)) + joy[1]
      const amount = (dt * 2) / Math.max(1, Math.hypot(x, z))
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
      ready = Math.hypot(pos.x, pos.z + 3.55) < 1.94
      $('cook').hidden = !ready
      $('cook').textContent = food
        ? (food === 'Drink' ? 'Drink' : 'Eat meal') + ' · E'
        : 'Choose ingredients · E'
      $('flatTip').textContent = ready ? food || pantry.length + ' in cupboard' : 'Walk to the hob'
    } else {
      $('cook').hidden = true
      $('flatTip').textContent = food + ' · ' + Math.floor(Math.min(1, t / 3.6) * 100) + '%'
      const hold = pos.clone()
      pos.set(0.04, 1.65, -2.77)
      cam.lookAt(0.13, 1.025, -3.55)
      draw(food, t)
      r.render(flat.scene, cam)
      pos.copy(hold)
      if (t >= 3.6) {
        phase = 'walk'
        fx('ok')
      }
      return
    }
    r.render(flat.scene, cam)
  }
  const api = {
    enter,
    leave,
    offer,
    frame,
    kitchen,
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
