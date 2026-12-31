import { keep } from './release.js'
import { mobile } from './mobile.js'
import { screenArt } from './checkoutDisplay.js'
import { glyph } from './glyphs.js'
import { wordmark } from './branding.js'
import { carrier, bagSlot, dropStraps, BAG } from './carriers.js'
import { foley } from './sound.js'
import * as T from 'three'
import { BASKET_GRIP } from './basket.js'
import { Kit, box, disc, finish, finishes } from './forms.js'
import { halfWidth } from './arms.js'
import { say, fx, quiet } from './sound.js'
const $ = (id) => document.getElementById(id),
  V = (...a) => new T.Vector3(...a),
  pi = Math.PI
const lit = (c) => new T.MeshBasicMaterial({ color: c }),
  paper = lit(0xfffef5)
const price = (v) => '£' + (v / 100).toFixed(2),
  total = (a) => a.reduce((n, o) => n + o.price, 0)
import { purchaseLines } from './ShoppingCart.js'
const ease = (t) => ((t = T.MathUtils.clamp(t, 0, 1)), t * t * (3 - 2 * t))
function group(parent, x = 0, y = 0, z = 0, rx = 0) {
  let g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  g.rotation.x = rx
  return g
}
function display(parent, w, h, x, y, z, width, rx = 0) {
  let canvas = document.createElement('canvas')
  const height = Math.round((width * h) / w)
  const scale = mobile && width > 400 ? 0.625 : 1
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  let ctx = canvas.getContext('2d'),
    map = keep(new T.CanvasTexture(canvas))
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  let panel = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
  parent.add(panel)
  panel.position.set(x, y, z)
  panel.rotation.x = rx
  const update = (fn) => {
    ctx.save()
    ctx.scale(canvas.width / width, canvas.height / height)
    fn(ctx, width, height)
    ctx.restore()
    map.needsUpdate = true
  }
  update.canvas = canvas
  update.panel = panel
  return update
}
function word(p, s, x, y, px, color = '#2c2623', align = 'left', weight = 'bold', maxWidth = 4096) {
  p.fillStyle = color
  p.textAlign = align
  p.font = weight + ' ' + px + 'px Inter, sans-serif'
  p.fillText(s, x, y, maxWidth)
}
function rect(p, x, y, w, h, c) {
  p.fillStyle = c
  p.fillRect(x, y, w, h)
}
function waves(p, x, y, c) {
  p.strokeStyle = c
  p.lineWidth = 6
  p.lineCap = 'round'
  for (let i = 1; i <= 4; i++) {
    p.beginPath()
    p.arc(x, y, i * 13, -0.71, 0.71)
    p.stroke()
  }
}
// Counter surfaces: brushed steel for arriving items, ribbed rubber for bagging.
let decks
function deckMaterials() {
  if (decks) return decks
  const paint = (rubber) => {
    const c = document.createElement('canvas')
    c.width = mobile ? 512 : 1024
    c.height = mobile ? 608 : 1216
    const p = c.getContext('2d')
    if (mobile) p.scale(0.5, 0.5)
    p.fillStyle = rubber ? '#3b3f42' : '#b4b9bb'
    p.fillRect(0, 0, 1024, 1216)
    if (rubber)
      for (let y = 0; y < 1216; y += 32) {
        rect(p, 0, y, 1024, 5, '#54595c')
        rect(p, 0, y + 5, 1024, 5, '#2c2f31')
      }
    else
      for (let i = 0; i < 2600; i++) {
        const x = (i * 397) % 1024,
          y = (i * 733) % 1216
        rect(p, x, y, 90 + ((i * 53) % 260), 1.4, i % 2 ? 'rgba(255,255,255,.17)' : 'rgba(80,88,92,.13)')
      }
    const ink = rubber ? '#ffffff' : '#2e363b'
    if (rubber) rect(p, 188, 1016, 648, 134, '#3b3f42')
    glyph(p, rubber ? 'bag' : 'cart', 262, 1083, 92, ink)
    word(p, rubber ? 'Bagging area' : 'Your items', 338, 1106, 69, ink, 'left', 'bold', 480)
    const map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    const m = rubber ? finish(0xffffff, 0.9, 0, 0.12) : finish(0xffffff, 0.34, 0.42, 0.7)
    m.map = map
    return m
  }
  return (decks = [paint(false), paint(true)])
}
// Debit card, 85.6 by 54 mm, with the art drawn on the front face.
function debitCard(parent) {
  const w = 0.0856,
    h = 0.054,
    r = 0.0032,
    shape = new T.Shape()
  const x = w / 2,
    y = h / 2
  shape.moveTo(-x + r, -y)
  shape.lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r)
  shape.lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y)
  shape.lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r)
  shape.lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y)
  const c = document.createElement('canvas')
  c.width = mobile ? 512 : 1024
  c.height = mobile ? 323 : 646
  const p = c.getContext('2d')
  if (mobile) p.scale(0.5, 0.5)
  const field = p.createLinearGradient(0, 0, 1024, 646)
  field.addColorStop(0, '#0b2d3d')
  field.addColorStop(0.55, '#0d5561')
  field.addColorStop(1, '#0f8580')
  rect(p, 0, 0, 1024, 646, field)
  // Fine contour lines, as printed on real cards.
  p.lineWidth = 1.6
  for (let i = 0; i < 34; i++) {
    p.strokeStyle = 'rgba(190,255,240,' + (0.05 + 0.0025 * i) + ')'
    p.beginPath()
    for (let u = 0; u <= 1024; u += 16) {
      const v = 720 - i * 24 + 92 * Math.sin(u * 0.0052 + i * 0.075) + 30 * Math.sin(u * 0.013 - i * 0.05)
      u ? p.lineTo(u, v) : p.moveTo(u, v)
    }
    p.stroke()
  }
  word(p, 'debit', 928, 108, 62, '#f3fffb', 'right')
  word(p, 'contactless', 70, 98, 35, 'rgba(243,255,251,.82)', 'left', '600')
  // Contact chip.
  const metal = p.createLinearGradient(80, 210, 230, 340)
  metal.addColorStop(0, '#f3dfa9')
  metal.addColorStop(0.5, '#cba65a')
  metal.addColorStop(1, '#ecd598')
  p.fillStyle = metal
  p.beginPath()
  p.roundRect(78, 212, 148, 116, 20)
  p.fill()
  p.strokeStyle = '#8c6c2f'
  p.lineWidth = 3
  p.beginPath()
  p.roundRect(126, 240, 52, 60, 12)
  for (const yy of [250, 290]) {
    p.moveTo(78, yy)
    p.lineTo(126, yy)
    p.moveTo(178, yy)
    p.lineTo(226, yy)
  }
  p.moveTo(152, 212)
  p.lineTo(152, 240)
  p.moveTo(152, 300)
  p.lineTo(152, 328)
  p.stroke()
  p.save()
  p.scale(1.25, 1.25)
  waves(p, 222, 216, '#f3fffb')
  p.restore()
  word(p, '••••   ••••   ••••   0348', 76, 446, 52, '#f3fffb', 'left', '600')
  word(p, 'VALID THRU  09/29', 76, 520, 27, 'rgba(243,255,251,.8)', 'left', '600')
  word(p, 'KNIGHTSBRIDGE', 76, 582, 35, '#f3fffb', 'left', '600')
  for (let i = 0; i < 2; i++) {
    p.globalAlpha = i ? 0.86 : 1
    p.fillStyle = i ? '#ffb03a' : '#f6673c'
    p.beginPath()
    p.arc(842 + i * 66, 546, 53, 0, 2 * pi)
    p.fill()
  }
  p.globalAlpha = 1
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const art = finish(0xffffff, 0.3, 0, 0.35)
  art.map = map
  const front = new T.ShapeGeometry(shape, 8),
    at = front.attributes.position
  front.setAttribute(
    'uv',
    new T.Float32BufferAttribute(
      Array.from({ length: at.count }, (_, i) => [at.getX(i) / w + 0.5, at.getY(i) / h + 0.5]).flat(),
      2,
    ),
  )
  const body = new T.ExtrudeGeometry(shape, { depth: 0.0009, bevelEnabled: false, curveSegments: 8 })
  const card = group(parent)
  card.add(new T.Mesh(body, finish(0xd8e6e4, 0.4)))
  const face = new T.Mesh(front, art)
  face.position.z = 0.00105
  card.add(face)
  card.visible = false
  return card
}
export function makeTill(x, n) {
  const root = new T.Group()
  root.position.set(x, 0.98, -21.86)
  const { chrome, steel, orange, charcoal, black, grey, pale, rubber } = finishes()
  const beacon = lit(0x4ce7a4),
    reader = lit(0x566266),
    printer = lit(0x8c9a94),
    laser = lit(0xf03736),
    ember = finish(0x2a0d10, 0.12, 0, 0.9),
    glass = finish(0x0b1115, 0.08, 0, 0.9)
  const clickBounds = new T.Box3().setFromCenterAndSize(V(x, 1, -21.86), V(1.88, 1.64, 0.94))
  const kit = new Kit()

  // Cabinet: pale doors on a dark carcass with a recessed plinth.
  kit.block(charcoal, 0, -0.5, -0.01, 1.68, 0.88, 0.76, 0.03)
  kit.block(black, 0, -0.93, 0.0, 1.56, 0.1, 0.68, 0.006)
  for (const s of [-1, 1]) {
    kit.block(pale, s * 0.418, -0.5, 0.369, 0.79, 0.72, 0.03, 0.012)
    kit.add(disc(0.011, 0.008, 20), chrome, [s * 0.075, -0.32, 0.387], [pi / 2, 0, 0])
    kit.block(black, s * 0.075, -0.32, 0.3915, 0.002, 0.009, 0.001, 0.0004)
    for (let i = 0; i < 7; i++) kit.block(grey, s * 0.6, -0.7 - i * 0.016, 0.3845, 0.24, 0.006, 0.003, 0.0014)
  }
  kit.block(orange, 0, -0.105, 0.378, 1.66, 0.052, 0.026, 0.009)
  const front = display(root, 0.42, 0.105, -0.418, -0.29, 0.3852, 600)
  front((p, w, h) => {
    rect(p, 0, 0, w, h, '#e4e5e3')
    wordmark(p, 46, 25, 500, '#ec6500')
  })

  // Worktop with a soft front edge and raised end guards.
  kit.block(pale, 0, -0.037, 0.0, 1.79, 0.062, 0.88, 0.022)
  const pads = [],
    [arrive, bagging] = deckMaterials()
  for (const s of [-1, 1]) {
    kit.block(s < 0 ? steel : charcoal, s * 0.541, 0.003, 0, 0.662, 0.026, 0.79, 0.011)
    const deck = new T.Mesh(new T.PlaneGeometry(0.632, 0.75), s < 0 ? arrive : bagging)
    deck.rotation.x = -pi / 2
    deck.position.set(s * 0.541, 0.0172, 0)
    deck.receiveShadow = true
    root.add(deck)
    const rail = lit(0x6b7379)
    pads.push(rail)
    kit.block(rail, s * 0.541, 0.0125, 0.3935, 0.56, 0.006, 0.006, 0.002)
    kit.block(charcoal, s * 0.882, 0.026, 0, 0.018, 0.092, 0.8, 0.009)
    kit.block(chrome, s * 0.882, 0.0735, 0, 0.02, 0.007, 0.8, 0.003)
  }
  // Scanner scale: flush glass in a dark bezel with a second window upright behind it.
  kit.block(charcoal, 0, 0.014, 0.0, 0.416, 0.052, 0.8, 0.014)
  kit.block(steel, 0, 0.0405, 0.1, 0.352, 0.006, 0.43, 0.003)
  kit.block(glass, 0, 0.0425, 0.1, 0.324, 0.006, 0.402, 0.003)
  const pane = display(root, 0.3, 0.375, 0, 0.0459, 0.1, 480, -pi / 2)
  pane((p, w, h) => {
    const shine = p.createLinearGradient(0, 0, w, h)
    for (const [at, c] of [
      [0, '#10181d'],
      [0.3, '#1d2a32'],
      [0.32, '#141e24'],
      [0.7, '#0c1316'],
      [1, '#131c21'],
    ])
      shine.addColorStop(at, c)
    rect(p, 0, 0, w, h, shine)
    p.strokeStyle = '#c9d1d4'
    p.lineWidth = 5
    p.lineCap = 'round'
    for (const s of [-1, 1])
      for (const f of [-1, 1]) {
        const cx = s < 0 ? 26 : w - 26,
          cy = f < 0 ? 26 : h - 26
        p.beginPath()
        p.moveTo(cx - s * 46, cy)
        p.lineTo(cx, cy)
        p.lineTo(cx, cy - f * 46)
        p.stroke()
      }
  })
  const sensor = display(root, 0.24, 0.05, 0, 0.0405, 0.356, 520, -pi / 2)
  function scanLabel(state) {
    sensor((p, w, h) => {
      const ok = state === 'done',
        standby = state === 'idle'
      rect(p, 0, 0, w, h, ok ? '#156544' : '#14202a')
      glyph(p, ok ? 'done' : 'scan', 64, h / 2, 66, ok ? '#ffffff' : '#ffb569')
      word(
        p,
        ok ? 'Item added' : standby ? 'Scan here' : 'Ready to scan',
        111,
        73,
        51,
        '#ffffff',
        'left',
        'bold',
        389,
      )
    })
  }
  const beam = new T.Mesh(new T.PlaneGeometry(0.246, 0.004), laser)
  beam.rotation.x = -pi / 2
  beam.position.set(0, 0.047, 0.102)
  root.add(beam)
  const glow = beam.clone()
  glow.position.set(0, 0, 0.0002)
  glow.rotation.set(0, 0, 0)
  glow.material = new T.MeshBasicMaterial({
    color: laser.color,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  glow.scale.y = 6
  beam.add(glow)
  function sweep(progress, read) {
    beam.position.z = 0.102 + 0.114 * Math.sin(progress * Math.PI * 2)
    glow.material.color.copy(laser.color)
    glow.material.opacity = read ? 0.46 : 0.18
    if (read) scanLabel('done')
  }
  const tilt = [-0.1, 0, 0]
  kit.block(charcoal, 0, 0.133, -0.215, 0.404, 0.232, 0.142, 0.034, tilt)
  kit.block(black, 0, 0.142, -0.1465, 0.318, 0.138, 0.012, 0.0058, tilt)
  kit.block(ember, 0, 0.142, -0.1415, 0.286, 0.108, 0.008, 0.0038, tilt)
  kit.block(laser, 0, 0.142, -0.1366, 0.244, 0.0026, 0.0012, 0.0005, tilt)
  for (const s of [-1, 1]) kit.block(laser, s * 0.122, 0.142, -0.1366, 0.004, 0.058, 0.0012, 0.0005, tilt)

  // Slim touchscreen on a steel neck.
  kit.rod(steel, V(0, 0.02, -0.318), V(0, 0.44, -0.318), 0.024, 24)
  kit.add(disc(0.062, 0.014, 32), charcoal, [0, 0.022, -0.318])
  const kiosk = group(root, 0, 0.471, -0.246, -0.2)
  const monitor = new Kit()
  monitor.block(black, 0, 0, 0.006, 0.682, 0.43, 0.026, 0.0125)
  monitor.block(steel, 0, 0, -0.012, 0.664, 0.412, 0.018, 0.0085)
  monitor.block(charcoal, 0, -0.03, -0.036, 0.24, 0.2, 0.034, 0.014)
  monitor.add(disc(0.0032, 0.001, 12), glass, [0, 0.2025, 0.0195], [pi / 2, 0, 0])
  monitor.finish(kiosk)
  const screen = display(kiosk, 0.644, 0.3864, 0, -0.0035, 0.0196, 1000)

  // Payment terminal: a tapered handset on an adjustable arm.
  kit.rod(steel, V(0.464, 0.01, -0.262), V(0.464, 0.226, -0.23), 0.016, 20)
  kit.add(disc(0.05, 0.012, 28), charcoal, [0.464, 0.022, -0.262])
  kit.add(new T.SphereGeometry(0.026, 20, 14), charcoal, [0.464, 0.246, -0.222])
  const pin = group(root, 0.464, 0.296, -0.176, -0.55)
  const handset = new T.Shape(),
    mid = 0.02
  handset.moveTo(-0.054, -0.15)
  handset.lineTo(0.054, -0.15)
  handset.quadraticCurveTo(0.074, -0.15, 0.076, -0.128)
  handset.lineTo(0.0815, mid)
  handset.lineTo(0.0915, 0.055)
  handset.lineTo(0.0915, 0.128)
  handset.quadraticCurveTo(0.0915, 0.15, 0.07, 0.15)
  handset.lineTo(-0.07, 0.15)
  handset.quadraticCurveTo(-0.0915, 0.15, -0.0915, 0.128)
  handset.lineTo(-0.0915, 0.055)
  handset.lineTo(-0.0815, mid)
  handset.lineTo(-0.076, -0.128)
  handset.quadraticCurveTo(-0.074, -0.15, -0.054, -0.15)
  const pad = new Kit()
  pad.add(
    new T.ExtrudeGeometry(handset, {
      depth: 0.034,
      bevelSize: 0.005,
      bevelThickness: 0.007,
      bevelSegments: 4,
      curveSegments: 10,
    }),
    charcoal,
    [0, 0, -0.02],
  )
  pad.block(black, 0, 0.078, 0.0205, 0.17, 0.128, 0.004, 0.0018)
  // Contactless lights, key bed and the chip slot at the lower edge.
  for (let i = 0; i < 4; i++)
    pad.block(reader, (i - 1.5) * 0.025, 0.1405, 0.0222, 0.013, 0.0034, 0.0022, 0.001)
  pad.block(black, 0, -0.069, 0.02, 0.136, 0.127, 0.0035, 0.0016)
  pad.block(black, 0, -0.1495, 0.006, 0.1, 0.012, 0.007, 0.002)
  pad.block(grey, 0, -0.1435, 0.0205, 0.094, 0.0055, 0.003, 0.001)
  // Low side wings hide the number keys.
  for (const s of [-1, 1])
    pad.block(rubber, s * 0.0795, -0.062, 0.024, 0.006, 0.13, 0.036, 0.0028, [0, 0, -s * 0.033])
  const tones = [finish(0xc2392b, 0.5), finish(0xf0b323, 0.5), finish(0x2f9e63, 0.5)]
  const keyAt = (i, j) => [(i - 1) * 0.0435, -0.024 - j * 0.0295]
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 3; i++) {
      const [kx, ky] = keyAt(i, j)
      pad.block(grey, kx, ky, 0.0245, 0.0375, 0.0225, 0.008, 0.0038)
    }
  // Function keys sit below the number block.
  tones.forEach((tone, i) =>
    pad.block(tone, (i - 1) * 0.0435, -0.1335, 0.0245, 0.0375, 0.0125, 0.008, 0.0036),
  )
  pad.finish(pin)
  const digits = display(pin, 0.13, 0.13, 0, -0.0745, 0.0288, 640)
  digits((p, w) => {
    const k = w / 0.13
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 3; i++) {
        const [kx, ky] = keyAt(i, j)
        const label = j < 3 ? String(j * 3 + i + 1) : ['*', '0', '#'][i]
        word(p, label, (kx + 0.065) * k, (-0.0745 + 0.065 - ky) * k + 27, 74, '#ffffff', 'center')
      }
    for (const [i, icon] of ['close', 'back', 'check'].entries())
      glyph(
        p,
        icon,
        ((i - 1) * 0.0435 + 0.065) * k,
        (-0.0745 + 0.065 + 0.1335) * k,
        52,
        i === 1 ? '#222222' : '#ffffff',
      )
  })
  digits.panel.material.transparent = true
  digits.panel.material.depthWrite = false
  const pinScreen = display(pin, 0.16, 0.116, 0, 0.0765, 0.0229, 320)

  // Receipt printer with a paper slot in the lid.
  kit.block(charcoal, -0.461, 0.217, -0.271, 0.214, 0.41, 0.176, 0.024)
  kit.block(black, -0.461, 0.236, -0.1845, 0.178, 0.3, 0.007, 0.0034)
  kit.block(grey, -0.461, 0.4215, -0.262, 0.186, 0.012, 0.09, 0.005)
  kit.block(black, -0.461, 0.4275, -0.27, 0.164, 0.004, 0.012, 0.0015)
  kit.block(printer, -0.461, 0.366, -0.1802, 0.13, 0.005, 0.003, 0.0014)
  for (let i = 0; i < 5; i++)
    kit.block(charcoal, -0.461, 0.112 + i * 0.013, -0.1805, 0.12, 0.005, 0.003, 0.0014)
  const label = display(root, 0.15, 0.1, -0.461, 0.275, -0.1805, 360)
  label((p, w, h) => {
    rect(p, 0, 0, w, h, '#131518')
    glyph(p, 'receipt', 180, 84, 104)
    word(p, 'Receipt', 180, 203, 58, '#ffffff', 'center')
  })
  const slip = group(root, -0.461, 0.433, -0.27, -0.16)
  slip.add(new T.Mesh(box(0.151, 0.217, 0.0009, 0.0003, 1).translate(0, 0.108, 0), paper))
  const print = display(slip, 0.148, 0.215, 0, 0.108, 0.0008, 320)
  slip.visible = false

  // Round status mast with a ring light.
  kit.rod(steel, V(0.768, 0.0, -0.35), V(0.768, 1.5, -0.35), 0.0145, 18)
  kit.add(disc(0.046, 0.016, 28), charcoal, [0.768, 0.02, -0.35])
  kit.add(disc(0.038, 0.012, 28), charcoal, [0.768, 1.503, -0.35])
  kit.add(disc(0.036, 0.13, 28), beacon, [0.768, 1.572, -0.35])
  kit.add(disc(0.039, 0.014, 28, 0.034), charcoal, [0.768, 1.643, -0.35])
  kit.block(charcoal, 0.767, 1.36, -0.342, 0.48, 0.18, 0.026, 0.012)
  const marker = display(root, 0.455, 0.154, 0.767, 1.36, -0.3285, 480)
  marker((p, w, h) => {
    rect(p, 0, 0, w, h, '#26292c')
    word(p, 'Card only', 20, 102, 63, 'white')
    word(p, '0' + n, w - 18, 102, 63, '#ff892f', 'right')
  })
  kit.finish(root)
  const card = debitCard(root)
  function refresh(items = [], all = 0, phase = 'idle', next = null, packed = 0) {
    const paid = ['paid', 'open', 'pack', 'receipt', 'collect'].includes(phase),
      sum = price(total(items)),
      tap = phase === 'tap',
      idle = phase === 'idle'
    scanLabel(phase)
    beam.visible = idle || phase === 'scan'
    sweep(0, false)
    beacon.color.set(idle ? 0x4ce7a4 : 0xffb02c)
    reader.color.set(tap ? 0x7fffe2 : paid ? 0x35e18a : 0x59646b)
    printer.color.set(phase === 'receipt' ? 0x66ffb4 : 0x7c8283)
    pads[0].color.set(phase === 'scan' ? 0xffb134 : 0x6b7379)
    pads[1].color.set(phase === 'pack' ? 0xffb134 : 0x6b7379)
    screen((p) => screenArt(p, n, items, all, phase, next, packed))
    pinScreen((p, w, h) => {
      rect(p, 0, 0, w, h, paid ? '#126949' : tap ? '#132335' : '#edf2f4')
      rect(p, 0, 0, w, 10, paid ? '#89f2bd' : '#ff8621')
      word(
        p,
        paid ? 'APPROVED' : tap ? 'TAP CARD' : 'CARD ONLY',
        160,
        52,
        36,
        paid || tap ? 'white' : '#192e3d',
        'center',
      )
      waves(p, 129, 132, paid ? 'white' : tap ? '#ffaa43' : '#223948')
      word(p, tap || paid ? sum : 'Contactless', 160, 211, 44, paid || tap ? 'white' : '#1a333c', 'center')
    })
    if (paid)
      print((p, w, h) => {
        rect(p, 0, 0, w, h, '#fffef8')
        wordmark(p, 35, 13, 250, '#151515')
        word(p, 'SELF CHECKOUT  0' + n, 160, 97, 23, '#252525', 'center')
        const lines = purchaseLines(items).map(({ name, units, amount }) => ({
          label: units.length + ' × ' + name,
          amount,
          count: units.length,
        }))
        // The printed model has five rows. Include every penny even on a longer shop.
        if (lines.length > 5) {
          const extra = lines.splice(4)
          lines.push({
            label: extra.reduce((n, l) => n + l.count, 0) + ' other items',
            amount: extra.reduce((n, l) => n + l.amount, 0),
          })
        }
        lines.forEach(({ label, amount }, i) => {
          word(p, label, 12, 145 + 34 * i, 20, '#2c2623', 'left', 'bold', 207)
          word(p, price(amount), 307, 145 + 34 * i, 21, 'black', 'right', 'bold', 83)
        })
        rect(p, 14, 110, 292, 2, '#353535')
        rect(p, 14, 298, 292, 3, '#353535')
        word(p, 'Total', 14, 342, 34)
        word(p, sum, 306, 342, 34, '#111', 'right')
        word(p, 'CARD APPROVED', 15, 380, 22)
        for (let i = 0; i < 91; i++) rect(p, 18 + i * 3, 400, i % 3 === 0 ? 2 : 1, 42, 'black')
      })
  }
  refresh()
  return {
    root,
    refresh,
    laser,
    sweep,
    glass: pane.panel,
    pin,
    card,
    slip,
    clickBounds,
    kiosk,
    n,
    canvas: screen.canvas,
  }
}
const receiptMark = document.querySelector('#opening .wordmark').innerHTML
export function checkout(rig, cam, getBag, done) {
  let till,
    stage,
    t,
    rest,
    dirty,
    origin,
    selected,
    piece,
    from,
    rot,
    scanned = [],
    before,
    paid,
    hit = false
  const { arms, hands, bin, stored } = rig
  let half = 0.03
  let size = { small: 1, full: 1, foot: 0 }
  const startBin = V(-0.32, 0.41, 0.64),
    endBin = V(-0.55, 0.226, 0.055)
  const scannedTotal = () => price(total(scanned))
  const remaining = () => getBag().filter((o) => !scanned.includes(o))
  const touch = $('tillTouch'),
    mini = $('tillMini'),
    action = $('step')
  const review = $('tillReview')
  const reviewButton = $('reviewItems')
  // Native dialog focus and Escape must not pass through to the payment shortcuts.
  review.onkeydown = (event) => event.stopPropagation()
  reviewButton.onkeydown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') event.stopPropagation()
  }
  reviewButton.onclick = () => {
    showItems(review, false)
    review.showModal()
  }
  review.onclose = () => {
    review.replaceChildren()
    if (till) action.focus({ preventScroll: true })
  }
  const phases = ['phaseScan', 'phasePay', 'phasePack', 'phaseReceipt']
  function status(label) {
    const index = ['entry', 'moving', 'scan'].includes(stage)
      ? 0
      : ['pay', 'tap', 'paying'].includes(stage)
        ? 1
        : ['takeReceipt', 'pulling', 'collect', 'lifting'].includes(stage)
          ? 3
          : 2
    const mode = ['scan', 'pay', 'bag', 'receipt'][index]
    const caption = label
      .replace(/\s*·\s*E$/, '')
      .replace(/^(Scan |Pack |Taking |Packing )/, '')
      .replace(' by card', '')
    action.textContent = label
    action.title = label
    action.dataset.caption = caption
    action.setAttribute('aria-label', label)
    action.dataset.mode = stage === 'collect' ? 'bag' : mode
    for (const [i, id] of phases.entries())
      $(id).className = i === index ? 'current' : i < index ? 'past' : ''
    $('tillCount').textContent =
      index === 0
        ? scanned.length + ' / ' + getBag().length
        : index === 2
          ? packed.length + ' / ' + scanned.length
          : scannedTotal()
    const progress = $('checkoutBar')
    const phaseName = ['Scan', 'Pay', 'Pack', 'Receipt'][index]
    progress.dataset.phase = phaseName
    progress.setAttribute('aria-label', phaseName + ' ' + $('tillCount').textContent + ' · ' + scannedTotal())
    if (index === 0) $('tillCount').textContent += '  ·  ' + scannedTotal()
    touch.dataset.mode = stage === 'collect' ? 'take' : mode
    for (const button of [touch, mini]) {
      button.title = label
      button.setAttribute('aria-label', label)
    }
  }
  function guide() {
    if (!till) return
    const visible = !action.disabled && stage !== 'collect'
    touch.hidden = !visible
    if (!visible) return
    const inHand =
      stage === 'scan'
        ? remaining().findLast((o) => stored.get(o).visible)
        : stage === 'pack'
          ? unpacked()[0]
          : null
    let a
    if (inHand) {
      const product = stored.get(inHand)
      a = product.getWorldPosition(V())
      a.y += stage === 'pack' ? 0.14 : 0.18
    } else {
      const where = {
        pay: [0, 0.202, -0.154],
        tap: [0.613, 0.353, -0.22],
        open: [-0.245, 0.15, 0.21],
        takeReceipt: [-0.461, 0.717, -0.28],
      }
      a = till.root.localToWorld(V(...where[stage]))
    }
    a.project(cam)
    touch.style.left = T.MathUtils.clamp((innerWidth * (1 + a.x)) / 2, 30, innerWidth - 30) + 'px'
    touch.style.top = T.MathUtils.clamp((innerHeight * (1 - a.y)) / 2, 84, innerHeight - 108) + 'px'
  }
  touch.onclick = mini.onclick = () => step()
  function change(s, label, locked = false) {
    stage = s
    t = 0
    dirty = true
    hit = false
    $('more').hidden = true
    status(label)
    reviewButton.hidden = !scanned.length || paid || s === 'paying'
    reviewButton.disabled = locked
    action.disabled = locked
    touch.hidden = locked
    mini.disabled = locked
    $('back').disabled = locked
    $('back').hidden = paid || s === 'paying'
  }
  function begin(k) {
    if (till || !k) return
    bags = []
    packed = []
    activeBag = null
    oldBag = null
    till = k
    lean.set(0, 0, 0)
    folded = 0
    scanned = []
    paid = false
    before = cam.position.clone()
    origin = cam.quaternion.clone()
    rest = cam.fov
    document.body.classList.add('checkout')
    $('controls').hidden = false
    mini.replaceChildren(till.canvas)
    mini.hidden = false
    till.root.add(arms)
    bin.visible = true
    const cart = rig.kind === 'trolley'
    bin.scale.setScalar(1)
    if (cart) {
      startBin.copy(bin.position).sub(till.root.position)
      startBin.y = -0.014
      endBin.set(-1.202, -0.014, -0.115)
    } else {
      startBin.set(-0.27, 0.3, 0.5)
      endBin.set(-0.55, 0.226, 0.02)
    }
    change('entry', cart ? 'Parking trolley…' : 'Setting down basket…', true)
    till.refresh([], getBag().length, 'scan', getBag().at(-1))
    say(0)
  }
  // Keep drawing until the basket handles have come to rest.
  const settled = () => rig.kind === 'trolley' || stage === 'entry' || folded >= 1
  const lean = V()
  let folded = 0
  function pose(step) {
    const parked = rig.kind === 'trolley'
    // Frame the parked trolley until the last item moves across the scanner.
    const scanning = stage === 'entry' || stage === 'scan' || stage === 'moving'
    const shift =
      parked && scanning
        ? stage === 'moving' && getBag().length === scanned.length
          ? 1 - ease((t - 1.6) / 1.25)
          : 1
        : 0
    const pos = (parked ? V(-0.218 - 0.17 * shift, 0.957, 1.18) : V(0, 0.82, 1.058)).add(till.root.position)
    const orient = new T.Quaternion().setFromEuler(
      new T.Euler(parked ? -0.53 : -0.49, parked ? -0.11 + 0.104 * shift : 0, 0, 'YXZ'),
    )
    // The shoulders follow the hand across the counter.
    const busy = stage === 'moving' ? piece : stage === 'packing' ? piece : null
    const wish = busy
      ? V(T.MathUtils.clamp(busy.position.x * 0.42, -0.4, 0.16), -0.05, -0.14)
      : stage === 'pulling' && t < 1.1
        ? V(-0.2, 0, -0.16)
        : stage === 'paying' && t < 1.9
          ? V(0.12, -0.02, -0.12)
          : V()
    lean.lerp(wish, 1 - Math.exp(-5.5 * step))
    pos.add(lean)
    let a = stage === 'entry' ? ease(t / 0.64) : 1
    cam.position.lerpVectors(before, pos, a)
    cam.quaternion.copy(origin).slerp(orient, a)
    cam.fov = T.MathUtils.lerp(
      rest,
      (2 * Math.atan(Math.tan((55 * pi) / 360) * Math.max(1, (parked ? 1.66 : 1.48) / cam.aspect)) * 180) /
        pi,
      a,
    )
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  function ready() {
    const rem = remaining()
    if (rem.length) {
      till.refresh(scanned, getBag().length, 'scan', rem.at(-1))
      change('scan', 'Scan ' + rem.at(-1).name + '  ·  E')
    } else {
      change('pay', 'Pay ' + scannedTotal() + ' by card')
      till.refresh(scanned, getBag().length, 'ready')
    }
  }
  // Packs shrink to fit the basket and the bag. On the counter they stand at their own size,
  // or as large as one place in the bagging area allows.
  function measure(g, angle) {
    const box = new T.Box3(),
      turn = new T.Matrix4().makeRotationY(-angle)
    for (const o of g.children) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
      o.updateMatrix()
      box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrix).applyMatrix4(turn))
    }
    const w = box.max.x - box.min.x,
      d = box.max.z - box.min.z
    const small = g.scale.x
    return { small, full: Math.max(small, Math.min(1, 0.128 / w, 0.15 / d)), foot: -box.min.y }
  }
  function step(o) {
    if (!till || review.open || $('step').disabled) return
    if (stage === 'scan') {
      let rem = remaining()
      selected = rem.includes(o) ? o : rem.findLast((item) => stored.get(item).visible)
      piece = stored.get(selected)
      arms.attach(piece)
      half = halfWidth(piece, selected.angle)
      size = piece.userData.size = measure(piece, selected.angle)
      from = piece.position.clone()
      rot = piece.quaternion.clone()
      change('moving', 'Taking ' + selected.name + '…', true)
    } else if (stage === 'pay') {
      change('tap', 'Tap card  ·  E')
      till.refresh(scanned, getBag().length, 'tap')
      say(2)
    } else if (stage === 'tap') {
      change('paying', 'Reading card…', true)
      till.card.visible = true
    } else if (paid) postStep(o)
  }
  function leave(finished = false) {
    if (review.open) return review.close()
    if (!till || (paid && finished !== true) || (!paid && $('back').disabled)) return
    mini.hidden = touch.hidden = true
    mini.replaceChildren()
    if (!paid) quiet()
    document.body.classList.remove('checkout')
    $('controls').hidden = true
    $('receipt').hidden = true
    cam.position.copy(before)
    cam.quaternion.copy(origin)
    cam.fov = cam.aspect < 1 ? 81 : 60
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    rig.detach()
    till.card.visible = false
    till.slip.visible = false
    till.laser.color.set(0xf03736)
    till.refresh()
    till = null
    done(paid, bags)
    scanned = []
  }
  function showItems(panel, final) {
    const count = scanned.length
    const amount = scannedTotal()
    const quantity = count + (count === 1 ? ' item' : ' items')
    panel.innerHTML = `
      <header>
        ${final
          ? '<button id="closeReceipt" aria-label="Close receipt" title="Close receipt"></button>'
          : ''}
        <h2 class="wordmark" aria-label="Sainsbury’s">${receiptMark}</h2>
        <b>${final ? 'Demo receipt' : 'Scanned items'} · Till 0${till.n}</b>
      </header>
      <section class="receiptLines" aria-label="${final ? 'Purchased' : 'Scanned'} items" tabindex="0">
        <div class="columns"><span>Product</span><span>Amount</span></div>
      </section>
      <footer>
        <div class="total"><span>${final ? 'Total' : 'Subtotal'} · ${quantity}</span><span>${amount}</span></div>
        ${final
          ? `<div class="approved">Paid by card · ${amount}</div>
             <span class="cardDetails">Contactless •••• 0348</span>
             <div class="barcode" aria-hidden="true"></div>`
          : '<button type="button" autofocus>Back to checkout</button>'}
      </footer>`
    const list = panel.querySelector('.receiptLines')
    for (const line of purchaseLines(scanned)) {
      const row = document.createElement('div')
      const label = document.createElement('span')
      label.textContent = line.name
      if (line.units.length > 1) {
        const unitPrice = document.createElement('small')
        unitPrice.textContent = line.units.length + ' × ' + price(line.units[0].price)
        label.append(unitPrice)
      }
      const value = document.createElement('span')
      value.textContent = price(line.amount)
      row.append(label, value)
      list.append(row)
    }
    if (!final) panel.querySelector('button').onclick = () => review.close()
  }
  function scan() {
    let reach = ease(t / 0.47),
      grab = ease((t - 0.29) / 0.22),
      lift = ease((t - 0.46) / 0.42),
      across = ease((t - 0.86) / 0.53),
      sweep = ease((t - 1.35) / 0.47),
      move = ease((t - 1.77) / 0.48),
      lower = ease((t - 2.23) / 0.3),
      release = ease((t - 2.41) / 0.23),
      withdraw = ease((t - 2.53) / 0.46)
    let i = hit ? scanned.length - 1 : scanned.length
    let dest = V(
      0.343 + (i % 4) * 0.133,
      0.033 + size.foot * size.full,
      0.027 + Math.floor((i % 12) / 4) * 0.14,
    )
    const inCart = rig.kind === 'trolley'
    let a = from.clone()
    if (inCart)
      a.lerp(V(from.x, 0.26, from.z), ease((t - 0.46) / 0.25)).lerp(
        V(-0.45, 0.444, 0.094),
        ease((t - 0.71) / 0.36),
      )
    else a.lerp(V(-0.45, 0.444, 0.094), lift)
    a.lerp(V(-0.135, 0.213, 0.13), across)
      .lerp(V(0.127, 0.195, 0.127), sweep)
      .lerp(dest.clone().setY(0.38), move)
      .lerp(dest, lower)
    const q = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -selected.angle)
    piece.position.copy(a)
    piece.quaternion.copy(rot).slerp(q, lift)
    piece.rotateX(-0.13 * lift - 0.17 * across + 0.3 * move)
    piece.rotateZ(-0.18 * across + 0.18 * move)
    const grown = T.MathUtils.lerp(size.small, size.full, across)
    piece.scale.setScalar(grown)
    let grip = grab * (1 - release)
    // Follow the pack with a palm on its side. The free hand rests out of the way.
    const grasp = hands.beside('right', a, (half * grown) / size.small, { down: 0.55 - 0.4 * across + 0.25 * lower, open: 1 - grip })
    grasp.at.y += 0.05 * Math.sin(reach * pi) + 0.07 * Math.sin(withdraw * pi)
    hands.set('right', null, grasp, withdraw > 0 ? 1 - withdraw : reach)
    if (t >= 0.46 && t < 2.46 && !piece.userData.lifted) {
      piece.userData.lifted = true
      fx('lift')
      status('Scanning…')
    }
    if (t >= 1.57 && !hit) {
      hit = true
      scanned.push(selected)
      fx('scan')
      till.laser.color.set(0x54ff76)
      till.refresh(scanned, getBag().length, 'scan', remaining().at(-1))
      till.sweep(0.5, true)
      status(selected.name + '  ·  ' + price(selected.price))
      if (scanned.length === 1 && getBag().length > 1) say(1)
    }
    if (t < 1.57) till.sweep(sweep, false)
    if (t >= 1.57 && t < 1.83) till.laser.color.set(0x54ff76)
    if (t >= 1.83) till.laser.color.set(0xf03736)
    if (t >= 2.46 && piece.userData.lifted) {
      piece.userData.lifted = false
      fx('place')
      if (i >= 12) stored.get(scanned[i - 12]).visible = false
    }

    if (t >= 3) {
      const pool = remaining(),
        free = from.clone()
      const next = pool.findLast((o) => !stored.get(o).visible)
      if (next) {
        const g = stored.get(next)
        g.position.copy(bin.worldToLocal(arms.localToWorld(free)))
        g.position.y = rig.kind === 'trolley' ? (next.fruit ? -0.29 : -0.19) : next.fruit ? -0.136 : -0.106
        g.visible = true
      }
      ready()
    }
  }
  function payment() {
    let card = till.card
    let up = ease(t / 0.59),
      tap = ease((t - 0.55) / 0.58),
      away = ease((t - 1.66) / 0.83)
    let pos = V(0.25, -0.14, 0.75)
      .lerp(V(0.16, 0.345, 0.42), up)
      .lerp(V(0.456, 0.377, -0.146), tap)
      .lerp(V(0.435, -0.14, 0.76), away)
    card.position.copy(pos)
    card.rotation.set(-0.14 - 0.41 * tap, -0.22 * (1 - tap), 0.09 * (1 - tap))
    const edge = V(0.034, -0.014, 0.001).applyQuaternion(card.quaternion).add(pos)
    hands.set('right', null, hands.pinch('right', edge), ease(t / 0.3) * (1 - ease((t - 2.1) / 0.4)))
    if (t >= 1.13 && !hit) {
      hit = true
      fx('tap')
      status('Processing…')
    }
    if (t >= 2.05 && !paid) {
      paid = true
      fx('ok')
      say(3)
      till.refresh(scanned, scanned.length, 'paid')
      status('Payment accepted')
    }
    if (t >= 2.52 && !till.slip.visible) {
      card.visible = false
      till.slip.visible = true
      fx('print')
    }
    till.slip.scale.y = Math.max(0.001, ease((t - 2.52) / 0.8))
    if (t >= 3.91) {
      say(4)
      showItems($('receipt'), true)
      nextStage()
    }
  }
  let bags = [],
    packed = [],
    activeBag,
    slipStart,
    slipRot,
    oldBag
  const bagPos = V(-0.274, 0.067, 0.201)
  // Fingers inside the rim, thumb outside.
  const rim = (side, b) =>
    hands.beside(
      side,
      b.position.clone().add(V(0, BAG.height * 0.9 * b.scale.y, 0.03 * b.scale.z)),
      (BAG.width / 2 + 0.003) * b.scale.x,
      { down: 0.35 },
    )
  const unpacked = () => scanned.filter((o) => !packed.includes(o) && stored.get(o).visible)
  function nextStage() {
    let rem = unpacked()
    if (packed.length === scanned.length) change('takeReceipt', 'Take receipt  ·  E')
    else if (!activeBag || activeBag.userData.goods.length === 6)
      change('open', 'Open bag ' + (bags.length + 1) + '  ·  E')
    else change('pack', 'Pack ' + rem[0].name + '  ·  E')
    $('more').hidden = !(stage === 'pack' && activeBag.userData.goods.length)
    till.refresh(scanned, scanned.length, stage === 'takeReceipt' ? 'receipt' : stage, null, packed.length)
  }
  function openBag() {
    oldBag = activeBag
    activeBag = carrier(arms)
    bags.push(activeBag)
    activeBag.scale.set(0.94, 0.96, 0.07)
    dropStraps(activeBag, 1)
    activeBag.position.set(0.3, -0.62, 0.5)
    change('opening', 'Opening bag…', true)
    foley('open')
  }
  function postStep(o) {
    if (stage === 'open') openBag()
    else if (stage === 'pack') {
      const rem = unpacked()
      selected = rem.includes(o) ? o : rem[0]
      piece = stored.get(selected)
      from = piece.position.clone()
      half = halfWidth(piece, selected.angle)
      size = piece.userData.size
      change('packing', 'Packing ' + selected.name + '…', true)
    } else if (stage === 'takeReceipt') {
      slipStart = till.slip.position.clone()
      slipRot = till.slip.quaternion.clone()
      change('pulling', 'Taking receipt…', true)
    } else if (stage === 'collect') {
      // Match the carry order to the counter: front left, right, rear left.
      if (bags.length > 2) {
        const [front, rear, current] = bags.splice(-3)
        bags.unshift(front, current, rear)
      }
      $('receipt').hidden = true
      change('lifting', 'Picking up bags…', true)
      foley('liftBag')
    }
  }
  function postFrame() {
    if (!bags.length) return
    bin.visible = false
    let b = activeBag
    const settled = ['open', 'pack', 'packing'].includes(stage)
    if (settled) hands.set('left', rim('left', b))
    if (stage === 'opening') {
      let open = ease((t - 0.62) / 0.5),
        bring = ease(t / 0.56)
      if (oldBag) {
        oldBag.position.lerpVectors(bagPos, V(-0.644, 0.029, 0.026), bring)
        oldBag.rotation.y = -0.18 * bring
        oldBag.scale.setScalar(1 - 0.17 * bring)
      }
      if (bags.length > 2) {
        const front = bags[bags.length - 3]
        front.position.z = 0.026 + 0.252 * ease(t / 0.48)
        front.rotation.y = -0.18 * (1 - ease(t / 0.48))
      }
      if (bags.length > 3) bags[bags.length - 4].visible = false
      if (bags.length === 1) {
        if (rig.kind === 'trolley') {
          bin.visible = true
          bin.position.copy(endBin)
        } else {
          bin.visible = t < 0.66
          bin.position.lerpVectors(endBin, V(-1.32, -0.05, -0.06), ease(t / 0.65))
        }
      }
      // The right hand brings a flat bag up from the shelf below, then both hands pull it open.
      b.position.lerpVectors(V(0.3, -0.62, 0.5), bagPos, bring)
      b.position.y += 0.13 * Math.sin(pi * bring)
      b.rotation.z = -0.3 * (1 - bring)
      b.scale.set(0.94 + 0.06 * open, 0.96 + 0.04 * open, 0.07 + 0.93 * open)
      hands.set('right', null, rim('right', b), ease(t / 0.12) * (1 - ease((t - 1.16) / 0.42)))
      hands.set('left', null, rim('left', b), ease((t - 0.34) / 0.3))
      if (t > 1.62) nextStage()
    } else if (stage === 'packing') {
      let a = ease(t / 0.41),
        up = ease((t - 0.4) / 0.41),
        cross = ease((t - 0.77) / 0.64),
        down = ease((t - 1.38) / 0.39),
        back = ease((t - 1.76) / 0.51)
      let dest = bagSlot(b.userData.goods.length, selected.fruit).add(bagPos)
      let pt = from
        .clone()
        .lerp(from.clone().setY(0.46), up)
        .lerp(dest.clone().setY(0.49), cross)
        .lerp(dest, down)
      pt.y += 0.04 * Math.sin(cross * pi)
      piece.position.copy(pt)
      piece.rotation.z = -0.13 * Math.sin(pi * cross)
      const kept = T.MathUtils.lerp(size.full, size.small, ease((cross + down) / 1.6))
      piece.scale.setScalar(kept)
      const grasp = hands.beside('right', pt, (half * kept) / size.full, {
        down: 0.35 + 0.4 * cross,
        open: 1 - ease((t - 0.23) / 0.2) * (1 - ease((t - 1.66) / 0.23)),
      })
      grasp.at.y += 0.09 * Math.sin(back * pi)
      hands.set('right', null, grasp, back > 0 ? 1 - back : a)
      if (t >= 0.4 && !piece.userData.lifted) {
        piece.userData.lifted = true
        fx('lift')
      }
      if (t >= 1.65 && !hit) {
        hit = true
        foley('drop')
        foley('brush')
      }
      if (t > 2.3) {
        b.attach(piece)
        b.userData.goods.push(selected)
        packed.push(selected)
        let next = scanned.find((o) => !packed.includes(o) && !stored.get(o).visible)
        if (next) {
          let g = stored.get(next)
          g.position.x = from.x
          g.position.z = from.z
          g.visible = true
        }
        nextStage()
      }
    } else if (stage === 'pulling') {
      let slip = till.slip,
        a = ease(t / 0.59),
        pull = ease((t - 0.57) / 0.33),
        read = ease((t - 0.83) / 0.58),
        pocket = ease((t - 2.09) / 0.68)
      slip.position.copy(slipStart)
      slip.position.y += pull * 0.101
      slip.position.lerp(V(0.062, 0.223, 0.5), read).lerp(V(0.266, -0.31, 0.602), pocket)
      slip.rotation.set(-0.16 - 0.36 * read, -0.08 * read, 0.14 * pull - 0.23 * read)
      const grip = V(0.06, 0.13, 0.002).applyQuaternion(slip.quaternion).add(slip.position)
      hands.set('right', null, hands.pinch('right', grip), a * (1 - ease((t - 2.5) / 0.34)))
      hands.set('left', rim('left', b), hands.idle('left'), ease(t / 0.6))
      if (t > 0.58 && !hit) {
        foley('tear')
        hit = true
      }
      if (t > 2.08 && slip.userData.stowing !== true) {
        slip.userData.stowing = true
        foley('paper')
      }
      if (t > 2.84) {
        slip.visible = false
        slip.position.copy(slipStart)
        slip.quaternion.copy(slipRot)
        slip.userData.stowing = false
        till.refresh(scanned, scanned.length, 'collect')
        mini.hidden = true
        $('receipt').hidden = false
        $('receipt').querySelector('.receiptLines').focus({ preventScroll: true })
        change('collect', 'Pick up ' + (bags.length === 1 ? 'bag' : bags.length + ' bags') + '  ·  E')
      }
    } else if (stage === 'lifting') {
      let a = ease(t / 0.5),
        up = ease((t - 0.46) / 0.63),
        turn = ease((t - 1.02) / 0.87)
      let first = bags.length === 1 ? bagPos : V(-0.644, 0.029, 0.026)
      const paired = bags.length > 2
      const positions = [paired ? V(-0.644, 0.029, 0.278) : first, bagPos, first]
      for (let i = 0; i < Math.min(3, bags.length); i++) {
        const g = bags[i],
          s = i === 1 ? 1 : -1
        g.position.lerpVectors(positions[i], V(s * 0.31, 0.1, i === 2 ? 0.018 : 0.309), up)
        g.position.y += 0.064 * Math.sin(pi * up)
        g.scale.setScalar(i !== 1 && bags.length > 1 ? 0.83 + 0.17 * up : 1)
        g.rotation.y = paired && i !== 1 ? 0 : -s * 0.12 * up
        // Bring both left handles together before lifting the bags.
        if (paired && i !== 1) g.rotation.x = (i === 2 ? 1 : -1) * 0.465 * a
        dropStraps(g, 1 - ease(t / 0.42))
        if (i === 2) continue
        let handle = g.localToWorld(V(...BAG.grip))
        arms.worldToLocal(handle)
        const side = i === 0 ? 'left' : 'right',
          sign = i === 0 ? 1 : -1
        const strap = {
          at: handle,
          axis: V(sign, 0, 0).applyQuaternion(g.quaternion),
          palm: hands.way(0.1 * sign, -0.97, -0.12),
          radius: 0.011,
          tilt: 0.1,
        }
        hands.set(side, null, strap, a)
      }
      if (t > 1.06) {
        rig.detach()
        cam.fov = T.MathUtils.lerp(cam.fov, cam.aspect < 1 ? 81 : 60, turn)
        cam.updateProjectionMatrix()

        cam.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-0.06, pi, 0, 'YXZ')), turn)
        cam.position.lerp(before, turn)
        cam.updateMatrixWorld()
      }
      if (t >= 1.91) leave(true)
    }
  }
  $('more').onclick = () => {
    if (stage === 'pack') openBag()
  }

  function frame(dt) {
    let size = cam.aspect + ':' + innerHeight + ':' + cam.fov
    if (!dirty && !$('step').disabled && size === lastSize && lean.length() < 0.002 && settled()) return false
    lastSize = size
    dirty = false
    t += dt
    pose(dt)
    let a = stage === 'entry' ? ease((t - 0.18) / 0.78) : 1
    if (rig.kind === 'trolley') {
      bin.position.lerpVectors(startBin, endBin, a)
      bin.position.z += 0.82 * Math.sin(pi * a)
      bin.rotation.set(0, 0, 0)
    } else {
      bin.position.lerpVectors(startBin, endBin, a)
      bin.rotation.set(0.1 * (1 - a), 0, 0)
      rig.fold(stage === 'entry' ? 0 : ease((folded += dt * 2.4)))
    }
    const handle = rig.kind === 'trolley' ? V(-0.165, 0.046, 0.495) : V(...BASKET_GRIP)
    const bar = {
      at: handle.applyQuaternion(bin.quaternion).add(bin.position),
      axis: hands.way(1, 0, 0),
      palm: hands.way(0, -0.95, 0.25),
      radius: rig.kind === 'trolley' ? 0.021 : 0.0135,
      tilt: 0.12,
    }
    hands.set('left', bar, hands.idle('left'), stage === 'entry' ? ease((a - 0.68) / 0.32) : 1)
    hands.set('right')
    if (stage === 'entry' && t >= 0.98) {
      fx('place')
      ready()
    } else if (stage === 'moving') scan()
    else if (stage === 'paying') payment()
    else if (paid) postFrame()
    guide()
    return true
  }
  let lastSize = ''
  function click(e) {
    if ($('step').disabled) return
    let ray = new T.Raycaster()
    ray.setFromCamera({ x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 }, cam)
    if (stage === 'scan') {
      for (let o of remaining().reverse()) {
        let g = stored.get(o)
        if (g.visible && ray.intersectObject(g, true).length) return step(o)
      }
      if (
        ray.intersectObject(till.glass).length ||
        ray.intersectObject(bin, true).length ||
        ray.intersectObject(till.kiosk, true).length
      )
        return step()
    }
    if (stage === 'open' && ray.intersectObject(till.root, true).length) return step()
    if (stage === 'pack') {
      const pick = unpacked()
        .flatMap((o) => ray.intersectObject(stored.get(o), true).map((h) => ({ o, d: h.distance })))
        .sort((a, b) => a.d - b.d)[0]
      if (pick) return step(pick.o)
      if (ray.intersectObject(activeBag, true).length) return step()
    }
    if (stage === 'takeReceipt' && ray.intersectObject(till.slip, true).length) return step()
    if (stage === 'collect' && bags.some((b) => b.visible && ray.intersectObject(b, true).length))
      return step()
    if (stage === 'tap' && ray.intersectObject(till.pin, true).length) return step()
    if (
      stage === 'pay' &&
      (ray.intersectObject(till.kiosk, true).length || ray.intersectObject(till.pin, true).length)
    )
      step()
  }
  $('step').onclick = () => step()
  $('back').onclick = leave
  return {
    overlay() {
      if (till && stage === 'lifting' && t > 1.06) rig.carry(bags, 0, 1 - ease((t - 1.06) / 0.85))
    },
    get active() {
      return !!till
    },
    begin,
    step,
    leave,
    frame,
    click,
  }
}
