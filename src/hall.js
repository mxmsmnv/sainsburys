import { colaPallet } from './cola.js'
import { facing } from './planogram.js'
import { aisleBoard, entryLane } from './signage.js'
import { counter } from './service.js'
import { wordmark } from './branding.js'
import { dimensions } from './real.js'
import * as T from 'three'
import { stock, products } from './stock.js'

export function buildHall(api, images) {
  const { box, orb, cyl, form, plane, texture, sign, solid, light, contact, scene } = api
  const { place } = stock(api, images)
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
  const bins = [32, 33, 34, 35]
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
          let id = bins[(j + row + (s < 0 ? 2 : 0)) % 4]
          box(X, Y, Z - 0.254 * s, 0.99, 0.047, 0.512, black)
          box(X, Y + 0.027, Z, 0.994, 0.109, 0.036, rail)
          for (let u of [-0.477, 0.477]) box(X + u, Y + 0.099, Z - 0.251 * s, 0.029, 0.18, 0.5, 0x174443)
          ticket(id, X, Y + 0.028, Z + 0.023 * s, rot)
          for (let k = 0; k < 4; k++) {
            if ((row * 5 + k + j * 3) % 13 === 1) continue
            let a = X + (k - 1.5) * 0.225
            place(
              id,
              a,
              Y + 0.037,
              Z - s * (0.17 + 0.029 * Math.sin(k + row)),
              rot + 0.09 * Math.sin(j + k),
              0.209,
              0.304 + 0.024 * Math.cos(k * 3 + j),
              0.096,
              { type: 'bag', tilt: -0.47 + 0.12 * Math.sin(k * 3 + j) },
            )
          }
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
  produce(5.79, -2.21, 4)
  for (let x of [3.385, 8.169]) {
    box(x, 0.79, -2.217, 0.59, 1.58, 0.465, 0x645947)
    solid(x, -2.117, 0.59, 0.68, 1.58)
    for (let j = 0; j < 3; j++)
      for (let f of [-1, 1]) {
        const y = 0.55 + j * 0.491,
          u = x + f * 0.136
        box(u, y, -1.89, 0.243, 0.209, 0.211, 0x957456)
        for (let n = 0; n < 5; n++) {
          let a = u + 0.085 * Math.cos(2.52 * n)
          orb(a, y + 0.205, -1.87 + n * 0.015, 0.133, 0.238, 0.143, 0x43652e)
          orb(
            a,
            y + 0.328 + 0.041 * Math.sin(n),
            -1.89,
            0.099,
            0.096,
            0.102,
            [0xfbd65c, 0xea7460, 0xeeb8d9][j],
          )
        }
      }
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
  for (let side of [-1, 1]) {
    let angle = (-side * pi) / 2
    for (let i = 0; i < 13; i++) {
      let z = -1.52 - i * 1.665
      let veg = side === 1 && i < 4,
        meat = side === 1 && i >= 8,
        bread = side === -1 && i < 8
      let cold = !bread && !veg
      const section = veg ? 32 : meat ? 28 : bread ? 20 : 24
      // Keep each perimeter bay focused on one family instead of a
      // checkerboard of unrelated products behind every door.
      const family = section + (bread ? Math.floor(i / 2) : i % 4)
      const adjacent = section + ((family - section + 1) % 4)
      const tint = bread ? oak : black
      box(side * 11.467, 1.263, z, 0.861, 2.526, 1.663, tint)
      solid(side * 11.17, z, 1.54, 1.665, 2.53)
      box(side * 10.861, 0.139, z, 0.784, 0.278, 1.661, 0x36373a)
      box(side * 10.751, 2.421, z, 0.574, 0.231, 1.665, coal)
      if (cold) {
        box(side * 10.506, 1.31, z - 0.811, 0.021, 1.984, 0.014, chillerLight)
        form(plane, side * 10.466, .135, z, 1.57, .151, 1, vent, angle)
        box(side * 10.461, 2.42, z + side * .6, .036, .109, .209, black)
        sign(meat ? '2°C' : '4°C', side * 10.44, 2.42, z + side * .6, .181, .088,
          '#121916', '#81ffc1', angle, 'bold', .76)
      }
      box(side * 10.46, 2.42, z, .015, .192, 1.654, bread ? 0x503325 : coal)
      sign(products[family][0], side * 10.449, 2.42, z, .92, .153,
        bread ? '#503325' : '#303236', '#fffbee', angle, 'bold', .72)
      if (bread) {
        for (const dir of [-1, 1])
          box(side * 10.532, 1.358, z + dir * .791, .084, 2.205, .042, oak)
      }
      box(side * 10.509, 2.291, z, 0.057, 0.029, 1.654, led)
      box(side * 10.811, 1.31, z - 0.813, 0.618, 2.202, 0.036, rail)
      const band = veg ? '#17534a' : meat ? '#6a2637' : bread ? '#74432a' : '#28566b'
      box(side * 11.56, 3.044, z, 0.15, 0.94, 1.665, parseInt(band.slice(1), 16))
      box(side * 11.46, 2.558, z, 0.077, 0.034, 1.665, led)
      if (i === 1 || i === 5 || i === 10) {
        const origin = i === 10 ? z : z - 0.832
        sign(
          veg ? 'Fresh produce' : meat ? 'Meat & fish' : bread ? 'Bakery' : 'Dairy',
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
        for (let j = 0; j < 2; j++) {
          const id = row === 4 || (row === 3 && j === 1) ? adjacent : family,
            center = z + (j - 0.5) * 0.779
          ticket(id, side * 10.512, y, center, angle)
          let tub = id === 25 || id === 26
          for (let a = 0; a < 4; a++) {
            let v = center + (a - 1.5) * 0.184
            if ((a * 5 + j * 19 + i + row * 2) % 23 === 0) continue
            let type = tub ? 'pot' : meat || id === 24 || id === 27 ? 'tray' : 'bag'
            let height = tub ? 0.133 : meat ? 0.244 : veg ? 0.231 : id === 27 ? 0.133 : 0.221
            const depth = tub ? .169 : .118
            const layers = cold && (a + row + i) % 4 === 0 ? 1 : 2
            for (let layer = 0; layer < layers; layer++) {
              let lower
              for (let stack = 0; stack < (tub || id === 27 ? 2 : 1); stack++) {
                const unit = place(
                  id,
                  side * (10.707 + 0.019 * Math.sin(i + j + a) + layer * .203),
                  y + 0.022 + stack * (height + 0.007),
                  v,
                  angle,
                  0.168,
                  height,
                  depth,
                  { type, tilt: tub ? 0 : -0.12, cabinet: cold, back: layer > 0 },
                )
                if (lower) lower.above = unit
                lower = unit
              }
            }
          }
          if (!bread) box(side * 10.78, y + 0.092, center + 0.376, 0.411, 0.128, 0.009, rail)
          if (meat) box(side * 10.587, y + 0.061, center, 0.022, 0.06, 0.72, 0x877058)
        }
      }
    }
  }
  // Upright cartons, stacked tins and deep chocolate trays share the same
  // pickable item path, including the second and third rows behind the front.
  function brandedRun(id, mid, y, z, side, rot, span, seed) {
    const [, , colour, , shape, width, height, depth] = products[id]
    const w = width / 1000, h = height / 1000, d = depth / 1000
    const count = Math.floor(span / (w + 0.007))
    const stacks = h < 0.105 ? 3 : h <= 0.165 || shape === 'can' ? 2 : 1
    const layers = d <= 0.076 ? 4 : 3
    if (shape === 'bar' || shape === 'pouch') {
      box(mid, y + 0.054, z + side * 0.636, span - 0.006, 0.063, 0.01, colour)
      for (const dir of [-1, 1])
        box(mid + dir * (span / 2 - 0.006), y + 0.075, z + side * 0.408, 0.009, 0.106, 0.462, 0xac8459)
    }
    for (let a = 0; a < count; a++) {
      const xx = mid + (a - (count - 1) / 2) * (span / count)
      const key = seed + a * 11
      const front = 0.622 - (key % 5) * 0.004 - (key % 17 === 0 ? 0.031 : 0)
      for (let layer = 0; layer < layers; layer++) {
        if (layer === 0 && key % 37 === 0) continue
        let lower
        for (let stack = 0; stack < stacks; stack++) {
          if (layer === 0 && stack && key % 7 === 1) continue
          const unit = place(
            id, xx, y + 0.023 + stack * (h + 0.002),
            z + side * (front - d / 2 - layer * (d + 0.016)),
            rot + ((key + layer) % 5 - 2) * 0.009, w, h, d,
            { back: layer > 0 },
          )
          if (lower) lower.above = unit
          lower = unit
        }
      }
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
    box(x, h / 2, z, 6.458, h, 0.158, 0x484848)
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
          box(X, Y, z + s * 0.386, 1.595, 0.041, 0.593, fruit ? black : 0xc8c6c1)
          box(X, Y, z + s * 0.677, 1.595, 0.086, 0.036, fruit ? 0x322337 : index === 6 ? 0xbc2720 : rail)
          box(X, Y + 0.044, z + s * 0.692, 1.595, 0.008, 0.012, metal)
          box(X, Y - 0.041, z + s * 0.692, 1.595, 0.006, 0.012, metal)
          if (fruit) {
            for (let f of [-1, 1])
              box(X + f * 0.769, Y + 0.126, z + s * 0.413, 0.035, 0.245, 0.553, 0x21302c)
            box(X, Y + 0.087, z + s * 0.67, 1.558, 0.132, 0.027, black)
            for (let n = 0; n < 15; n++)
              box(X + (n - 7) * 0.096, Y + 0.094, z + s * 0.686, 0.07, 0.039, 0.009, rail)
          }
          for (let half = 0; half < 2; half++) {
            let id =
              first +
              ((j + (row === 2 || fruit ? 0 : Math.floor(row / 2) + half + (s === -1 ? 2 : 0))) % 4)
            if (index === 1 && row === 2) id = [50, 51, 2, 52][j]
            if (index === 7) id = 50 + ((row * 2 + j + half + (s < 0 ? 3 : 0)) % 7)
            if (index === 2 && row !== 0) id = 40 + ((row * 2 + j + (s < 0 ? 1 : 0)) % 6)
            id = facing(index, s, row, j, half, id)
            const mid = X + (half - 0.5) * 0.785
            ticket(id, mid, Y, z + s * 0.698, rot)
            if (id >= 57) {
              brandedRun(id, mid, Y, z, s, rot, 0.766, j * 13 + row * 7 + half * 17 + index)
              continue
            }
            if (id >= 40) {
              const tea = id >= 46 && id < 50
              const [w, h, d] = dimensions(
                id,
                tea ? 0.148 : id < 46 ? (id === 42 ? 0.232 : 0.286) : 0.288,
              )
              const count = Math.floor(0.773 / (w + 0.004))
              for (let a = 0; a < count; a++) {
                const xx = mid + ((a + 0.5) / count - 0.5) * 0.773
                const seed = (j + row * 9 + half * 7 + a * 17) % 29
                const front = 0.646 - w * 0.02 - 0.006 * (seed % 5) - (seed === 6 ? 0.069 : 0)
                for (let layer = 0; layer < 3; layer++) {
                  let lower
                  for (let stack = 0; stack < (tea ? 2 : 1); stack++) {
                    if (!layer && tea && stack === 1 && seed % 7 === 0) continue
                    const unit = place(
                      id,
                      xx,
                      Y + 0.022 + stack * (h + 0.002),
                      z + s * (front - d * 0.5 - layer * (d + 0.012)),
                      rot + 0.008 * ((seed % 7) - 3),
                      w,
                      h,
                      d,
                      { back: layer > 0 },
                    )
                    if (lower) lower.above = unit
                    lower = unit
                  }
                }
              }
              continue
            }
            let bottle = drinks && (id === 2 || row === 1 || index === 7)
            let pot = first === 12 && (id === 13 || id === 14)
            let soft = (first === 8 && id !== 11) || id === 5 || id === 7 || id === 16 || id === 18
            let kind = fruit
              ? 'fruit'
              : bottle
                ? 'bottle'
                : drinks
                  ? 'carton'
                  : pot
                    ? 'jar'
                    : soft
                      ? 'bag'
                      : 'box'
            let n = fruit || bottle ? 5 : id === 19 ? 6 : 4
            let w = (0.751 / n) * (fruit ? 0.945 : pot ? 0.89 : bottle ? 0.886 : 0.977)
            let ph = fruit
              ? 0.137
              : bottle
                ? 0.356
                : drinks
                  ? 0.329
                  : pot
                    ? 0.226
                    : first === 12
                      ? 0.218
                      : first === 16
                        ? 0.229 + 0.025 * (id % 3)
                        : 0.298 + 0.016 * (id % 2)
            let depth = fruit || bottle || pot ? w : soft ? 0.131 : id === 19 ? 0.048 : 0.148
            if (first === 16 || first === 8 || fruit) {
              box(
                mid,
                Y + 0.039,
                z + s * 0.624,
                0.769,
                0.044,
                0.033,
                fruit ? black : first === 8 ? 0xb58759 : products[id][2],
              )
              for (let k of [-1, 1])
                box(
                  mid + k * 0.383,
                  Y + 0.064,
                  z + s * 0.413,
                  0.014,
                  0.119,
                  0.421,
                  fruit ? black : 0xa87a51,
                )
            }
            for (let a = 0; a < n; a++) {
              let xx = mid + ((a + 0.5) / n - 0.5) * 0.766
              let seed = (a * 3 + row * 7 + half * 5 + index * 19 + j * 17 + (s + 1) * 4) % 31
              if (seed === 9 && fruit) continue
              let levels = fruit || depth < .14 ? 3 : 2
              for (let d = 0; d < levels; d++) {
                if (d === 0 && seed === 11 && row !== 2) continue
                let dz = 0.564 - (fruit ? 0.157 : depth + .019) * d - 0.012 * (seed % 4)
                if (seed === 19 || seed === 7) dz -= 0.031
                let base = Y + 0.023 + (fruit ? 0.009 + d * 0.087 : 0)
                let v = z + s * dz
                place(id, xx, base, v, rot + ((seed % 7) - 3) * (soft ? 0.032 : 0.012), w, ph, depth, {
                  type: kind,
                  back: d > 0,
                  tilt: soft ? -0.048 : 0,
                })
              }
            }
          }
        }
        if (!fruit) {
          box(X, h, z + s * 0.377, 1.596, 0.037, 0.632, rail)
          box(X, h - 0.018, z + s * 0.546, 1.56, 0.008, 0.054, led)
        }
      }
    }
    // Narrow merchandising shelves at each end
    for (let side of [-1, 1]) {
      const rot = (side * pi) / 2,
        u = x + side * 3.259
      box(u, h * 0.5, z, 0.084, h, 1.313, coal)
      let id = fruit ? 32 : drinks ? 1 : first + 1
      let n = fruit ? 3 : 5
      for (let row = 0; row < n; row++) {
        let Y = 0.2 + 0.371 * row
        box(u + side * 0.145, Y, z, 0.264, 0.031, 1.283, rail)
        box(u + side * 0.278, Y, z, 0.026, 0.099, 1.29, 0x452170)
        if (index === 3 || index === 5 || index === 6) {
          const selection = index === 3 ? [57, 58, 63, 64, 59]
            : index === 5 ? [97, 95, 96, 92, 94] : [80, 81, 82, 76, 79]
          const item = selection[row]
          const [, , , , , width, height, depth] = products[item]
          const w = width / 1000, ph = height / 1000, d = depth / 1000
          const count = Math.floor(1.225 / (w + 0.008))
          for (let j = 0; j < count; j++) {
            let lower
            for (let stack = 0; stack < (ph < 0.14 ? 2 : 1); stack++) {
              const unit = place(item, u + side * (0.238 - d / 2), Y + 0.017 + stack * (ph + 0.002),
                z + (j - (count - 1) / 2) * (w + 0.008), rot, w, ph, d)
              if (lower) lower.above = unit
              lower = unit
            }
          }
          ticket(item, u + 0.296 * side, Y, z, rot)
          continue
        }
        if (index === 2 || index === 7 || index === 4) {
          const item = index === 2 ? 40 + row : index === 7 ? 54 + (row % 3) : 46 + (row % 4)
          const tea = index === 4
          const [w, h, d] = dimensions(item, tea ? 0.143 : item === 42 ? 0.231 : 0.281)
          const count = Math.floor(1.25 / (w + 0.005))
          for (let j = 0; j < count; j++) {
            let lower
            for (let stack = 0; stack < (tea ? 2 : 1); stack++) {
              const unit = place(
                item,
                u + side * (0.246 - d / 2),
                Y + 0.017 + stack * (h + 0.002),
                z + ((j + 0.5) / count - 0.5) * 1.25,
                rot,
                w,
                h,
                d,
              )
              if (lower) lower.above = unit
              lower = unit
            }
          }
          ticket(item, u + 0.296 * side, Y, z, rot)
          continue
        }
        for (let j = 0; j < 6; j++) {
          let a = index === 6 ? 19 : id + (j < 3 ? 0 : 1),
            milk = a === 2
          place(
            a,
            u + side * 0.15,
            Y + 0.016,
            z + (j - 2.5) * 0.202,
            rot,
            0.157,
            milk ? 0.297 : 0.279,
            0.139,
            { type: milk ? 'bottle' : drinks ? 'carton' : 'bag' },
          )
        }
        for (let k of [-1, 1])
          ticket(index === 6 ? 19 : id + (k === 1 ? 1 : 0), u + 0.296 * side, Y, z + 0.33 * k, rot)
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
        endTitle,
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
  return (p, dt, playDoor) => {
    let moving = false
    for (let a of fridges) {
      const along = Math.abs(p.z - a.z)
      const target = Number(p.z < 0 && along < (a.near ? 1.12 : .995) &&
        a.side * p.x > (a.near ? 8.36 : 8.52) && a.side * p.x < 11.75)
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
  [-4.86, -14.16, 'Tea & coffee', 12],
  [4.91, -13.45, 'Biscuits', 16],
  [-4.86, -18.1, 'Chocolate', 16],
  [4.91, -17.78, 'Drinks', 0],
]
