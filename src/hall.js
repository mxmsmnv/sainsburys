import { chillerOpens } from './chiller.js'
import { colaPallet } from './cola.js'
import { foodHall } from './foodHall.js'
import { inHall } from './hallBounds.js'
import { coldName, coldRow, endRows, shelfRow } from './planogram.js'
import { packing, productId, shelving } from './shelving.js'
import { aisleBoard, entryLane } from './signage.js'
import { counter } from './service.js'
import { wordmark } from './branding.js'
import * as T from 'three'
import { stock, products, firstBake, firstGreen, firstPack } from './stock.js'
import { everydayId as sku } from './household.js'
import { heap, looseShape } from './greengrocer.js'

export function buildHall(api, images) {
  const { box, orb, cyl, form, plane, texture, sign, solid, light, contact, scene } = api
  const { place } = stock(api, images)
  const shelf = shelving(api, place)
  const pile = (...args) => heap(place, products, ...args)
  const pi = Math.PI,
    white = 0xfaf9f3,
    black = 0x212326,
    coal = 0x303236,
    metal = 0xaeb0ac,
    oak = 0xad794d
  const led = light(0xfffef8),
    green = light(0x45ffb3),
    rail = 0x48474a
  const fridges = [],
    ticket = api.ticket
  // Aisle lighting and suspended ceiling
  const ceiling = texture(1024, 32, (p, w, h) => {
    for (let i = 0; i < w; i++) {
      const x = (i / w - 0.5) * 23.92
      const distance = Math.abs(x - 2.3 * Math.round(x / 2.3))
      const lum = Math.round(177 + 52 * Math.exp(-distance * 2.9) + 8 * Math.cos(x * 0.27))
      p.fillStyle = 'rgb(' + lum + ',' + lum + ',' + (lum - 3) + ')'
      p.fillRect(i, 0, 1, h)
    }
  })
  ceiling.transparent = false
  box(0, 4.074, -12, 23.92, 0.13, 24, ceiling)
  for (let i = -10; i <= 10; i++) {
    box(i * 1.15, 4, -12, 0.014, 0.018, 24, 0x898989)
    if (i % 2 === 0)
      for (let j = 0; j < 8; j++) {
        let u = i * 1.15,
          v = -1.5 - 3 * j
        box(u, 3.882, v, 0.218, 0.114, 2.99, 0xd4d0c6)
        box(u, 3.817, v, 0.173, 0.027, 2.938, led)
        box(u, 3.887, v - 1.465, 0.192, 0.133, 0.046, white)
      }
  }
  for (let i = 1; i < 21; i++) box(0, 3.998, -i * 1.15, 23.91, 0.014, 0.014, 0x898989)
  for (let x of [-8.05, -3.45, 3.45, 8.05])
    for (let z of [-4.02, -12.07, -19]) {
      box(x, 3.98, z, 0.77, 0.037, 0.766, 0xa7a6a4)
      for (let i = 0; i < 5; i++)
        box(x, 3.963 - 0.012 * i, z, 0.695 - i * 0.108, 0.013, 0.69 - i * 0.108, 0xd9d9d5)
    }
  for (let i = 0; i < 6; i++) {
    const x = i % 2 ? 1.21 : -1.21,
      z = -1.3 - Math.floor(i / 2) * 0.46
    cyl(x, 0.483, z, 0.074, 0.956, metal)
    cyl(x, 0.932, z, 0.089, 0.076, 0x363639)
    cyl(x, 0.043, z, 0.15, 0.086, metal)
    if (i < 2) {
      box(x, 0.817, z - 0.466, 0.052, 0.062, 0.98, metal)
      box(x, 0.362, z - 0.466, 0.052, 0.04, 0.98, metal)
      solid(x, z - 0.46, 0.15, 1.07, 0.97)
    }
  }
  entryLane(api)
  // Customer service counter and promotional drinks pallet
  counter(api)
  colaPallet(api, place)
  for (let y of [0, 1]) {
    for (let side of [-1, 1])
      box(-5.58 + 2.52 * y + 0.94 * side, 3.72, -5.124, 0.012, 0.53, 0.012, metal)
    sign(
      y ? 'Taste the difference' : 'Everyday favourites',
      -5.58 + 2.52 * y,
      3.13,
      -5.124,
      2.36,
      0.76,
      y ? '#3b283a' : '#ed620c',
      'white',
      0,
      'normal',
      0.285,
    )
  }
  // Fresh produce island and overhead frame
  // Loose vegetables, each crate a different crop.
  const bins = [8, 13, 9, 15, 12, 14, 10, 16, 11, 20, 19].map((n) => firstGreen + n)
  function produce(x, z, count) {
    let width = count * 1.02
    solid(x, z, width + 0.12, 1.306)
    box(x, 0.208, z, width, 0.389, 1.299, black)
    box(x, 0.32, z, width + 0.034, 0.199, 1.32, 0xc5a179)
    box(x, 1, z, width, 1.51, 0.114, coal)
    box(x, 1.789, z, width + 0.071, 0.147, 0.65, 0x233331)
    for (let s of [-1, 1]) {
      const rot = s > 0 ? 0 : pi
      box(x + (s * width) / 2, 1.612, z, 0.052, 3.224, 0.062, 0xbba779)
      box(x + (s * width) / 2, 0.911, z, 0.081, 1.621, 1.289, black)
      for (let j = 0; j < count; j++)
        for (let row = 0; row < 3; row++) {
          let X = x + (j - (count - 1) * 0.5) * 1.02,
            Y = 0.438 + 0.425 * row,
            Z = z + s * (0.662 - 0.107 * row)
          let id = bins[(j + row * 4 + (s < 0 ? 5 : 0)) % bins.length]
          box(X, Y, Z - 0.254 * s, 0.99, 0.047, 0.512, black)
          box(X, Y + 0.027, Z, 0.994, 0.109, 0.036, rail)
          for (let u of [-0.477, 0.477]) box(X + u, Y + 0.099, Z - 0.251 * s, 0.029, 0.18, 0.5, 0x174443)
          ticket(id, X, Y + 0.028, Z + 0.023 * s, rot)
          pile(id, X, Y + 0.026, Z - s * 0.03, rot, 0.92, 0.45, { slope: 0.2 })
        }
    }
    for (let side of [-1, 1]) box(x + side * 0.89, 2.545, z, 0.015, 1.37, 0.018, metal)
    box(x, 2.19, z, 2.22, 0.43, 0.158, 0x392574)
    box(x, 3.234, z, width + 0.093, 0.055, 0.075, 0xbba779)
    for (let side of [-1, 1]) {
      sign(
        'Fresh for less',
        x,
        2.19,
        z + 0.087 * side,
        2.22,
        0.43,
        '#392574',
        'white',
        side === 1 ? 0 : pi,
        'bold',
        0.51,
      )
      sign(
        'Fruit & Veg',
        x,
        2.974,
        z + 0.121 * side,
        2.94,
        0.45,
        '#15564a',
        '#faf8ec',
        side === 1 ? 0 : pi,
        'bold',
        0.91,
      )
    }
  }
  function lunch(x, z) {
    sign('Meal deal £3.75', x, 1.93, z - 0.36, 1.2, 0.16, '#ed6500', 'white', pi, 'bold', 0.8)
    const [cheeseSticks, water] = [6, 2].map((n) => firstPack + n)
    const shelves = [
      [water, 131, water, 133],
      ['egg', cheeseSticks, 'cheese', cheeseSticks],
      ['chicken', 'egg', 'chicken', 'cheese'],
      ['cheese', 'chicken', 'egg', 'chicken'],
    ]
    shelves.forEach((ids, row) => {
      const y = 0.38 + row * 0.37,
        deep = 0.46 - row * 0.05,
        front = z + 0.24 - deep
      if (row) box(x, y - 0.012, z + 0.24 - deep / 2, 1.16, 0.018, deep, 0xc8cbca)
      box(x, y + 0.004, front - 0.008, 1.16, 0.07, 0.014, black)
      if (row) box(x, y - 0.026, front + 0.03, 1.1, 0.008, 0.02, led)
      ids.forEach((name, n) => {
        const id = typeof name === 'string' ? sku(name) : name
        const [w, h, d] = products[id].slice(5, 8).map((v) => v / 1000)
        const mid = x + (n - 1.5) * 0.288,
          count = Math.max(1, Math.floor(0.284 / (w + 0.004)))
        ticket(id, mid, y + 0.004, front - 0.018, pi)
        for (let a = 0; a < count; a++)
          for (let k = 0; k < Math.floor((deep - 0.02) / (d + 0.01)); k++) {
            let lower
            for (let up = 0; up < (h < 0.12 ? 2 : 1); up++) {
              const unit = place(id, mid + ((a + 0.5) / count - 0.5) * 0.284, y + up * (h + 0.002), front + 0.012 + d / 2 + k * (d + 0.01), pi, w, h, d, {
                back: k > 0,
              })
              if (lower) lower.above = unit
              lower = unit
            }
          }
      })
    })
  }
  produce(5.79, -2.21, 4)
  // Cut flowers in zinc buckets at both ends of the island.
  const zinc = new T.CylinderGeometry(0.5, 0.39, 1, 20, 1, true),
    pail = new T.MeshStandardMaterial({ color: 0xa9b0b2, metalness: 0.75, roughness: 0.42, side: T.DoubleSide })
  for (let x of [3.385, 8.169]) {
    solid(x, -2.217, 0.62, 1.2, 1.1)
    box(x, 0.23, -2.217, 0.58, 0.46, 0.46, 0x6d5438)
    box(x, 0.465, -2.217, 0.62, 0.03, 0.5, 0xb08a5c)
    const kinds = ['tulips', 'sunflowers', 'roses']
    for (let n = 0; n < 6; n++) {
      const top = n < 2,
        u = x + (n % 2 ? 0.15 : -0.15),
        v = top ? -2.217 : n < 4 ? -1.84 : -2.594,
        y = top ? 0.48 : 0.01,
        id = sku(kinds[(n + (x > 5 ? 1 : 0)) % 3])
      form(zinc, u, y + 0.13, v, 0.24, 0.26, 0.24, pail)
      cyl(u, y + 0.02, v, 0.19, 0.03, 0x5e6668)
      place(id, u, y + 0.04, v, n * 1.3, 0.25, 0.46, 0.25)
      if (!top) ticket(id, u, y + 0.14, v + (n < 4 ? 0.128 : -0.128), n < 4 ? 0 : pi)
    }
  }
  // Newspapers, magazines and cards on a stepped rack in the market hall, facing the counters.
  {
    const x = 0.35,
      z = -24.3,
      wide = 2.7
    solid(x, z - 0.12, wide + 0.06, 0.62, 2)
    box(x, 1.02, z + 0.06, wide, 2.04, 0.05, 0x3a3d40)
    box(x, 0.09, z - 0.14, wide, 0.18, 0.5, black)
    for (const k of [-1, 1]) box(x + (k * wide) / 2, 1.02, z - 0.12, 0.035, 2.04, 0.46, 0x3a3d40)
    box(x, 2.2, z, wide + 0.04, 0.32, 0.12, 0x472079)
    sign('News, magazines & cards', x, 2.2, z - 0.066, wide, 0.3, '#472079', 'white', pi, 'bold', 0.72)
    const tiers = [
      ['news', 'news', 'news', 'home', 'garden', 'puzzle', 'cook', 'news', 'news', 'puzzle'],
      ['garden', 'cook', 'home', 'puzzle', 'cook', 'garden', 'home', 'cook', 'puzzle', 'garden'],
      ['home', 'garden', 'puzzle', 'cook', 'garden', 'home', 'puzzle', 'garden', 'cook', 'home'],
      ['birthday', 'thanks', 'birthday', 'thanks', 'birthday', 'thanks', 'birthday', 'thanks', 'birthday', 'thanks', 'birthday', 'thanks', 'birthday', 'thanks'],
    ]
    tiers.push([...tiers[3]].reverse())
    // Shopping bags hang below the poster next door.
    for (let n = 0; n < 5; n++) {
      const u = 5.98 + (n - 2) * 0.33
      box(u, 0.82, -23.27, 0.012, 0.012, 0.16, metal)
      for (let k = 0; k < 3; k++) place(sku('tote'), u, 0.46, -23.29 + k * 0.03, 0, 0.3, 0.33, 0.014, { back: k < 2 })
    }
    ticket(sku('tote'), 5.98, 0.42, -23.2, 0)
    tiers.forEach((names, row) => {
      const y = row === 4 ? 1.74 : 0.24 + row * 0.42,
        front = z - 0.3 + row * 0.07,
        step = (wide - 0.12) / names.length
      box(x, y - 0.012, front + 0.06, wide - 0.04, 0.024, 0.16, rail)
      box(x, y + 0.034, front - 0.022, wide - 0.04, 0.07, 0.01, 0x8d9294)
      names.forEach((name, n) => {
        const id = sku(name),
          [w, h, d] = products[id].slice(5, 8).map((v) => v / 1000)
        const u = x + (n + 0.5) * step - (wide - 0.12) / 2
        for (let k = 1; k >= 0; k--) place(id, u, y, front + 0.03 + k * 0.022, pi, w, h, d, { tilt: -0.14, back: k > 0 })
        if (n % 2 === 0) ticket(id, u + step / 2, y + 0.005, front - 0.034, pi)
      })
    })
  }
  // An open chiller with sandwiches, snacks and drinks for lunch.
  {
    const unit = looseShape('chiller'),
      x = 9.72,
      z = -0.62
    for (const { geometry, material } of [unit, ...unit.extra]) form(geometry, x, 0, z, 1, 1, 1, material, pi)
    solid(x, z, 1.36, 0.74, 2.05)
    lunch(x, z)
  }
  // Long perimeter cases: produce, dairy, meat, bakery
  const pane = api.windows.reflection
  // Recessed shadow below each cold-case shelf stays behind the price strip
  // when the sliding glass opens. All bays share one instanced material.
  const recess = texture(256, 128, (ctx, w, h) => {
    const shade = ctx.createLinearGradient(0, 0, 0, h)
    shade.addColorStop(0, 'rgba(8,18,28,.58)')
    shade.addColorStop(0.28, 'rgba(9,20,33,.17)')
    shade.addColorStop(0.73, 'rgba(9,20,33,0)')
    shade.addColorStop(1, 'rgba(5,12,21,.16)')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, w, h)
    const side = ctx.createLinearGradient(0, 0, w, 0)
    side.addColorStop(0, 'rgba(5,12,18,.47)')
    side.addColorStop(0.085, 'rgba(5,12,18,0)')
    side.addColorStop(0.915, 'rgba(5,12,18,0)')
    side.addColorStop(1, 'rgba(5,12,18,.47)')
    ctx.fillStyle = side
    ctx.fillRect(0, 0, w, h)
  })
  recess.depthWrite = false
  recess.alphaTest = 0.003
  const ovenLight = light(0xffdc9b)
  const chillerLight = light(0xd4f5ff)
  const vent = texture(512, 64, (p, w, h) => {
    p.fillStyle = '#37383a'
    p.fillRect(0, 0, w, h)
    for (let x = 5; x < w; x += 13) {
      p.fillStyle = '#171718'
      p.fillRect(x, 9, 6, 46)
      p.fillStyle = '#656664'
      p.fillRect(x, 55, 6, 2)
    }
  })
  vent.transparent = false
  const glassGeo = new T.PlaneGeometry(1.54, 2.13),
    handleGeo = new T.BoxGeometry(0.045, 0.812, 0.054),
    handleMat = new T.MeshLambertMaterial({ color: 0x101013 })
  // Baskets of rolls at hand height, loaves above and baguettes below. Columns are half bays.
  const bakeOrder = [
    [4, 4, 5, 5, 4, 5, 6, 6, 10, 10, 7, 7],
    [2, 2, 0, 0, 1, 3, 8, 8, 6, 10, 9, 9],
    [0, 1, 3, 2, 0, 1, 9, 9, 8, 7, 11, 12],
    [6, 10, 7, 6, 8, 9, 10, 7, 9, 9, 12, 11],
    [1, 0, 2, 3, 3, 2, 0, 0, 1, 1, 2, 3],
  ]
  const bayNames = ['Freshly baked', 'Artisan loaves', 'Sourdough', 'Rolls & bagels', 'Soft rolls', 'Cakes & pastries']
  for (let side of [-1, 1]) {
    let angle = (-side * pi) / 2
    for (let i = 0; i < 13; i++) {
      let z = -1.52 - i * 1.665
      let veg = side === 1 && i < 4,
        meat = side === 1 && i >= 8,
        bread = side === -1 && i < 8
      const frozen = side === 1 && i >= 4 && i < 8
      let cold = !bread && !veg
      const tint = bread ? oak : black
      box(side * 11.467, 1.263, z, 0.861, 2.526, 1.663, tint)
      solid(side * 11.17, z, 1.54, 1.665, 2.53)
      box(side * 10.861, 0.139, z, 0.784, 0.278, 1.661, 0x36373a)
      box(side * 10.751, 2.421, z, 0.574, 0.231, 1.665, coal)
      if (cold) {
        box(side * 10.506, 1.31, z - 0.811, 0.021, 1.984, 0.014, chillerLight)
        form(plane, side * 10.466, .135, z, 1.57, .151, 1, vent, angle)
        box(side * 10.461, 2.42, z + side * .6, .036, .109, .209, black)
        sign(frozen ? '-18°C' : meat ? '2°C' : '4°C', side * 10.44, 2.42, z + side * .6, .181, .088,
          '#121916', '#81ffc1', angle, 'bold', .76)
      }
      box(side * 10.46, 2.42, z, .015, .192, 1.654, bread ? 0x503325 : coal)
      sign(bread && i < 6 ? bayNames[i] : coldName(side, i), side * 10.449, 2.42, z, .92, .153,
        bread ? '#503325' : '#303236', '#fffbee', angle, 'bold', .72)
      if (bread) {
        for (const dir of [-1, 1])
          box(side * 10.532, 1.358, z + dir * .791, .084, 2.205, .042, oak)
      }
      box(side * 10.509, 2.291, z, 0.057, 0.029, 1.654, led)
      box(side * 10.811, 1.31, z - 0.813, 0.618, 2.202, 0.036, rail)
      const band = veg ? '#17534a' : meat ? '#6a2637' : bread ? '#74432a' : frozen ? '#1c6f93' : '#28566b'
      box(side * 11.56, 3.044, z, 0.15, 0.94, 1.665, parseInt(band.slice(1), 16))
      box(side * 11.46, 2.558, z, 0.077, 0.034, 1.665, led)
      if (i === 1 || i === 5 || i === 10) {
        const origin = i === 10 ? z : z - 0.832
        sign(
          veg ? 'Fresh produce' : meat ? 'Meat & fish' : bread ? 'Bakery' : frozen ? 'Frozen' : 'Dairy',
          side * 11.473,
          3.145,
          origin,
          5.38,
          0.642,
          band,
          'white',
          angle,
          'bold',
          0.74,
        )
        sign(
          veg
            ? 'Vegetables   •   Salad'
            : meat
              ? 'Chicken   •   Beef   •   Salmon'
              : bread
                ? 'Bread   •   Rolls   •   Pastries'
                : frozen
                  ? 'Vegetables   •   Pizza   •   Ice cream'
                  : 'Cheese   •   Yogurt   •   Butter',
          side * 11.473,
          2.711,
          origin,
          5.38,
          0.246,
          band,
          'white',
          angle,
          'normal',
          0.84,
        )
      }
      if (cold) {
        let g = new T.Group()
        g.position.set(side * 10.479, 1.27, z)
        g.rotation.y = angle
        const glazing = new T.Mesh(glassGeo, pane)
        glazing.receiveShadow = true
        g.add(glazing)
        let bar = new T.Mesh(handleGeo, handleMat)
        bar.position.set(-0.696, 0, 0.056)
        g.add(bar)
        for (const edge of [-1, 1]) {
          const upright = new T.Mesh(new T.BoxGeometry(0.024, 2.15, 0.037), handleMat)
          upright.position.set(edge * 0.759, 0, 0.009)
          g.add(upright)
          const seal = new T.Mesh(new T.BoxGeometry(1.54, 0.038, 0.039), handleMat)
          seal.position.set(0, edge * 1.05, 0.009)
          g.add(seal)
        }
        scene.add(g)
        fridges.push({ g, z, side, opening: 0 })
      }
      for (let row = 0; row < 5; row++) {
        let y = 0.278 + row * 0.395
        if (cold) form(plane, side * 10.571, y + 0.198, z, 1.583, 0.39, 1, recess, angle)
        box(side * 10.802, y, z, 0.514, 0.039, 1.59, tint)
        box(side * 10.534, y, z, 0.032, 0.089, 1.622, row === 2 && i % 2 ? 0x432677 : rail)
        box(side * 10.56, y + 0.044, z, 0.008, 0.008, 1.612, metal)
        box(side * 10.615, y - .024, z, .042, .009, 1.54,
          bread ? ovenLight : cold ? chillerLight : led)
        if (bread || veg) {
          const rim = bread ? 0xc2915e : 0x1a3a31
          for (const dy of [.065, .101])
            box(side * 10.581, y + dy, z, .014, .024, 1.55, rim)
          for (const post of [-.759, -.389, 0, .389, .759])
            box(side * 10.594, y + .074, z + post, .022, .095, .026, rim)
        }
        // Six bays of loose bakes, then two of wrapped bread.
        const open = bread && i < 6
        for (let j = 0; open && j < 2; j++) {
          const id = firstBake + bakeOrder[row][(i * 2 + j) % 12],
            center = z + (j - 0.5) * 0.779
          {
            ticket(id, side * 10.512, y, center, angle)
            box(side * 10.8, y + 0.026, center, 0.46, 0.012, 0.735, 0xc99a63)
            pile(id, side * 10.606, y + 0.034, center, angle, 0.71, 0.44, { slope: 0.09, neat: true })
          }
          }
        if (!open)
          shelf({
            x: side * 10.6, z, y: y + 0.0205, rot: angle, span: 1.55, depth: 0.45, clear: 0.335, label: 0.088, cabinet: cold,
            tokens: coldRow(side, i, row), seed: 300 + i * 7 + row * 2 + (side > 0 ? 90 : 0), trays: !frozen,
          })
      }
    }
  }
  const orchard = [0, 1, 2, 3, 17, 4, 5, 18, 6, 7]
  // Cases held for the next fill ride on top of the gondolas.
  function overstock(x, y, z, rot, seed) {
    const wave = (n) => Math.abs(Math.sin(n * 12.99 + seed * 3.1) * 43758.5) % 1
    let u = -3.05
    for (let i = 0; u < 2.8; i++) {
      const w = 0.3 + 0.22 * wave(i),
        tall = 0.14 + 0.13 * wave(i + 20)
      if (wave(i + 40) > 0.42) {
        const turn = rot + (wave(i + 60) - 0.5) * 0.12
        const tone = [0xb98f60, 0xc49a69, 0xa98152][i % 3]
        box(x + u + w / 2, y + tall / 2, z, w, tall, 0.3, tone, turn)
        box(x + u + w / 2, y + tall + 0.001, z, w, 0.003, 0.05, 0xd8bf96, turn)
        if (wave(i + 80) > 0.6) box(x + u + w / 2 + 0.03, y + tall * 1.45, z, w * 0.8, tall * 0.9, 0.26, 0xc09664, turn + 0.09)
      }
      u += w + 0.03
    }
  }
  // Clip strips of small bags and red shelf flags hang off the uprights.
  function strips(x, z, s, rot, index) {
    const hung = { 2: 'r31', 3: 'r52', 4: 'r55', 5: 'r47', 6: 'r53' }[index]
    if (!hung) return
    const id = productId(hung),
      { w, h, d } = packing(id)
    for (const u of [-1.59, 1.59]) {
      const px = x + u * s,
        pz = z + s * 0.735
      box(px, 1.32, pz - s * 0.012, 0.03, 0.98, 0.003, 0xf4f2ea)
      for (let k = 0; k < 5; k++) place(id, px, 0.84 + k * 0.17, pz + s * (0.018 + 0.008 * (k % 2)), rot + 0.12 * Math.sin(k * 3 + u), w * 0.62, h * 0.62, d * 0.5, { tilt: -0.05, back: k > 0 })
    }
    for (const u of [-2.4, 0, 2.4]) {
      box(x + u, 1.2, z + s * 0.745, 0.006, 0.56, 0.13, 0xb3201c)
      for (const e of [-1, 1]) sign('Great value', x + u + e * 0.0042, 1.2, z + s * 0.745, 0.12, 0.05, '#b3201c', 'white', (e * pi) / 2, 'bold', 0.7)
    }
  }
  // Double-sided gondolas. Each shelf has distinct facings, depths and price rails.
  for (let [index, [x, z, title, first]] of aisles.entries()) {
    let fruit = first === 36,
      drinks = first === 0,
      h = fruit ? 1.298 : 2.097
    // Enclose the support in the shelf spine. The aisle board hangs on the
    // inner half, leaving the outer bay divider clear up to the ceiling.
    const support = x + Math.sign(x) * 1.594
    box(support, (4 + h) / 2, z, 0.34, 4 - h, 0.32, white)
    box(support, h + 0.045, z, 0.39, 0.09, 0.374, metal)
    box(support, 3.93, z, 0.44, 0.14, 0.43, white)
    box(x, h / 2, z, 6.458, h, 0.158, fruit ? 0x484848 : 0xded8ca)
    box(x, 0.1, z, 6.61, 0.197, 1.301, black)
    solid(x, z, 6.65, 1.412, h)
    solid(support, z, 0.34, 0.32, 4)
    for (let side of [-1, 1]) {
      let u = x + side * 3.233
      box(u, h / 2, z, 0.064, h, 1.361, rail)
      box(u, h + 0.014, z, 0.089, 0.049, 1.38, metal)
    }
    const heading = index === 5 ? 'Biscuits & crisps' : title
    aisleBoard(api, index, x + (x > 0 ? -1.51 : 1.51), z, heading)
    for (let s of [-1, 1]) {
      let rot = s === 1 ? 0 : pi
      let top = fruit ? 2 : drinks ? 4 : 5
      for (let j = 0; j < 4; j++) {
        let X = x + (j - 1.5) * 1.594
        box(X - 0.794, 0.5 * h, z + s * 0.218, 0.043, h, 0.238, rail)
        for (let row = 0; row < top; row++) {
          let Y = 0.197 + row * (fruit ? 0.522 : drinks ? 0.448 : 0.379)
          box(X, Y, z + s * 0.386, 1.595, 0.041, 0.593, fruit ? black : 0xece8dd)
          box(X, Y, z + s * 0.677, 1.595, 0.086, 0.036, fruit ? 0x322337 : index === 6 && row === 2 ? 0xbc2720 : 0x59616a)
          box(X, Y + 0.044, z + s * 0.692, 1.595, 0.008, 0.012, metal)
          box(X, Y - 0.041, z + s * 0.692, 1.595, 0.006, 0.012, metal)
          if (fruit) {
            for (let f of [-1, 1])
              box(X + f * 0.769, Y + 0.126, z + s * 0.413, 0.035, 0.245, 0.553, 0x21302c)
            box(X, Y + 0.087, z + s * 0.67, 1.558, 0.132, 0.027, black)
            for (let n = 0; n < 15; n++)
              box(X + (n - 7) * 0.096, Y + 0.094, z + s * 0.686, 0.07, 0.039, 0.009, rail)
          }
          if (fruit)
            for (let half = 0; half < 2; half++) {
              const id = firstGreen + orchard[(j * 2 + half + row * 3 + (s < 0 ? 5 : 0)) % orchard.length]
              const mid = X + (half - 0.5) * 0.785
              ticket(id, mid, Y, z + s * 0.698, rot)
              for (const k of [-1, 1]) box(mid + k * 0.383, Y + 0.075, z + s * 0.4, 0.012, 0.14, 0.5, black)
              pile(id, mid, Y + 0.023, z + s * 0.645, rot, 0.72, 0.49, { slope: 0.17 })
            }
        }
        if (!fruit) {
          box(X, h, z + s * 0.377, 1.596, 0.037, 0.632, rail)
          box(X, h - 0.018, z + s * 0.546, 1.56, 0.008, 0.054, led)
        }
      }
      if (fruit) continue
      for (let row = 0; row < top; row++)
        shelf({
          x, z: z + s * 0.662, y: 0.2175 + row * (drinks ? 0.448 : 0.379), rot, span: 6.34, depth: 0.55, label: 0.036,
          clear: drinks ? 0.4 : 0.332, tokens: shelfRow(index, s, row), seed: index * 40 + row * 5 + (s < 0 ? 2 : 0),
        })
      overstock(x, h + 0.02, z + s * 0.36, rot, index * 9 + s)
      strips(x, z, s, rot, index)
    }
    // Narrow merchandising shelves at each end
    for (let side of [-1, 1]) {
      const rot = (side * pi) / 2,
        u = x + side * 3.259
      box(u, h * 0.5, z, 0.084, h, 1.313, coal)
      let n = fruit ? 3 : 5
      for (let row = 0; row < n; row++) {
        let Y = 0.2 + 0.371 * row
        box(u + side * 0.145, Y, z, 0.264, 0.031, 1.283, rail)
        box(u + side * 0.278, Y, z, 0.026, 0.099, 1.29, 0x452170)
        if (!fruit) {
          shelf({
            x: u + side * 0.268, z, y: Y + 0.016, rot, span: 1.24, depth: 0.23, clear: 0.332, label: 0.027, most: 3,
            tokens: endRows(index, side)[row], seed: 700 + index * 11 + row * 3 + side, mess: 0.6,
          })
          continue
        }
        for (let k of [-1, 1]) {
          const bag = 32 + ((row + (k > 0 ? 1 : 0) + (side > 0 ? 2 : 0)) % 4)
          shelf({ x: u + side * 0.268, z: z + k * 0.31, y: Y + 0.016, rot, span: 0.6, depth: 0.23, clear: 0.33, label: 0.027, tokens: [bag], seed: 60 + row + k, most: 2 })
        }
      }
      solid(u + 0.135 * side, z, 0.337, 1.34, h)
      // A lit lip over the front row, and a pair of narrow corner guards.
      box(u + side * .221, h - .072, z, .069, .012, 1.25, led)
      for (const dir of [-1, 1]) {
        box(u + side * .032, h / 2, z + dir * .665, .103, h, .026, metal)
        box(u + side * .154, .097, z + dir * .639, .274, .185, .041, black)
      }
      box(u + side * .143, .089, z, .276, .168, 1.258, black)
      const endTitle = [
        'Fresh veg',
        'Juice & milk',
        'Cereals',
        'Pasta & sauces',
        'Tea bags',
        'Sharing crisps',
        'Chocolate bars',
        'Fruit drinks',
      ][index]
      box(u + side * 0.161, h + 0.078, z, 0.246, 0.296, 1.311, coal)
      sign(
        index === 4 && side < 0 ? 'Laundry' : endTitle,
        u + side * 0.29,
        h + 0.078,
        z,
        1.291,
        0.278,
        fruit ? '#17534a' : '#373534',
        'white',
        rot,
        'bold',
        0.51,
      )
    }
  }
  // Someone walking down the aisle passes within a metre of every case. Slide a door
  // only for a shopper who stops at it, or steps towards it, and faces the glass.
  const market = foodHall(api, place, shelf)
  let last = null, pace = 0
  return (p, dt, playDoor, yaw) => {
    // The oven and rotisserie only run while someone can see them.
    let moving = inHall(p) || (p.z < -15 && p.x > 6)
    if (moving) market(dt)
    const speed = last && dt > 0 ? Math.hypot(p.x - last[0], p.z - last[1]) / dt : 0
    pace += (speed - pace) * Math.min(1, dt * 9)
    last = [p.x, p.z]
    for (let a of fridges) {
      const target = Number(chillerOpens(a, p, pace, yaw))
      if (target !== (a.near || 0)) {
        a.near = target
        playDoor?.(p, a.side * 10.48, a.z, true)
      }
      if (a.opening === target) continue
      a.opening = T.MathUtils.damp(a.opening, target, 10, dt)
      if (Math.abs(target - a.opening) < 0.002) a.opening = target
      a.g.position.z = a.z - 1.542 * a.opening
      a.g.position.x = a.side * (10.479 - 0.074 * a.opening)
      moving = true
    }
    return moving
  }
}

export const aisles = [
  [-4.86, -6.42, 'Fresh fruit', 36],
  [4.91, -5, 'Juice & milk', 0],
  [-4.86, -10.31, 'Breakfast', 4],
  [4.91, -9.17, 'Pasta & tins', 8],
  [-4.86, -14.16, 'Tea & cleaning', 12],
  [4.91, -13.45, 'Biscuits', 16],
  [-4.86, -18.1, 'Home & chocolate', 16],
  [4.91, -17.78, 'Drinks', 0],
]
