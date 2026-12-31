import * as T from 'three'
import { mobile } from './mobile.js'
import { firstFresh, firstPack, firstShot, products } from './stock.js'
import { shotIndex } from './packshots.js'
import { looseShape } from './greengrocer.js'
import { everydayId } from './household.js'
import { dimensions } from './real.js'

const scans = ['yogurt', 'eggs', 'water', 'wine', 'ketchup', 'jam', 'snack', 'laundry']
const counter = new Map(products.slice(firstFresh, firstShot).map((p, i) => [p[8].model, firstFresh + i]))
export function productId(token) {
  if (typeof token === 'number') return token
  if (/^\d+$/.test(token)) return Number(token)
  if (shotIndex.has(token)) return firstShot + shotIndex.get(token)
  if (scans.includes(token)) return firstPack + scans.indexOf(token)
  // Packets share a few names with the served counters. The packet comes first on a shelf.
  const packet = everydayId(token)
  return packet >= firstPack + scans.length ? packet : counter.get(token)
}

// How a product stands on the shelf: metres, stacking, and whether it comes in a display tray.
export function packing(id) {
  const p = products[id],
    shape = p[8]?.shape || p[4]
  if (id === 2) return { w: 0.094, h: 0.262, d: 0.094, stack: 1, tray: false, type: 'bottle' }
  if (id < 40) {
    if (id < 20) return { w: 0.172, h: 0.29, d: 0.09, stack: 1, tray: false, type: id < 4 ? 'carton' : 'box' }
    if (id === 25 || id === 26) return { w: 0.112, h: 0.12, d: 0.112, stack: 9, tray: true, type: 'pot' }
    if (id === 27) return { w: 0.15, h: 0.1, d: 0.07, stack: 9, tray: true, type: 'tray' }
    if (id < 24 || id > 31) return { w: 0.172, h: 0.225, d: 0.115, soft: true, stack: 1, tray: id > 31, type: 'bag' }
    return { w: 0.166, h: id === 24 ? 0.19 : 0.236, d: 0.052, stack: 1, tray: true, type: 'tray' }
  }
  if (id >= 40 && id < 57) {
    const tea = id >= 46 && id < 50
    const [w, h, d] = dimensions(id, tea ? 0.143 : id < 46 ? (id === 42 ? 0.232 : 0.286) : 0.262)
    return { w, h, d, stack: tea ? 3 : 1, tray: false }
  }
  const [w, h, d] = p.slice(5, 8).map((v) => v / 1000)
  const soft = shape === 'pouch'
  const jar = ['jar', 'bottle', 'sauce', 'squeeze', 'spray', 'pump'].includes(shape)
  const loose = shape === 'loose'
  return {
    w, h, d, soft, loose,
    most: p[8]?.model === 'eggs' ? 1 : 9,
    stack: soft && h > 0.14 ? 1 : jar || loose || (shape === 'model' && h > 0.17) ? 1 : 9,
    tray: soft || shape === 'bar' || shape === 'roll' || (jar && w < 0.12) || (shape === 'box' && h < 0.1) || (p[4] === 'model' && h < 0.09 && !p[8].shape),
  }
}

// Deterministic, so the shop looks the same on every visit.
const chance = (n) => {
  const s = Math.sin(n * 12.9898 + 4.1) * 43758.5453
  return s - Math.floor(s)
}

export function shelving(api, place) {
  const { box, form, ticket } = api
  const plane = api.plane
  const kraft = 0xb98f60,
    inner = 0xa47a4c
  // One shelf. (x, z) is the middle of its front edge, rot the way it faces.
  return function run({ x, z, y, rot, span, depth, clear, tokens, seed = 0, cabinet = false, mess = 1, label = 0.05, most = 4, trays = true }) {
    const out = [Math.sin(rot), Math.cos(rot)],
      along = [Math.cos(rot), -Math.sin(rot)]
    const at = (u, back) => [x + along[0] * u - out[0] * back, z + along[1] * u - out[1] * back]
    const lines = tokens.map((token) => {
      const id = productId(token),
        size = packing(id)
      const pitch = size.w * (size.soft ? 0.95 : 1) + (size.loose || size.w < 0.1 ? 0.007 : 0.004)
      return { id, ...size, pitch, n: 1 }
    })
    // Widen the narrowest run until the shelf is full. Drop a line if they cannot all fit.
    let used = lines.reduce((t, l) => t + l.pitch, 0)
    while (used > span && lines.length > 1) used -= lines.pop().pitch
    for (;;) {
      const next = lines.filter((l) => used + l.pitch <= span).sort((a, b) => a.n * a.pitch - b.n * b.pitch)[0]
      if (!next) break
      next.n++
      used += next.pitch
    }
    const slack = (span - used) / lines.length
    let u = -span / 2
    lines.forEach((line, k) => {
      const { id, w, h, d, n, pitch, soft, loose } = line
      const key = seed * 31 + k * 7.3
      const width = n * pitch,
        mid = u + slack / 2 + width / 2
      u += width + slack
      const boxed = trays && line.tray && chance(key + 1) < 0.86
      const lift = boxed ? 0.006 : 0,
        inset = boxed ? 0.022 : 0.008
      const step = d * (soft ? 0.72 : 1) + 0.006
      const levels = Math.max(1, Math.min(line.stack, Math.floor((clear - lift) / (h + 0.002))))
      const layers = Math.max(1, Math.min(mobile ? 2 : most, line.most ?? 9, Math.floor((depth - inset + 0.01) / step)))
      // A few lines have sold down since the morning. The tray or bare shelf shows.
      const low = mess && chance(key + 2) < 0.11 * mess
      const [tx, tz] = at(mid - width / 2 + Math.min(width / 2, 0.11), -label)
      ticket(id, tx, y - 0.022, tz, rot)
      if (boxed) {
        const tone = Number('0x' + products[id][2].slice(1))
        const deep = Math.min(depth, layers * step + 0.03)
        const parts = Math.max(1, Math.round(width / Math.max(0.2, pitch * 2)))
        const lip = Math.min(0.062, h * 0.28)
        const rear = Math.min(0.15, h * 0.62)
        for (let i = 0; i < parts; i++) {
          const pw = width / parts,
            c = mid - width / 2 + (i + 0.5) * pw
          const [fx, fz] = at(c, 0.006)
          box(fx, y + lip / 2, fz, pw - 0.004, lip, 0.004, tone, rot)
          const print = looseShape(products[id][8]?.model)
          if (print?.lip) {
            const [px, pz] = at(c, 0.0035)
            form(print.lip, px, y + lip / 2, pz, pw - 0.006, lip - 0.004, 1, print.material, rot)
          }
          const [mx, mz] = at(c, deep / 2)
          box(mx, y + 0.002, mz, pw - 0.004, 0.004, deep, inner, rot)
          for (const e of [-1, 1]) {
            // Low at the front, tall behind, as the tray was torn open.
            const [a, b] = at(c + e * (pw / 2 - 0.003), deep * 0.3)
            box(a, y + lip * 0.5, b, 0.003, lip, deep * 0.56, kraft, rot)
            const [q, r] = at(c + e * (pw / 2 - 0.003), deep * 0.78)
            box(q, y + rear / 2, r, 0.003, rear, deep * 0.44, kraft, rot)
          }
          const [bx, bz] = at(c, deep)
          box(bx, y + rear / 2, bz, pw - 0.004, rear, 0.003, kraft, rot)
        }
      }
      for (let a = 0; a < n; a++) {
        const r = chance(key + a * 3.7 + 9)
        // Shoppers take from the front, so gaps open there first.
        let gone = low ? Math.min(layers - 1, 1 + Math.floor(r * 3)) : r < 0.09 * mess && layers > 1 ? 1 : 0
        if (low && r > 0.72 && n > 1) gone = layers
        const v = mid + (a - (n - 1) / 2) * pitch
        for (let layer = gone; layer < layers; layer++) {
          const q = chance(key + a * 5.1 + layer * 2.3)
          let lower
          const high = Math.max(1, levels - (levels > 1 && layer === gone && q > 0.7 ? 1 + Math.floor((q - 0.7) * 8) : 0))
          for (let s = 0; s < high; s++) {
            const j = chance(key + a * 1.9 + layer * 4.7 + s * 8.3) - 0.5
            const slip = layer === gone ? Math.max(0, j) * 0.03 : 0
            const back = inset + d / 2 + layer * step + slip
            const [px, pz] = at(v + j * (soft ? 0.016 : 0.004), back)
            const turn = rot + j * (soft ? 0.26 : line.w < 0.1 ? 0.5 : 0.05)
            const options = { back: layer > gone || s > 0, cabinet, type: line.type }
            if (soft || line.type === 'tray') options.tilt = -0.07 - 0.16 * Math.abs(j) - (low ? 0.12 : 0)
            if (loose) Object.assign(options, { type: 'loose', size: [w, h, d], spin: turn, roll: [0, 0] })
            const unit = place(id, px, y + lift + s * (h + 0.0015), pz, turn, w, h, d, options)
            if (lower) lower.above = unit
            lower = unit
          }
        }
      }
      // Now and then a bag has been dropped back on top of the others.
      if (soft && mess && h < clear - 0.06 && chance(key + 5) < 0.2) {
        const [px, pz] = at(mid + (chance(key + 6) - 0.5) * width * 0.5, inset + d * 0.7)
        place(id, px, y + 0.03 + d * 0.35, pz, rot + (chance(key + 7) - 0.5) * 0.9, w, h, d * 0.8, { tilt: -0.5, back: true, cabinet })
      }
    })
  }
}
