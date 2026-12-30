import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { stops } from './busRoute.js'
import { climate } from './seasons.js'

export function hansShelter({ box, cyl, solid, form, plane, texture, contact, light }) {
  const stop = stops.find((s) => s.name === 'Hans Crescent')
  const onward = stops.slice(stop.index).concat(stops.slice(0, stop.index))
  const steel = 0x40464b,
    dark = 0x23292e,
    red = 0xc01b32,
    silver = 0xa4adb0
  const face = (x, y, z, w, h, m) => form(plane, x, y, z, w, h, 1, m, Math.PI)
  const glass = new T.MeshBasicMaterial({
    color: 0x8bbdc5,
    transparent: true,
    opacity: 0.23,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const strip = light(0xfff1ce)
  // The walking line runs along z=52.27. Keep the front and the boarding end open.
  for (const x of [5, 9]) {
    for (const z of [52.89, 53.8]) {
      box(x, 1.22, z, 0.077, 2.44, 0.077, steel)
      box(x, 0.12, z, 0.106, 0.24, 0.106, dark)
      box(x, 0.13, z, 0.17, 0.054, 0.17, silver)
      for (const y of [0.32, 1.04, 1.54, 2.18]) box(x, y, z, 0.085, 0.055, 0.085, silver)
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
  // Cantilever seats with individual pans, steel brackets and dividers.
  box(6.46, 0.395, 53.52, 2.86, 0.081, 0.078, steel)
  const seat = new RoundedBoxGeometry(0.53, 0.086, 0.404, 2, 0.033)
  for (let i = 0; i < 5; i++) {
    const x = 5.34 + 0.56 * i
    form(seat, x, 0.485, 53.495, 1, 1, 1, red)
    form(seat, x, 0.786, 53.674, 1, 1, 0.62, red, 0, 0, -1.48)
    box(x, 0.306, 53.693, 0.058, 0.43, 0.055, steel)
    box(x, 0.294, 53.55, 0.055, 0.056, 0.446, steel, 0, 0, -0.65)
  }
  for (const x of [5.065, 6.74, 7.865]) {
    box(x, 0.56, 53.51, 0.042, 0.32, 0.043, steel)
    box(x, 0.71, 53.51, 0.052, 0.042, 0.31, dark)
  }
  solid(6.46, 53.5, 2.87, 0.47, 0.94)
  contact(6.46, 0.111, 53.5, 3.96, 1.28)
  box(7, 2.468, 53.32, 4.42, 0.128, 1.51, dark)
  box(7, 2.558, 53.32, 4.5, 0.15, 1.57, red)
  box(7, 2.648, 53.32, 4.38, 0.038, 1.46, silver)
  for (const x of [5.15, 6.1, 7, 7.9, 8.85]) box(x, 2.38, 53.32, 0.052, 0.062, 1.41, steel)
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
  // Keep the stop flag below the tree canopy, beside the open end.
  const pole = 4.36
  cyl(pole, 1.625, 53.02, 0.081, 3.25, steel)
  cyl(pole, 0.201, 53.02, 0.133, 0.4, dark)
  solid(pole, 53.02, 0.14, 0.14, 3.4)
  box(pole, 2.75, 53.02, 0.795, 1.274, 0.074, dark)
  const flag = texture(384, 640, (c, w, h) => {
    c.fillStyle = 'white'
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
    c.fillText(stop.name, 192, 407, 352)
    c.fillStyle = '#172633'
    c.font = '800 104px Inter'
    c.fillText('14', 192, 569)
    c.font = '600 26px Inter'
    c.fillText('Towards ' + onward[1].name, 192, 613)
  })
  face(pole, 2.75, 52.978, 0.762, 1.24, flag)
  form(plane, pole, 2.75, 53.062, 0.762, 1.24, 1, flag)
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
