import * as T from 'three'
import { glyph } from './glyphs.js'
import { firstFresh, firstPack, products } from './stock.js'
import { wordmark } from './branding.js'

const font = 'MaryAnn,"Mary Ann",Nunito,Arial'
const ink = '#222025',
  plum = '#472079',
  orange = '#ed6500'
const offers = new Set([
  1, 6, 9, 12, 17, 20, 25, 29, 33, 37, 41, 44, 47, 51, 54, 58, 61, 65, 70, 71, 75, 79, 81, 83, 87, 91, 95,
  100, 102, 104, 109, 112, 117, 121, 125, 129, 134,
])
const onOffer = (id) => offers.has(id) || (id >= firstFresh && id < firstPack && id % 5 === 1)
const pounds = (p) => (p < 100 ? p + 'p' : '£' + (p / 100).toFixed(2))
function unit(name, pence, id) {
  const m = name.match(/(?:(\d+)\s*x\s*)?(\d+)\s*(g|ml|L)$/i)
  if (!m) return (id >= 36 && id <= 39) || id >= 139 ? 'Each' : 'Per pack'
  const unit = m[3].toLowerCase()
  const weight = unit === 'g'
  const quantity = Number(m[1] || 1) * Number(m[2])
  const amount = (pence * (weight ? 100 : unit === 'ml' ? 1000 : 1)) / quantity
  return (
    (amount >= 100 ? '£' + (amount / 100).toFixed(2) : Number(amount.toFixed(1)) + 'p') +
    (weight ? ' / 100g' : ' / litre')
  )
}
// Internal shelf references, independent of the manufacturers’ product codes.
function barcode(c, id) {
  const left = [
    '0001101',
    '0011001',
    '0010011',
    '0111101',
    '0100011',
    '0110001',
    '0101111',
    '0111011',
    '0110111',
    '0001011',
  ]
  let code = String(2001000 + id)
  code += (10 - ([...code].reduce((n, d, i) => n + d * (i % 2 ? 1 : 3), 0) % 10)) % 10
  const bits = [...code].map((d) => left[d])
  const bars =
    '101' +
    bits.slice(0, 4).join('') +
    '01010' +
    bits
      .slice(4)
      .join('')
      .replace(/[01]/g, (v) => 1 - v) +
    '101'
  c.fillStyle = ink
  for (let i = 0; i < bars.length; i++) if (bars[i] === '1') c.fillRect(16 + 2 * i, 110, 2, 26)
  c.font = '600 15px ' + font
  c.fillText(code, 47, 152)
}
function print(c, id) {
  const [name, price] = products[id],
    offer = onOffer(id)
  c.fillStyle = '#fffcf5'
  c.fillRect(0, 0, 480, 160)
  c.fillStyle = ink
  c.font = '800 26px ' + font
  let a = name,
    b = ''
  if (c.measureText(a).width > 247) {
    const words = name.split(' ')
    a = words.shift()
    while (words.length && c.measureText(a + ' ' + words[0]).width < 247) a += ' ' + words.shift()
    b = words.join(' ')
  }
  c.fillText(a, 14, b ? 31 : 46, 247)
  if (b) c.fillText(b, 14, 59, 247)
  c.fillStyle = '#474447'
  c.font = '700 20px ' + font
  c.fillText(unit(name, price, id), 14, 86, 248)
  c.fillStyle = '#cac6c1'
  c.fillRect(14, 97, 243, 2)
  barcode(c, id)
  wordmark(c, 160, 118, 99, ink)
  c.fillStyle = offer ? plum : '#f7f4ed'
  c.fillRect(272, 0, 208, 160)
  if (offer) {
    c.fillStyle = '#fff'
    c.font = '900 24px ' + font
    c.textAlign = 'center'
    c.fillText('Nectar Prices', 376, 32)
    c.fillStyle = '#ffdb36'
    c.beginPath()
    c.roundRect(280, 44, 192, 107, 18)
    c.fill()
  }
  c.fillStyle = ink
  c.textAlign = 'center'
  c.font = '900 78px ' + font
  c.fillText(pounds(price), 376, offer ? 122 : 108, offer ? 177 : 194)
  const glare = c.createLinearGradient(0, 0, 0, 160)
  for (const [k, v] of [
    [0, '#15111552'],
    [0.045, '#fff5'],
    [0.09, '#fff0'],
    [0.94, '#0000'],
    [1, '#0002'],
  ])
    glare.addColorStop(k, v)
  c.fillStyle = glare
  c.fillRect(0, 0, 480, 160)
}
const contents = [
  'Apples   •   Citrus   •   Peaches',
  'Fruit juices   •   Milk',
  'Cereals   •   Muesli   •   Oats',
  'Pasta   •   Rice   •   Soup   •   Pulses',
  'Tea   •   Coffee   •   Cleaning   •   Paper',
  'Cookies   •   Crisps   •   Popcorn',
  'Chocolate   •   Toiletries   •   Pets',
  'Juice   •   Cola   •   Soft drinks',
]
export function aisleBoard(api, index, x, z, title) {
  const { box, texture, form, plane } = api
  const y = 2.91,
    w = 3.54,
    h = 0.746
  const board = texture(1136, 240, (c, W, H) => {
    const panel = c.createLinearGradient(0, 0, 0, H)
    panel.addColorStop(0, '#474441')
    panel.addColorStop(0.41, '#373532')
    panel.addColorStop(1, '#282627')
    c.fillStyle = panel
    c.fillRect(0, 0, W, H)
    c.fillStyle = orange
    c.fillRect(0, 0, 234, H)
    c.fillStyle = 'white'
    c.fillStyle = '#fffd'
    c.fillRect(0, 0, W, 2)
    c.fillStyle = '#0003'
    c.fillRect(234, 0, 5, H)
    c.fillStyle = 'white'
    c.font = '800 182px ' + font
    c.textAlign = 'center'
    c.fillText(index + 1, 117, 181)
    c.textAlign = 'left'
    c.font = '800 99px ' + font
    c.fillText(title, 276, 115, 820)
    c.fillStyle = '#eeeae5'
    c.font = '600 48px ' + font
    c.fillText(contents[index], 280, 193, 814)
    c.fillStyle = '#ffffff38'
    c.fillRect(280, 137, 808, 2)
    c.fillStyle = '#120a1033'
    c.fillRect(0, H - 6, W, 6)
    for (const x of [14, W - 14])
      for (const y of [13, H - 14]) {
        c.fillStyle = '#0005'
        c.beginPath()
        c.arc(x, y, 5, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = '#f3f0dc99'
        c.fillRect(x - 2, y - 3, 4, 3)
      }
  })
  board.transparent = false
  for (const side of [-1, 1]) {
    const pole = x + side * 1.39
    box(pole, 3.65, z, 0.018, 0.764, 0.018, 0x676869)
    box(pole, 3.317, z, 0.095, 0.082, 0.062, 0x454449)
    box(pole, 3.97, z, 0.14, 0.047, 0.12, 0x727271)
    form(plane, x, y, z + 0.045 * side, w, h, 1, board, side === 1 ? 0 : Math.PI)
  }
  box(x, y, z, w + 0.024, h + 0.022, 0.084, 0x242425)
  box(x, y + h / 2 + 0.009, z, w + 0.04, 0.016, 0.097, 0x817e7c)
}
export function shelfLabels({ scene, box, texture }) {
  // One atlas and one draw call for every shelf label, including the end bays.
  const uv = [],
    positions = [],
    ids = []
  // Twelve columns keep the sheet inside the texture limit of older graphics chips.
  const cols = 12,
    k = 0.68,
    width = cols * 496 * k,
    height = Math.ceil((Math.ceil(products.length / cols) * 176 * k) / 4) * 4
  const material = texture(width, height, (c) => {
    products.forEach((_, id) => {
      c.save()
      c.scale(k, k)
      c.translate((id % cols) * 496 + 8, Math.floor(id / cols) * 176 + 8)
      print(c, id)
      c.restore()
    })
  })
  material.transparent = false
  material.alphaTest = 0
  function ticket(id, x, y, z, rot) {
    const s = Math.sin(rot),
      c = Math.cos(rot),
      w = 0.204,
      h = 0.068
    const u = (id % cols) * 496 + 8,
      v = Math.floor(id / cols) * 176 + 8
    // Small moulded lips and a dark backing behind the printed insert.
    box(x, y - 0.009, z, w + 0.01, h + 0.012, 0.008, 0x303036, rot)
    box(x + s * 0.006, y + 0.028, z + c * 0.006, w + 0.012, 0.006, 0.012, 0xd8d7d2, rot)
    for (const [i, j] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      positions.push(
        x + c * (i - 0.5) * w + s * 0.006,
        y + (j - 0.5) * h - 0.009,
        z - s * (i - 0.5) * w + c * 0.006,
      )
      uv.push(((u + 480 * i) * k) / width, 1 - ((v + 160 * (1 - j)) * k) / height)
    }
    ids.push(id)
  }
  const geo = new T.BufferGeometry()
  const labels = new T.Mesh(geo, material)
  function finish() {
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    scene.add(labels)
  }
  const dialog = document.createElement('dialog')
  dialog.id = 'priceCheck'
  dialog.innerHTML =
    '<form method="dialog"><header>Shelf price<button aria-label="Close price label" autofocus></button></header><canvas width="960" height="320"></canvas><small></small></form>'
  document.body.append(dialog)
  const canvas = dialog.querySelector('canvas'),
    ctx = canvas.getContext('2d')
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
  }
  function inspect(id) {
    const [name, price] = products[id]
    const text = name + ' · ' + pounds(price) + ' · ' + unit(name, price, id)
    dialog.setAttribute('aria-label', text)
    canvas.setAttribute('aria-label', text)
    ctx.save()
    ctx.scale(2, 2)
    print(ctx, id)
    ctx.restore()
    dialog.querySelector('small').textContent = onOffer(id)
      ? 'Nectar price applied automatically in this game.'
      : 'Price shown is for one item.'
    dialog.showModal()
  }
  function hit(ray, p) {
    const result = ray.intersectObject(labels, false)[0]
    if (result && result.point.distanceTo(p) < 2.45) return ids[Math.floor(result.faceIndex / 2)]
  }
  return { ticket, finish, hit, inspect, dialog }
}

// Both faces of the entrance gantry sit inside the shop, above the trolley lane.
export function entryLane({ texture, form, plane, box, cyl, light }) {
  const frame = 0x303132
  const strip = light(0xfff7de)
  const indicator = light(0x6affac)
  const railPanel = texture(384, 156, (c, w, h) => {
    c.fillStyle = '#173e33'
    c.fillRect(0, 0, w, h)
    glyph(c, 'up', 64, 78, 100)
    c.fillStyle = '#fff'
    c.font = '800 84px ' + font
    c.fillText('Entry', 132, 106, 226)
  })
  const z = -1.82
  box(0, 2.914, z, 2.68, 0.493, 0.112, frame)
  box(0, 2.684, z, 2.5, 0.012, 0.123, strip)
  for (const dir of [-1, 1]) {
    const entering = dir === 1
    const material = texture(1088, 180, (c, w, h) => {
      c.fillStyle = entering ? '#343231' : '#154637'
      c.fillRect(0, 0, w, h)
      c.fillStyle = entering ? orange : '#286b54'
      c.fillRect(0, 0, 184, h)
      glyph(c, 'up', 92, h / 2, 132)
      c.fillStyle = '#fff'
      c.textBaseline = 'middle'
      c.font = '800 94px ' + font
      c.fillText(entering ? 'Entry' : 'Exit', 224, h / 2 + 3)
      c.fillStyle = '#fff5'
      c.fillRect(533, 35, 2, 110)
      c.font = '700 51px ' + font
      c.fillStyle = '#fff'
      c.fillText(entering ? 'Baskets' : 'Trolleys', 587, h / 2 + 2, 326)
      c.save()
      c.translate(992, h / 2)
      c.scale(-1, 1)
      glyph(c, 'arrow', 0, 0, 85)
      c.restore()
      c.fillStyle = '#ffffff27'
      c.fillRect(0, 0, w, 4)
      c.fillStyle = '#120f0c30'
      c.fillRect(0, h - 5, w, 5)
    })
    material.transparent = false
    // Baskets are on the left when entering. On the way out trolleys
    // are also to the left in the viewer's frame, across the sliding doors.
    form(plane, 0, 2.918, z + dir * 0.059, 2.626, 0.434, 1, material, entering ? 0 : Math.PI)
    cyl(dir * 1.096, 3.581, z, 0.018, 0.871, 0x848582)
    box(dir * 1.096, 3.166, z, 0.071, 0.042, 0.069, frame)
    const x = dir * 1.21
    for (const end of [-1.3, -2.22]) {
      cyl(x, 0.968, end, 0.094, 0.018, indicator)
      cyl(x, 0.984, end, 0.093, 0.016, frame)
      box(x, 0.814, end + 0.038, 0.04, 0.026, 0.009, 0x0f191b)
    }
    for (const y of [0.42, 0.77]) box(x, y, -1.76, 0.06, 0.012, 0.886, 0x555b5a)
    box(x, 0.678, -1.286, 0.326, 0.155, 0.044, frame)
    form(plane, x, 0.678, -1.262, 0.305, 0.125, 1, railPanel)
  }
}
