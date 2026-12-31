import * as T from 'three'
import { apartmentModel } from './apartmentModel.js'
import { findPath } from './storemap.js'
import { WalkingSpace } from './collision.js'
import { foley, fx } from './sound.js'
import { climb, FOOT, HEAD, STAIR, STOREY } from './spiral.js'

const $ = (id) => document.getElementById(id)
const clamp = T.MathUtils.clamp

// Everything on the shelves that belongs under the sink, in the bathroom or on the doormat.
const household =
  /washes|dettol|ariel|surf |comfort |washing up|cleaner|bin bags|tablets|scourers|tissue|kitchen towel|shampoo|conditioner|shower|hand wash|toothpaste|plasters|listerine|colgate|pantene|radox|nivea|dove |method |laundry|cat food|cat complete|dog |morning post|garden days|good kitchen|london homes|puzzle|birthday|thank you|tulips|roses|sunflowers|reusable bag/i
export const edible = (name) => !household.test(name)
export function dishFor(name) {
  if (
    /hot chocolate|cocoa$/i.test(name) ||
    (!/chocolate|cakes|aero|mints|excellence|soup|beanz|pops|wine gums/i.test(name) &&
      /espresso|earl grey|lady grey|english breakfast|330ml|850ml|\bcola\b|juice|eager |cawston |rubicon |robinsons|ribena|coffee|nescaf|kenco|nesquik|pg tips|\btea\b|twinings|peppermint|\bdrink|\bwater\b|milk$|cocoa|claret|sauvignon|red wine|champagne|\bgin\b|whisky/i.test(
        name,
      ))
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
  const add = (geometry, material, parent = pan) => {
    const mesh = new T.Mesh(geometry, material)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  const steel = new T.MeshStandardMaterial({ color: 0xc9c8c4, metalness: 0.92, roughness: 0.27 })
  const enamel = new T.MeshStandardMaterial({ color: 0x24272a, metalness: 0.35, roughness: 0.36 })
  const coating = new T.MeshStandardMaterial({ color: 0x1b1b1c, metalness: 0.15, roughness: 0.47 })
  const grip = new T.MeshStandardMaterial({ color: 0x17181a, roughness: 0.62 })
  const turned = (points) => new T.LatheGeometry(points.map(([x, y]) => new T.Vector2(x, y)), 56)
  // A 28 cm frying pan: steel disc underneath, flared wall, rolled lip and a coated well.
  add(turned([[0, 0.006], [0.104, 0.006], [0.107, 0.008], [0.107, 0.013]]), steel)
  add(turned([[0.106, 0.012], [0.114, 0.015], [0.122, 0.022], [0.13, 0.036], [0.139, 0.054], [0.1425, 0.056]]), enamel)
  add(turned([[0.1425, 0.056], [0.1432, 0.0575], [0.1425, 0.059], [0.1405, 0.0595], [0.139, 0.058]]), steel)
  add(turned([[0.139, 0.058], [0.128, 0.037], [0.12, 0.025], [0.112, 0.019], [0.1, 0.0175], [0, 0.0175]]), coating)
  // The handle rises gently away from the hob, waisted in the middle, with a hanging eye.
  const handle = new T.Group()
  handle.position.set(0.137, 0.046, 0)
  handle.rotation.set(0, 0.42, 0.17)
  pan.add(handle)
  const sweep = (rings, material) => {
    const g = new T.CylinderGeometry(1, 1, 1, 20, rings.length - 1).rotateZ(-Math.PI / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const [x, y, w, h] = rings[Math.round((p.getX(i) + 0.5) * (rings.length - 1))]
      p.setXYZ(i, x, y + p.getY(i) * h, p.getZ(i) * w)
    }
    g.computeVertexNormals()
    return add(g, material, handle)
  }
  sweep([[-0.006, 0, 0.021, 0.0035], [0.012, 0.001, 0.015, 0.004], [0.04, 0.003, 0.0105, 0.0055]], steel)
  sweep([[0.034, 0.003, 0.0118, 0.0075], [0.04, 0.003, 0.0126, 0.0085], [0.085, 0.004, 0.0112, 0.0082], [0.135, 0.004, 0.0128, 0.0088], [0.172, 0.003, 0.0138, 0.0084], [0.186, 0.002, 0.012, 0.007], [0.191, 0.002, 0.006, 0.004]], grip)
  const eye = add(new T.TorusGeometry(0.0062, 0.0016, 8, 20).rotateX(Math.PI / 2), steel, handle)
  eye.position.set(0.176, 0.0112, 0)
  for (const side of [-1, 1]) {
    const rivet = add(new T.SphereGeometry(0.0034, 10, 8), steel)
    rivet.position.set(0.1305, 0.045, -0.054 + side * 0.009)
  }
  const heat = add(new T.CylinderGeometry(0.118, 0.118, 0.003, 48), new T.MeshStandardMaterial({ color: 0x251c1b }))
  heat.position.y = 0.0025
  // A stoneware mug.
  const cup = new T.Group()
  cup.position.set(0.58, 0, 0)
  pan.add(cup)
  const glaze = new T.MeshStandardMaterial({ color: 0xb7cfcc, roughness: 0.3, side: T.DoubleSide })
  add(turned([[0, 0.006], [0.031, 0.006], [0.034, 0.008], [0.04, 0.016], [0.0415, 0.03], [0.0415, 0.092], [0.0405, 0.0945], [0.0385, 0.092], [0.038, 0.03], [0.034, 0.014], [0, 0.013]]), glaze, cup)
  const ear = add(new T.TorusGeometry(0.024, 0.0052, 10, 24, Math.PI * 1.08), glaze, cup)
  ear.position.set(0.0395, 0.053, 0)
  ear.rotation.z = -Math.PI * 0.54
  const drink = add(new T.CylinderGeometry(0.0384, 0.0384, 0.002, 32), new T.MeshStandardMaterial({ color: 0x703c26, roughness: 0.15 }), cup)
  drink.position.y = 0.082
  const geometry = new T.SphereGeometry(1, 9, 7)
  const shapes = {
    'Pasta marinara': new T.CylinderGeometry(0.42, 0.42, 2.2, 10).rotateZ(Math.PI / 2),
    'Garden rice': geometry,
  }
  const food = new T.InstancedMesh(geometry, new T.MeshStandardMaterial({ roughness: 0.5 }), 70)
  food.castShadow = true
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
    food.geometry = shapes[dish] || geometry
    for (let i = 0; i < 70; i++) {
      const r = 0.0128 * Math.sqrt(i),
        a = i * 2.4
      mat(
        i,
        food,
        r * Math.cos(a),
        0.029 + 0.006 * Math.sin(i * 12 + t * 3),
        r * Math.sin(a),
        0.019,
        0.011,
        0.012,
      )
      food.setColorAt(i, new T.Color(palette[i % palette.length]))
    }
    food.instanceMatrix.needsUpdate = food.instanceColor.needsUpdate = true
    for (let i = 0; i < 13; i++) {
      const v = (i / 13 + t * 0.64) % 1
      mat(i, steam, 0.08 * Math.sin(i + v), 0.075 + v * 0.34, 0.075 * Math.cos(i), 0.027, 0.046, 0.026)
    }
    steam.instanceMatrix.needsUpdate = true
  }
}

export function apartment(texture, finishes, avatar, trees, streetView, sash, warm) {
  const pantry = []
  let visited = false
  const cam = new T.PerspectiveCamera(68, 1, 0.02, 85)
  const entry = $('enterFlat'),
    bar = $('flatBar'),
    menu = $('pantry')
  let flat,
    space,
    spaces,
    draw,
    phase = 'street',
    t = 0,
    food = '',
    step = 0,
    ready = false,
    level = 0,
    ride = null
  const pos = cam.position
  let focus = null,
    path = []
  const lightButton = $('flatLight')
  // What the hand moves decides what is heard.
  const touch = (name, label) => {
    const opens = !/^(Close|Shut|Switch off)/i.test(label)
    if (name === 'Stairs' || name === 'Front door') return ''
    if (name === 'Fridge') return 'fridge'
    if (/door$/i.test(label)) return opens ? 'doorOpen' : 'doorShut'
    if (/cupboard|wardrobe|drawer|cabinet|window/i.test(name)) return opens ? 'drawerOpen' : 'drawerShut'
    return opens ? 'switchOn' : 'switchOff'
  }
  function light() {
    if (phase !== 'walk') return
    flat.toggleLights()
    fx(flat.lightsOn ? 'switchOn' : 'switchOff')
    lightButton.setAttribute('aria-pressed', String(flat.lightsOn))
  }
  lightButton.onclick = light
  function target(yaw, pitch) {
    let best = null,
      score = Infinity
    function consider(item) {
      if ((item.level || 0) !== level) return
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
          flat.walls[level].some(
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
    consider({ name: 'Stairs', label: () => (level ? 'Go downstairs' : 'Go upstairs'), x: STAIR.x, z: STAIR.z, range: 1.95, level, run: () => take(1 - level) })
    consider({ name: 'Front door', label: () => 'Go outside', x: 0, z: 4, range: 1.68, run: leave })
    consider({ name: 'Hob', x: 0, z: -3.55, range: 1.94 })
    return best
  }
  // The flat is large. Build it while the player is still on the way to the door.
  let coming = null,
    hurry = false
  function prepare(now = false) {
    hurry ||= now
    return (coming ??= (async () => {
      build()
      settle(0)
      setHour()
      try {
        await warm(flat.scene, cam, () => hurry)
      } catch (error) {
        // The first frame then does this work itself.
        console.warn(error)
      }
      built = true
    })())
  }
  let built = false
  const setHour = () => flat.setHour(Number($('hourSlider').value) / 60)
  function offer(p, parked, available) {
    const range = Math.hypot(p.x + 5.75, p.z - 53.53),
      door = range < 1.98
    if (parked || (available && range < 34)) prepare()
    entry.hidden = !(parked || (available && door))
    document.body.classList.toggle('byHome', !entry.hidden)
  }
  function build() {
    flat = apartmentModel(texture, finishes, avatar, trees, sash)
    spaces = flat.walls.map((walls, i) => {
      const next = new WalkingSpace(walls)
      next.post(flat.posts[i].x, flat.posts[i].z, flat.posts[i].r)
      return next
    })
    space = spaces[0]

    draw = cookware(flat.scene)
    flat.cover()
  }
  function enter(items) {
    settle(0)
    setHour()
    pantry.push(...items.filter(edible))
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
    fx('doorOpen')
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
    fx('doorShut')
  }
  $('skipEntry').onclick = () => (phase === 'stairs' ? arrive() : outside())
  function kitchen() {
    if (phase === 'stairs') return arrive()
    if (phase === 'return' || phase === 'down') return outside()
    if (phase !== 'walk' || !ready) return
    if (focus?.run) {
      const sound = touch(focus.name, focus.label?.() || '')
      focus.run(pos)
      lightButton.setAttribute('aria-pressed', String(flat.lightsOn))
      if (sound) fx(sound)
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
  function settle(next) {
    level = next
    space = spaces[level]
    flat.show(level)
  }
  // Walk up or down the spiral. Afterwards the player carries on from the last step.
  function take(next, after) {
    const [from, to] = next ? [FOOT, HEAD] : [HEAD, FOOT]
    ride = { next, from, to, after, start: pos.clone(), yaw: cam.rotation.y, pitch: cam.rotation.x, eye: {} }
    flat.show(2)
    phase = 'spiral'
    ready = false
    t = step = 0
  }
  function spiralStep(dt) {
    const ease = T.MathUtils.smoothstep
    const walk = Math.hypot(ride.start.x - ride.from.x, ride.start.z - ride.from.z) / 1.7
    const t1 = Math.max(0.35, walk),
      t2 = t1 + 0.5,
      t3 = t2 + 5.4,
      t4 = t3 + 0.55
    const k = clamp((t - t2) / (t3 - t2), 0, 1),
      along = ride.next ? k : 1 - k
    const eye = climb(along, ride.eye)
    const floor = (v) => 1.61 + STOREY * v
    if (t < t1) {
      const u = ease(t, 0, t1)
      pos.set(T.MathUtils.lerp(ride.start.x, ride.from.x, u), floor(1 - ride.next), T.MathUtils.lerp(ride.start.z, ride.from.z, u))
    } else {
      const u = t < t2 ? (t - t1) / (t2 - t1) : t > t3 ? 1 - (t - t3) / (t4 - t3) : 1
      const edge = t < t2 ? ride.from : ride.to
      pos.set(T.MathUtils.lerp(edge.x, eye.x, clamp(u, 0, 1)), eye.y + 0.012 * Math.sin(k * Math.PI * 32), T.MathUtils.lerp(edge.z, eye.z, clamp(u, 0, 1)))
    }
    // Look where the steps lead, then hand the view back facing the room.
    let aim = eye.yaw + (ride.next ? 0 : Math.PI)
    if (t > t3) aim = ride.next ? -Math.PI : -Math.PI / 2
    const delta = aim - cam.rotation.y
    const turn = Math.atan2(Math.sin(delta), Math.cos(delta))
    cam.rotation.set(
      T.MathUtils.damp(cam.rotation.x, t > t3 ? 0 : ride.next ? 0.1 : -0.42, 4, dt),
      cam.rotation.y + turn * (1 - Math.exp(-dt * 7)),
      0,
      'YXZ',
    )
    if (Math.floor(k * 16) > step) foley('shoe' + (++step % 4))
    if (t < t4) return
    settle(ride.next)
    pos.set(ride.to.x, floor(level), ride.to.z)
    phase = 'walk'
    t = step = 0
    api.turn?.(cam.rotation.y, cam.rotation.x)
    const { after } = ride
    ride = null
    after?.()
  }
  function leave() {
    if (phase !== 'walk') return
    if (level) return take(0, leave)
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
    if (phase === 'spiral') {
      $('cook').hidden = true
      $('goDown').disabled = true
      spiralStep(dt)
      render(flat.scene, cam)
      return
    }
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
        fx('doorOpen')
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
        fx('doorOpen')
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
      pos.y = 1.61 + level * STOREY
      cam.rotation.set(pitch, yaw, 0, 'YXZ')
      focus = target(yaw, pitch)
      ready = !!focus
      $('goDown').disabled = focus?.name === 'Front door'
      $('cook').hidden = !ready
      const action = focus?.label?.() || (food ? (food === 'Drink' ? 'Drink' : 'Eat meal') : 'Cook')
      if ($('cook').textContent !== action) $('cook').textContent = action
      const room = level
        ? pos.z > 4.09
          ? 'Children’s room'
          : pos.x > 5.09
          ? 'Balcony'
          : pos.x > 1.3
            ? 'Main bedroom'
            : pos.z > -0.45
              ? 'Landing'
              : pos.x > -1.9
                ? 'Dressing room'
                : 'Study'
        : pos.z > 4.09
          ? pos.x < 0
            ? 'Library'
            : 'Laundry room'
          : pos.z < -0.61
            ? pos.x < -2.37
              ? 'Guest bedroom'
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
    prepare,
    get built() {
      return built
    },
    leave,
    offer,
    frame,
    kitchen,
    light,
    // For checks: shows one floor (0 or 1) or both (2).
    show: (which) => flat.show(which),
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
