import { keep } from './release.js'
import { climate, weather } from './seasons.js'

const comfort = 21
const limit = (t) => Math.min(28, Math.max(15, t))

// Accelerated thermal response. With the relay off the flat tends towards outdoor
// conditions, with a small contribution from occupants and neighbouring flats.
export function heatStep(room, target, heating, dt, sky = climate.value, wet = weather.value) {
  const outside = [7, 15, 9, 1][sky.w] + sky.x * 8 - wet.x * 3 - wet.y * 7
  const passive = outside + 2
  if (room >= target) heating = false
  else if (room <= target - 0.3) heating = true
  const equilibrium = passive + (heating ? 40 : 0)
  const next = room + (equilibrium - room) * -Math.expm1(-dt / 115)
  if (heating && next >= target) return { room: target, heating: false }
  return { room: next, heating }
}

export function thermostat({ box, soft, texture, flat, put, action, motions }) {
  let room = 19.5,
    target = comfort,
    heating = true,
    previous = ''
  // The air conditioning units share this switch.
  const cooling = { on: false }
  const dialog = document.getElementById('thermostat')
  const field = (selector) => dialog.querySelector(selector)
  const minus = field('[data-step="-1"]'),
    plus = field('[data-step="1"]')
  const screen = texture(384, 256, () => {})
  const canvas = keep(screen.map).image,
    ctx = canvas.getContext('2d')
  soft(1.046, 1.52, 1.7, 0.055, 0.192, 0.256, 0xf7f6ee)
  box(1.018, 1.52, 1.7, 0.006, 0.154, 0.222, 0x1a242a)
  put(flat, 1.013, 1.52, 1.7, 0.21, 0.14, 1, screen, -Math.PI / 2)
  function update() {
    const temp = room.toFixed(1) + '°C'
    const key = temp + target + heating + cooling.on
    if (previous === key) return
    previous = key
    const mode = cooling.on ? 'Air conditioning' : heating ? 'Heating' : room > target + 0.15 ? 'Cooling naturally' : 'On standby'
    field('#roomTemp').textContent = temp
    field('#heatMode').textContent = mode
    if (field('output').textContent !== target + '°C') field('output').textContent = target + '°C'
    dialog.dataset.heating = String(heating)
    minus.disabled = target === 15
    plus.disabled = target === 28
    ctx.setTransform(canvas.width / 384, 0, 0, canvas.height / 256, 0, 0)
    ctx.fillStyle = '#14242a'
    ctx.fillRect(0, 0, 384, 256)
    ctx.textAlign = 'center'
    ctx.fillStyle = heating ? '#ffa64d' : '#82ddd6'
    ctx.font = 'bold 27px Inter, sans-serif'
    ctx.fillText(mode.toUpperCase(), 192, 45)
    ctx.fillStyle = 'white'
    ctx.font = 'bold 100px Inter, sans-serif'
    ctx.fillText(temp, 192, 157)
    ctx.fillStyle = '#acc9cd'
    ctx.font = 'bold 32px Inter, sans-serif'
    ctx.fillText('SET  ' + target + '°C', 192, 223)
    screen.map.needsUpdate = true
  }
  function tick(dt) {
    if (cooling.on) {
      // Cold air wins over the boiler, which stays off meanwhile.
      room += (19 - room) * -Math.expm1(-dt / 45)
      heating = false
      return update()
    }
    const state = heatStep(room, target, heating, dt)
    room = state.room
    heating = state.heating
    update()
  }
  function set(t) {
    target = limit(t)
    tick(0)
  }
  minus.onclick = () => set(target - 1)
  plus.onclick = () => set(target + 1)
  field('[data-comfort]').onclick = () => set(comfort)
  dialog.onkeydown = (e) => {
    const delta = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
    if (delta) {
      e.preventDefault()
      e.stopPropagation()
      set(target + delta)
    }
  }
  tick(0)
  motions.push(tick)
  action(
    1.01,
    1.7,
    'Thermostat',
    () => 'Adjust',
    () => dialog.showModal(),
    1.55,
  )
  return cooling
}
