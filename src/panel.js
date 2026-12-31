import { keep } from './release.js'
import * as T from 'three'
import { glyph } from './glyphs.js'
export function roundel(parent, x, y, z, d, front = false) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const p = canvas.getContext('2d')
  function disc(r, c) {
    p.fillStyle = c
    p.beginPath()
    p.arc(128, 128, r, 0, Math.PI * 2)
    p.fill()
  }
  disc(128, '#c7cdd4')
  disc(121, '#08090b')
  disc(85, '#e7eced')
  for (let i of [1, 3]) {
    p.fillStyle = '#167fc7'
    p.beginPath()
    p.moveTo(128, 128)
    p.arc(128, 128, 80, (i * Math.PI) / 2, ((i + 1) * Math.PI) / 2)
    p.fill()
  }
  for (const [i, char] of [...'BMW'].entries()) {
    p.save()
    p.translate(128, 128)
    p.rotate((i - 1) * 0.67)
    p.font = 'bold 34px Inter, sans-serif'
    p.textAlign = 'center'
    p.fillStyle = 'white'
    p.fillText(char, 0, -91)
    p.restore()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const badge = new T.Mesh(new T.CircleGeometry(d / 2, 48), new T.MeshBasicMaterial({ map }))
  badge.position.set(x, y, z)
  if (front) badge.rotation.y = Math.PI
  parent.add(badge)
  return badge
}
export function dashboard(parent) {
  const c = document.createElement('canvas')
  c.width = 1800
  c.height = 350
  const p = c.getContext('2d'),
    map = keep(new T.CanvasTexture(c))
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const plane = new T.PlaneGeometry(1.036, 0.201, 48, 1),
    a = plane.attributes.position
  for (let i = 0; i < a.count; i++) a.setZ(i, 0.185 * (a.getX(i) - 0.21) ** 2)
  const panel = new T.Mesh(plane, new T.MeshBasicMaterial({ map }))
  panel.position.set(0.169, 1.006, -0.588)
  parent.add(panel)
  const face = 'Nunito,Arial,sans-serif'
  function text(s, x, y, size, color = '#eef4f9', align = 'center', weight = 500) {
    p.textAlign = align
    p.fillStyle = color
    p.font = weight + ' ' + size + 'px ' + face
    p.fillText(s, x, y)
  }
  function road(points, color, width) {
    p.beginPath()
    p.moveTo(...points[0])
    for (let i = 1; i < points.length - 1; i++) {
      const [x, y] = points[i],
        [u, v] = points[i + 1]
      p.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2)
    }
    p.lineTo(...points.at(-1))
    p.strokeStyle = color
    p.lineWidth = width
    p.stroke()
  }
  function card(x, y, w, h, fill) {
    p.fillStyle = fill
    p.beginPath()
    p.roundRect(x, y, w, h, 16)
    p.fill()
  }
  function map2d() {
    p.save()
    p.beginPath()
    p.roundRect(16, 14, 600, 322, 18)
    p.clip()
    p.fillStyle = '#17212b'
    p.fillRect(16, 14, 600, 322)
    p.lineCap = p.lineJoin = 'round'
    p.fillStyle = '#1d3630'
    p.beginPath()
    p.ellipse(505, 92, 104, 58, 0.3, 0, 7)
    p.fill()
    for (let i = 0; i < 9; i++) {
      road([[20 + i * 78, 0], [60 + i * 70, 170], [30 + i * 80, 350]], '#2b3947', 9)
      road([[0, 34 + i * 42], [300, 70 + i * 40], [640, 22 + i * 44]], '#2b3947', 9)
    }
    road([[0, 262], [210, 228], [420, 242], [640, 196]], '#4c5c6b', 22)
    road([[352, 0], [330, 150], [372, 350]], '#445463', 17)
    const way = [[318, 246], [336, 190], [338, 132], [430, 112], [470, 62], [556, 34]]
    road(way, '#0b5fa8', 20)
    road(way, '#49b4ff', 11)
    p.translate(318, 250)
    p.beginPath()
    p.moveTo(0, -24)
    p.lineTo(17, 18)
    p.lineTo(0, 9)
    p.lineTo(-17, 18)
    p.fillStyle = '#fff'
    p.fill()
    p.restore()
    card(32, 28, 226, 76, 'rgba(8,14,20,.86)')
    glyph(p, 'turn', 66, 66, 44)
    text('120 yd', 98, 62, 27, '#fff', 'left', 700)
    text('Brompton Road', 98, 90, 19, '#a9bccb', 'left')
    card(32, 286, 236, 36, 'rgba(8,14,20,.86)')
    text('No. 18  ·  4 min', 48, 311, 21, '#dbe8f1', 'left')
  }
  function gauge(cx, value, color, labels) {
    const cy = 184,
      start = 0.78 * Math.PI,
      sweep = 1.44 * Math.PI
    p.lineCap = 'butt'
    p.lineWidth = 13
    p.strokeStyle = '#1e2b37'
    p.beginPath()
    p.arc(cx, cy, 136, start, start + sweep)
    p.stroke()
    p.strokeStyle = color
    p.beginPath()
    p.arc(cx, cy, 136, start, start + sweep * Math.max(0.004, Math.min(1, value)))
    p.stroke()
    for (let i = 0; i < labels.length; i++) {
      const a = start + (sweep * i) / (labels.length - 1)
      p.strokeStyle = '#a9b9c6'
      p.lineWidth = 3
      p.beginPath()
      p.moveTo(cx + 122 * Math.cos(a), cy + 122 * Math.sin(a))
      p.lineTo(cx + 109 * Math.cos(a), cy + 109 * Math.sin(a))
      p.stroke()
      text(labels[i], cx + 89 * Math.cos(a), cy + 89 * Math.sin(a) + 7, 20, '#9db0bf')
    }
  }
  function draw(str) {
    const [gear, mph] = str.trim().split(/\s+/)
    p.fillStyle = '#04070a'
    p.fillRect(0, 0, 1800, 350)
    map2d()
    card(632, 14, 330, 156, '#111a23')
    const cover = p.createLinearGradient(650, 32, 770, 152)
    cover.addColorStop(0, '#f28a2e')
    cover.addColorStop(1, '#7a2452')
    card(650, 32, 120, 120, cover)
    p.strokeStyle = '#ffffffcc'
    p.lineWidth = 5
    for (let i = 0; i < 7; i++) {
      const h = [22, 44, 66, 38, 74, 50, 26][i]
      p.beginPath()
      p.moveTo(674 + i * 12, 92 - h / 2)
      p.lineTo(674 + i * 12, 92 + h / 2)
      p.stroke()
    }
    text('Knightsbridge FM', 788, 66, 23, '#fff', 'left', 700)
    text('Driving home', 788, 94, 19, '#93a7b7', 'left')
    p.fillStyle = '#2b3a47'
    p.fillRect(788, 122, 156, 5)
    p.fillStyle = '#49b4ff'
    p.fillRect(788, 122, 71, 5)
    card(632, 182, 157, 104, '#111a23')
    text('X5', 710, 238, 40, '#fff', 'center', 700)
    text('412 mi range', 710, 268, 18, '#93a7b7')
    card(805, 182, 157, 104, '#111a23')
    text('14.5°', 883, 238, 36, '#fff', 'center', 600)
    text('Outside', 883, 268, 18, '#93a7b7')
    text('21.0°', 668, 324, 24, '#fff')
    text('AUTO     A/C', 797, 323, 19, '#93a7b7')
    text('21.0°', 926, 324, 24, '#fff')
    // The instruments sit directly above the steering column.
    const speed = Number(mph) || 0
    gauge(1180, speed / 140, '#49b4ff', ['0', '20', '40', '60', '80', '100', '120', '140'])
    gauge(1596, speed ? 0.12 + (speed % 14) / 24 : 0.1, '#ff7a3c', ['0', '1', '2', '3', '4', '5', '6', '7'])
    text(mph, 1180, 200, 74, '#fff', 'center', 700)
    text('mph', 1180, 232, 22, '#93a7b7')
    text(gear, 1596, 206, 74, '#fff', 'center', 700)
    text('x1000 rpm', 1596, 238, 18, '#93a7b7')
    text(mph, 1388, 104, 84, '#fff', 'center', 700)
    text('mph', 1388, 134, 22, '#93a7b7')
    p.strokeStyle = '#d32a2a'
    p.lineWidth = 7
    p.fillStyle = '#fff'
    p.beginPath()
    p.arc(1388, 190, 29, 0, 7)
    p.fill()
    p.stroke()
    text('20', 1388, 201, 31, '#111', 'center', 700)
    map.needsUpdate = true
  }
  draw('P 0')
  return draw
}
