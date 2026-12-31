import { keep } from './release.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { stops } from './busRoute.js'
import { climate } from './seasons.js'

// The double-sided flag shared by every stop on the route.
export function stopFlag(texture, name, towards) {
  return texture(384, 640, (c, w, h) => {
    c.fillStyle = '#fbfaf5'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#cb1735'
    c.lineWidth = 41
    c.beginPath()
    c.arc(192, 164, 117, 0, Math.PI * 2)
    c.stroke()
    c.fillStyle = '#cb1735'
    c.fillRect(17, 126, 350, 76)
    c.fillStyle = '#172633'
    c.fillRect(0, 332, w, 119)
    c.fillStyle = 'white'
    c.textAlign = 'center'
    c.font = '800 48px Inter'
    c.fillText('BUS STOP', 192, 181)
    c.font = '700 41px Inter'
    c.fillText(name, 192, 407, 352)
    c.fillStyle = '#172633'
    c.font = '800 104px Inter'
    c.fillText('14', 192, 569)
    c.font = '600 26px Inter'
    c.fillText('Towards ' + towards, 192, 613)
    // A faint sheen and grime from the brackets stop the enamel looking printed.
    const g = c.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#ffffff30')
    g.addColorStop(0.5, '#00000000')
    g.addColorStop(1, '#0000001c')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })
}

export function hansShelter({ box, cyl, solid, form, plane, texture, contact, light, windows }) {
  const stop = stops.find((s) => s.name === 'Hans Crescent')
  const onward = stops.slice(stop.index).concat(stops.slice(0, stop.index))
  const steel = 0x40464b,
    dark = 0x23292e,
    red = 0xc01b32,
    silver = 0xa4adb0
  const face = (x, y, z, w, h, m) => form(plane, x, y, z, w, h, 1, m, Math.PI)
  const glass = windows.displayGlass.clone()
  Object.assign(glass.uniforms, windows.displayGlass.uniforms)
  glass.side = T.DoubleSide
  const roofGlass = new T.MeshLambertMaterial({ color: 0xbfd0d2, transparent: true, opacity: 0.42, depthWrite: false })
  const strip = light(0xfff1ce)
  // The walking line runs along z=52.27. Keep the front and the boarding end open.
  for (const x of [5, 9]) {
    for (const z of [52.89, 53.8]) {
      // Round steel posts on bolted base plates, with a collar at the paving.
      cyl(x, 1.22, z, 0.084, 2.44, steel)
      cyl(x, 0.17, z, 0.118, 0.11, dark)
      box(x, 0.118, z, 0.2, 0.018, 0.2, silver)
      for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(x + a * 0.072, 0.134, z + b * 0.072, 0.022, 0.018, dark)
      for (const y of [0.32, 1.04, 2.18]) box(x, y, z, 0.05, 0.05, 0.12, silver)
      contact(x, 0.111, z, 0.42, 0.36)
    }
    solid(x, 53.345, 0.09, 1, 2.48)
    form(plane, x, 1.22, 53.345, 0.84, 1.99, 1, glass, Math.PI / 2)
    for (const y of [0.203, 2.246]) box(x, y, 53.345, 0.055, 0.054, 0.91, dark)
    for (let i = 0; i < 7; i++)
      for (const y of [1.03, 1.48]) box(x, y, 53 + i * 0.113, 0.018, 0.031, 0.065, 0xf6f3de)
  }
  for (const x of [5.5, 6.5, 7.5, 8.5]) {
    face(x, 1.226, 53.8, 0.96, 2.04, glass)
    for (let i = 0; i < 8; i++) box(x - 0.42 + i * 0.12, 1.48, 53.788, 0.065, 0.032, 0.009, 0xf6f3de)
  }
  for (const x of [6, 7, 8]) box(x, 1.22, 53.8, 0.038, 2.44, 0.062, steel)
  for (const y of [0.206, 1.03, 2.244]) box(7, y, 53.8, 4, 0.052, 0.058, steel)
  solid(7, 53.8, 4.085, 0.12, 2.48)
  // A slatted hardwood bench on cast brackets, with armrests between the places.
  const slat = new RoundedBoxGeometry(2.86, 0.03, 0.074, 2, 0.011)
  const oak = new T.MeshStandardMaterial({ map: windows.oak, color: new T.Color(2.1, 1.75, 1.4), roughness: 0.62 })
  for (let i = 0; i < 5; i++) form(slat, 6.46, 0.505 - i * 0.004, 53.33 + i * 0.086, 1, 1, 1, oak)
  for (let i = 0; i < 3; i++) form(slat, 6.46, 0.685 + i * 0.098, 53.695 + i * 0.014, 1, 1, 1, oak, 0, 0, -1.42)
  for (const x of [5.17, 6.03, 6.89, 7.75]) {
    box(x, 0.468, 53.505, 0.05, 0.036, 0.43, steel)
    box(x, 0.7, 53.735, 0.05, 0.5, 0.036, steel, 0, 0, 0.14)
    box(x, 0.35, 53.655, 0.05, 0.05, 0.34, steel, 0, 0, -0.78)
    box(x, 0.6, 53.33, 0.034, 0.21, 0.034, steel)
    box(x, 0.71, 53.47, 0.052, 0.026, 0.33, dark)
  }
  solid(6.46, 53.5, 2.87, 0.47, 0.94)
  contact(6.46, 0.111, 53.5, 3.96, 1.28)
  // The roof is a slim steel frame with shallow arched glazing and a red enamel edge.
  const vault = new T.CylinderGeometry(3.1, 3.1, 1, 14, 1, true, -0.252, 0.504).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2)
  vault.translate(0, -3.1, 0)
  for (let i = 0; i < 4; i++) form(vault, 5.5 + i, 2.66, 53.32, 0.965, 1, 1, roofGlass)
  for (let i = 0; i <= 4; i++) form(vault, 5 + i, 2.668, 53.32, 0.052, 1, 1, new T.MeshLambertMaterial({ color: steel, side: T.DoubleSide }))
  for (const s of [-1, 1]) {
    box(7, 2.553, 53.32 + s * 0.775, 4.14, 0.115, 0.052, red)
    box(7, 2.484, 53.32 + s * 0.765, 4.1, 0.03, 0.07, silver)
    box(7 + s * 2.06, 2.55, 53.32, 0.045, 0.1, 1.53, red)
  }
  // Rainwater runs to a gutter along the back and down one post.
  box(7, 2.5, 54.12, 4.06, 0.05, 0.075, dark)
  for (const x of [5, 7, 9]) box(x, 2.42, 53.32, 0.05, 0.075, 1.5, steel)
  // Litter bin beside the closed end.
  cyl(9.42, 0.53, 53.3, 0.42, 0.82, dark)
  cyl(9.42, 0.965, 53.3, 0.455, 0.07, steel)
  cyl(9.42, 1.003, 53.3, 0.27, 0.012, 0x0b0d0f)
  cyl(9.42, 0.85, 53.3, 0.432, 0.035, silver)
  solid(9.42, 53.3, 0.44, 0.44, 1.05)
  contact(9.42, 0.111, 53.3, 0.9, 0.9)
  for (const z of [53.08, 53.58]) box(7, 2.347, z, 3.82, 0.022, 0.057, strip)
  box(7, 2.226, 52.81, 4.08, 0.377, 0.114, dark)
  const header = texture(1024, 156, (c, w, h) => {
    c.fillStyle = '#172633'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#cd1832'
    c.fillRect(0, 0, 144, h)
    c.fillStyle = 'white'
    c.font = '800 85px Inter'
    c.fillText('14', 20, 110)
    c.font = '670 87px Inter'
    c.fillText(stop.name, 182, 110, 810)
  })
  face(7.81, 2.228, 52.747, 2.31, 0.347, header)
  // Route diagram in a glazed case, facing the crossing.
  box(8.49, 1.232, 53.727, 0.82, 1.45, 0.104, steel)
  solid(8.49, 53.727, 0.82, 0.104, 1.96)
  const map = texture(480, 864, (c, w, h) => {
    c.fillStyle = '#faf8ef'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#172633'
    c.fillRect(0, 0, w, 145)
    c.fillStyle = 'white'
    c.font = '750 46px Inter'
    c.fillText('Hans Crescent', 23, 65, 434)
    c.font = '500 26px Inter'
    c.fillText('Towards ' + onward[1].name, 24, 110)
    c.fillStyle = '#c51932'
    c.fillRect(23, 178, 102, 70)
    c.fillStyle = 'white'
    c.font = '800 46px Inter'
    c.fillText('14', 47, 230)
    c.fillStyle = '#172633'
    c.font = '700 31px Inter'
    c.fillText('Knightsbridge', 146, 225)
    c.fillStyle = '#c51932'
    c.fillRect(68, 316, 12, 297)
    onward.forEach((s, i) => {
      const y = 316 + 99 * i
      c.beginPath()
      c.arc(74, y, 15, 0, Math.PI * 2)
      c.fillStyle = i ? 'white' : '#c51932'
      c.fill()
      c.strokeStyle = '#c51932'
      c.lineWidth = 7
      c.stroke()
      c.fillStyle = i ? '#172633' : '#c51932'
      c.font = '650 33px Inter'
      c.fillText(s.name, 118, y + 11, 325)
    })
    c.fillStyle = '#e4e9e9'
    c.fillRect(0, 690, w, 174)
    c.fillStyle = '#172633'
    c.font = '700 31px Inter'
    c.fillText('Board at the front', 28, 752)
    c.font = '500 24px Inter'
    c.fillText('Ring the bell to request a stop', 28, 807, 421)
  })
  face(8.49, 1.23, 53.666, 0.762, 1.373, map)
  box(8.49, 1.972, 53.7, 0.84, 0.03, 0.13, silver)
  // Keep the stop flag below the tree canopy, beside the open end.
  const pole = 4.36
  cyl(pole, 1.625, 53.02, 0.081, 3.25, steel)
  cyl(pole, 0.201, 53.02, 0.133, 0.4, dark)
  solid(pole, 53.02, 0.14, 0.14, 3.4)
  box(pole, 2.75, 53.02, 0.795, 1.274, 0.1, dark)
  const flag = stopFlag(texture, stop.name, onward[1].name)
  face(pole, 2.75, 52.966, 0.762, 1.24, flag)
  form(plane, pole, 2.75, 53.074, 0.762, 1.24, 1, flag)
  // Bay markings face approaching traffic, clear of the zebra to the west.
  const yellow = 0xe8b747
  box(6.84, 0.02, 51.84, 12.4, 0.006, 0.13, yellow)
  for (let i = 0; i < 12; i++) box(1.34 + i, 0.02, 48.97, 0.55, 0.006, 0.096, yellow)
  for (const x of [0.68, 13]) for (let j = 0; j < 3; j++) box(x, 0.02, 49.24 + j, 0.095, 0.006, 0.55, yellow)
  const paint = texture(384, 768, (c, w, h) => {
    c.fillStyle = '#e8b747'
    c.textAlign = 'center'
    c.scale(1, 2.46)
    c.font = '750 136px Inter'
    c.fillText('BUS', 192, 133, 343)
    c.fillText('STOP', 192, 288, 343)
  })
  const marking = new T.MeshLambertMaterial({ map: paint.map, alphaTest: 0.45 })
  form(plane, 6.84, 0.024, 50.39, 1.94, 3.82, 1, marking, 0, Math.PI / 2, -Math.PI / 2)
  const led = texture(640, 128, () => {})
  keep(led.map)
  face(5.808, 2.228, 52.747, 1.59, 0.317, led)
  const lightPool = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#ffe4ad')
    g.addColorStop(1, '#ffe4ad00')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  lightPool.blending = T.AdditiveBlending
  lightPool.depthWrite = false
  lightPool.alphaTest = 0
  form(plane, 7, 0.117, 52.96, 5.4, 1.96, 1, lightPool, 0, 0, -Math.PI / 2)
  let last
  return (route, p) => {
    lightPool.opacity = 0.54 * (1 - climate.value.x)
    if (last && Math.hypot(p.x - 7, p.z - 53) > 34) return
    const eta = route.estimate(stop)
    const status = eta === 0 ? (route.open ? 'Boarding' : 'At stop') : eta < 5 ? 'Due' : eta + 's'
    if (status === last) return
    last = status
    const c = led.map.image.getContext('2d')
    c.fillStyle = '#0c1013'
    c.fillRect(0, 0, 640, 128)
    c.fillStyle = '#ffba4e'
    c.font = '650 59px Inter'
    c.textAlign = 'left'
    c.fillText(onward[1].name, 18, 85, 340)
    c.textAlign = 'right'
    c.fillText(status, 620, 85, 230)
    led.map.needsUpdate = true
  }
}
