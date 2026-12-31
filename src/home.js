import * as T from 'three'
import { cookware } from './cookware.js'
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
          ? pos.x < 0
            ? 'Children’s room'
            : 'Bathroom'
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
                ? 'Bathroom'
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
      pos.set(0.03, 1.52, -3.02)
      cam.lookAt(0.07, 0.98, -3.53)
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
