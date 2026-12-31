import { terraces } from './londonTerraces.js'
import { architecture } from './londonArchitecture.js'
import { landmarks } from './londonLandmarks.js'
import { facades, services } from './londonPlaces.js'
import { displayWindow } from './londonWindows.js'
import * as T from 'three'
import data from './london.json'
import { climate } from './seasons.js'
export const store = [1299.3, 539.9]
export function painted(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}
// London stock brick, red brick and stucco bays. Separate window emission at dusk.
function elevation(i, night) {
  return painted(512, 1024, (c) => {
    let seed = 7351 + i
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    function rect(x, y, w, h, col) {
      c.fillStyle = col
      c.fillRect(x, y, w, h)
    }
    rect(0, 0, 512, 1024, ['#9b6755', '#ddceb7', '#944b38', '#ab947a', '#ba8b5b'][i])
    for (let y = 0; y < 1024; y += 8)
      for (let x = -32; x < 512; x += 32)
        rect(x + (y % 16 ? 16 : 0), y, 31, 7, i === 1 ? '#ffffff10' : rnd() < 0.5 ? '#40120729' : '#ffdda124')
    if (night) rect(0, 0, 512, 1024, 'black')
    for (let j = 0; j < 4; j++) {
      const y = j * 256
      if (!night) {
        rect(0, y, 512, 16, '#57382688')
        rect(0, y, 512, 9, '#f3e4ce')
        if (i === 4) for (let k = 0; k < 512; k += 24) rect(k, y + 12, 8, 9, '#ffdd90')
      }
      for (let x of [55, 311]) {
        const lit = (j * 3 + x + i) % 5 < 2
        if (!night) {
          rect(x - 16, y + 35, 178, 197, '#251e2066')
          rect(x - 9, y + 38, 164, 185, '#eee1ca')
          rect(x - 15, y + 30, 176, 12, '#f8ead4')
          rect(x - 18, y + 218, 182, 11, '#fff5de')
          rect(x - 18, y + 229, 182, 6, '#3d241a66')
        }
        const g = c.createLinearGradient(x, y + 45, x + 100, y + 210)
        g.addColorStop(0, night ? (lit ? '#8d5227' : 'black') : '#81939d')
        g.addColorStop(1, night ? (lit ? '#ffbc68' : 'black') : '#1d2530')
        rect(x, y + 46, 145, 167, g)
        for (let k = 0; k < 6; k++) rect(x + k * 6, y + 46, 5, 167, night ? '#29160444' : '#d8cab352')
        for (let k = 1; k < 4; k++) rect(x + 36 * k, y + 46, 3, 167, night ? 'black' : '#dfdad2')
        for (let k = 1; k < 4; k++)
          rect(x, y + 46 + k * 41, 145, k === 2 ? 7 : 2, night ? 'black' : '#ede7dc')
        if (j === 2 || i === 4) {
          for (let k = -14; k < 165; k += 10) rect(x + k, y + 169, 3, 53, '#252324')
          rect(x - 18, y + 166, 182, 6, '#211f20')
          rect(x - 18, y + 212, 182, 5, '#262223')
        }
      }
    }
  })
}
export function londonMesh(scene, trees, finishes) {
  const pi = Math.PI,
    lit = [],
    tiles = new Map(),
    mats = new Map()
  const material = (color) => {
    if (!mats.has(color)) mats.set(color, new T.MeshLambertMaterial({ color, side: T.DoubleSide }))
    return mats.get(color)
  }
  const walls = Array.from({ length: 5 }, (_, i) => {
    const m = new T.MeshLambertMaterial({
      map: elevation(i, false),
      emissive: 0xffffff,
      emissiveMap: elevation(i, true),
      side: T.DoubleSide,
    })
    lit.push(m)
    return m
  })
  const paving = material(0xc7bfb1),
    grass = material(0x71904e),
    asphalt = material(0x54555a)
  paving.map = painted(256, 256, (c) => {
    c.fillStyle = '#a9a69f'
    c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 4; i++)
      for (let j = -1; j < 3; j++) {
        c.fillStyle = ['#efede9', '#e8e6e3', '#f6f5ef'][(i + j + 3) % 3]
        c.fillRect(j * 128 + (i % 2) * 64, i * 64, 127, 63)
      }
  })
  function batch(x, z, m) {
    const key = Math.floor(x / 114) + ',' + Math.floor(z / 114) + ',' + m.id
    if (!tiles.has(key)) tiles.set(key, { p: [], uv: [], index: [], m })
    return tiles.get(key)
  }
  function quad(a, b, c, d, m, u = 1, v = 1, uv) {
    const g = batch(a[0], a[2], m),
      i = g.p.length / 3
    g.p.push(...a, ...b, ...c, ...d)
    g.uv.push(...(uv || [0, 0, u, 0, u, v, 0, v]))
    g.index.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  function poly(p, y, m) {
    const g = batch(p[0][0], p[0][1], m),
      i = g.p.length / 3
    for (const [x, z] of p) {
      g.p.push(x, y, z)
      g.uv.push(x / 3, z / 3)
    }
    for (const [a, b, c] of T.ShapeUtils.triangulateShape(
      p.map(([x, z]) => new T.Vector2(x, z)),
      [],
    ))
      g.index.push(i + a, i + c, i + b)
  }
  function grit(m, count, grain) {
    m.map = painted(256, 256, (c) => {
      c.fillStyle = '#f5f5f5'
      c.fillRect(0, 0, 256, 256)
      c.fillStyle = '#05081221'
      let seed = 7423
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      for (let i = 0; i < count; i++) c.fillRect(256 * rnd(), 256 * rnd(), grain, 0.8 + rnd() * 1.5)
    })
  }
  grit(asphalt, 14400, 0.76)
  grit(grass, 19000, 1.12)
  const floor = new T.Mesh(new T.PlaneGeometry(2000, 1600), paving)
  floor.geometry.attributes.uv.array.forEach((a, i, arr) => (arr[i] = a * (i % 2 ? 600 : 750)))
  floor.rotation.x = -pi / 2
  floor.position.set(950, -0.045, 680)
  floor.receiveShadow = true
  scene.add(floor)
  for (const [, water, p] of data.gardens)
    poly(p, water ? -0.031 : -0.036, water ? material(0x466c75) : grass)
  const cube = new T.BoxGeometry(),
    metal = material(0x30373b),
    bulb = material(0xfff2d9)
  bulb.emissive.set(0xffce81)
  lit.push(bulb)
  const group = new Map()
  function box(x, y, z, w, h, d, m, angle = 0, geometry = cube) {
    const key = [Math.floor(x / 140), Math.floor(z / 140), m.id, geometry.id].join()
    if (!group.has(key)) group.set(key, { m, geometry, parts: [] })
    group.get(key).parts.push(
      new T.Matrix4()
        .makeRotationY(angle)
        .scale(new T.Vector3(w, h, d))
        .setPosition(x, y, z),
    )
  }
  const cap = material(0x574f4a),
    trim = material(0xe5d5ba)
  const terrace = terraces(data, box, material, trim, metal)
  for (const [idx, [name, h, p]] of data.buildings.entries()) {
    const harrods = name === 'Harrods',
      hall = name === 'Royal Albert Hall'
    const church = facades.some((f) => f[0] === name && f[5] === 'Churches')
    const style = Math.floor(p[0][0] / 38 + p[0][1] / 42) % 4
    const special = church
      ? 0xb7a589
      : hall
        ? 0x984e35
        : name === 'Natural History Museum'
          ? 0xb99872
          : name === "Queen's Tower"
            ? 0xe0d8c7
            : 0
    const top = hall ? 21 : name === 'Brompton Oratory' ? 13 : name === "Queen's Tower" ? 66 : h
    poly(p, top, cap)
    for (let i = 0; i < p.length; i++) {
      const [x, z] = p[i],
        [u, v] = p[(i + 1) % p.length],
        l = Math.hypot(x - u, z - v)
      if (l < 0.02) continue
      const yaw = Math.atan2(z - v, u - x)
      const m = special
        ? material(special)
        : walls[harrods ? 4 : name ? style : terrace((x + u) / 2, (z + v) / 2, yaw, l, h, style)]
      quad(
        [x, -0.1, z],
        [u, -0.1, v],
        [u, top, v],
        [x, top, z],
        m,
        Math.max(0.5, Math.round(l / 3.55) / 2),
        Math.max(1, Math.round(top / 3.6)) / 4,
      )
      if (l > 3.8 && !special) {
        box((x + u) / 2, top - 0.26, (z + v) / 2, l + 0.14, 0.43, 0.55, trim, yaw)
        box((x + u) / 2, 3.64, (z + v) / 2, l + 0.1, 0.21, 0.35, trim, yaw)
        if (!name && l > 4.3) {
          const cx = (x + u) / 2,
            cz = (z + v) / 2
          const door = material([0x153932, 0x40312f, 0x76272a, 0x1d2a42][idx % 4])
          box(cx, 1.44, cz, 1.62, 2.88, 0.26, trim, yaw)
          box(cx, 1.31, cz, 1.21, 2.59, 0.31, door, yaw)
          box(cx, 2.9, cz, 1.93, 0.18, 0.67, trim, yaw)
          box(cx, 0.09, cz, 1.8, 0.19, 0.8, cap, yaw)
          box(cx, 1, cz, 0.37, 0.087, 0.34, material(0xd0a860), yaw)
        }
        if (idx % 3 === 0 && l > 5) box(x, top + 0.76, z, 0.92, 1.65, 1.2, cap, yaw)
      }
    }
  }
  for (const [h, p] of data.passages) {
    if (h <= 3.5) continue
    poly(p, h, cap)
    poly(p, 3.4, cap)
    p.forEach(([x, z], i) => {
      const [u, v] = p[(i + 1) % p.length]
      quad(
        [x, 3.4, z],
        [u, 3.4, v],
        [u, h, v],
        [x, h, z],
        walls[1],
        Math.max(0.5, Math.round(Math.hypot(u - x, v - z) / 3) / 2),
        Math.ceil((h - 3.4) / 3.6) / 4,
      )
    })
  }
  const ball = new T.SphereGeometry(0.5, 32, 16)
  landmarks(box, material, ball, trim, metal, bulb)
  architecture(box, material, ball, trim, metal, bulb, data, lit)
  for (const [x, z] of [
    [1314, 555],
    [1363, 516],
    [1276, 602],
  ]) {
    box(x, 28, z, 8, 6, 8, trim, 0.8)
    box(x, 31, z, 9, 9, 9, material(0x527869), 0, ball)
    box(x, 36, z, 0.26, 3, 0.26, bulb)
  }
  const paint = material(0xf5eddb),
    line = material(0xe6bb57),
    cycle = material(0x398285)
  for (const [name, w, type, p] of data.roads) {
    let gap = 8
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [u, v] = p[i],
        l = Math.hypot(u - x, v - z)
      if (l < 0.05) continue
      const dx = (u - x) / l,
        dz = (v - z) / l,
        angle = Math.atan2(-dz, dx)
      function strip(s, e, offset, width, y, m) {
        const pt = (d, a) => [x + d * dx - dz * a, y, z + d * dz + dx * a]
        const a = offset - width / 2,
          b = offset + width / 2
        quad(pt(s, a), pt(s, b), pt(e, b), pt(e, a), m, width / 4, (e - s) / 4)
      }
      strip(
        -w * 0.24,
        l + w * 0.24,
        0,
        w,
        type === 1 ? 0 : type === 2 ? 0.008 : -0.022,
        type === 1 ? asphalt : type === 2 ? cycle : material(0xaaa395),
      )
      if (type === 1 && w > 5) {
        for (const side of [-1, 1]) strip(0, l, side * (w / 2 - 0.23), 0.094, 0.01, line)
        for (let j = 1; j + 2 < l; j += 6) strip(j, j + 2, 0, 0.1, 0.011, paint)
        for (; gap < l; gap += 31) {
          const a = x + gap * dx - dz * (w / 2 + 0.52),
            b = z + gap * dz + dx * (w / 2 + 0.52)
          box(a, 3, b, 0.116, 6, 0.116, metal)
          box(a + 0.5 * dz, 6, b - 0.5 * dx, 0.28, 0.14, 1.22, metal, angle)
          box(a + 0.83 * dz, 5.91, b - 0.83 * dx, 0.25, 0.055, 0.58, bulb, angle)
        }
        gap -= l
      }
    }
  }
  for (const [x, z, a] of data.parking) {
    for (let j of [-1, 1])
      box(x + j * Math.sin(a) * 2.8, 0.02, z + j * Math.cos(a) * 2.8, 2, 0.016, 0.083, paint, a)
  }
  // Keep lettering legible at street level without creating a material for every shop.
  const displays = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const map = painted(512, 512, (c) => displayWindow(c, i))
    const m = new T.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map })
    lit.push(m)
    return m
  })
  const serviceNames = new Set(services.map((row) => row[0]))
  const signs = [
    ['Sainsbury’s', ...store, 0.72, 14],
    ...data.shops.filter(
      ([name]) =>
        ![
          'Royal Albert Hall',
          'Royal School of Mines',
          'Mandarin Oriental Hyde Park',
          'Science Museum',
          'Natural History Museum',
          "Queen's Tower",
          'Imperial College Main Entrance',
          'Imperial College Business School',
        ].includes(name) && ![...facades, ...services].some(([n]) => n === name),
    ),
    ['Harvey Nichols', 1573.45, 297.1, -2.734, 8, false, true],
    ['Mandarin Oriental Hyde Park', 1548.05, 275.4, 0.3026, 10, false, true],
    ['Science Museum', 586.9, 798.05, 1.716, 9, false, true],
    ['Natural History Museum', 438.8, 981.65, 0.156, 10, false, true],
    ['Imperial College London', 562.7, 627.4, 1.714, 8, false, true],
    ['Royal Albert Hall', 346.35, 367.65, -2.986, 8, false, true],
    ['Royal School of Mines', 477.2, 547.95, -2.9901, 10, false, true],
    ['Knightsbridge Station', 1385.54, 506.88, -0.69, 9, false, true],
    ['South Kensington Station', 596.46, 1191.81, -0.286, 9, false, true],
    ...services,
    ...facades
      .filter((row) => row[5] === 'Schools')
      .map(([name, x, z, a]) => [name, x, z, a, 6, false, true]),
    ...data.roads
      .filter((r) => r[0] && r[2] === 1)
      .map(([n, w, k, p]) => {
        const [x, z] = p[0],
          [u, v] = p[1],
          a = Math.atan2(v - z, x - u)
        return [n, x - (w / 2 + 0.67) * Math.sin(a), z - (w / 2 + 0.67) * Math.cos(a), a, 2.2, true]
      }),
  ]
  const glass = material(0x2e444a),
    gold = material(0xcba86a),
    green = material(0x12483c)
  for (let j = 0; j < signs.length; j += 128) {
    const rows = signs.slice(j, j + 128)
    const map = painted(2048, 2048, (c) => {
      rows.forEach(([name, , , , , street], i) => {
        const x = (i % 4) * 512,
          y = Math.floor(i / 4) * 64
        c.fillStyle = street
          ? '#fffbf4'
          : name === 'Harrods'
            ? '#073f30'
            : name === 'Sainsbury’s'
              ? '#e86100'
              : ['#302938', '#164e50', '#70252a', '#222935'][i % 4]
        c.fillRect(x, y, 512, 64)
        c.fillStyle = street ? '#202126' : name === 'Harrods' ? '#ffdd84' : 'white'
        c.font = name === 'Harrods' ? 'italic bold 58px Georgia' : '700 42px Inter'
        c.textAlign = 'center'
        c.fillText(street ? name.toUpperCase() : name, x + 256, y + 47, 484)
      })
    })
    const sign = new T.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map })
    lit.push(sign)
    rows.forEach(([name, x, z, a, l, street, school], i) => {
      const w = street ? 2.2 : Math.min(8, l * 0.94),
        y = street
          ? 2.45
          : {
              'Harvey Nichols': 3.72,
              'Mandarin Oriental Hyde Park': 3.72,
              'Science Museum': 6.83,
              'Royal School of Mines': 6.32,
              'Knightsbridge Station': 4.66,
              'South Kensington Station': 5.38,
              'Natural History Museum': 6.52,
              'Royal Albert Hall': 5.97,
              'Imperial College London': 5.56,
            }[name] || 3.09,
        h = street ? 0.34 : 0.68
      const at = (r, alt, d) => [
        x + Math.cos(a) * r + Math.sin(a) * d,
        alt,
        z - Math.sin(a) * r + Math.cos(a) * d,
      ]
      const u = (i % 4) / 4 + 0.001,
        v = 1 - Math.floor(i / 4) / 32 - 0.001
      const face =
        name === 'Knightsbridge Station'
          ? 2.7
          : name === 'Harrods'
            ? 1.35
            : y > 5
              ? 2.14
              : name === 'Sainsbury’s'
                ? 1.64
                : school
                  ? 0.86
                  : serviceNames.has(name)
                    ? 0.98
                    : 0.31
      const point = (s, t) => at((s * w) / 2, y + (t * h) / 2, face)
      quad(point(-1, -1), point(1, -1), point(1, 1), point(-1, 1), sign, 1, 1, [
        u,
        v - 0.029,
        u + 0.248,
        v - 0.029,
        u + 0.248,
        v,
        u,
        v,
      ])
      box(...at(0, y, face - 0.095), w + 0.052, h + 0.052, 0.18, metal, a)
      if (school) return
      if (street) {
        box(x, 1.21, z, 0.076, 2.5, 0.076, metal)
        return
      }
      const length = Math.min(64, l),
        columns = Math.ceil(length / 2.8)
      box(x, 1.36, z, length, 2.8, 0.32, glass, a)
      for (let c = 0; c <= columns; c++) {
        const r = (c / columns - 0.5) * length
        box(...at(r, 1.35, 0.22), 0.13, 2.7, 0.19, gold, a)
        if (c === columns) continue
        const mid = r + length / columns / 2
        const grocery = name === 'Sainsbury’s',
          door = grocery && c === Math.floor(columns / 2)
        const pt = (s, y) => at(mid + (s * length) / columns / 2, y, 0.172)
        if (!door)
          quad(
            pt(-1, 0.18),
            pt(1, 0.18),
            pt(1, 2.73),
            pt(-1, 2.73),
            displays[
              grocery || name === 'Little Waitrose'
                ? 0
                : serviceNames.has(name)
                  ? /Bank|HSBC/.test(name)
                    ? 5
                    : /Post/.test(name)
                      ? 6
                      : /Library/.test(name)
                        ? 7
                        : 4
                  : 1 + ((i + c) % 3)
            ],
          )
        else {
          for (const side of [-1, 1]) {
            box(...at(mid + side * 0.13, 1.13, 0.26), 0.03, 0.63, 0.04, gold, a)
            box(...at(mid + side * 0.057, 1.16, 0.18), 0.038, 2.2, 0.051, trim, a)
          }
          box(...at(mid, 0.035, 0.86), 2.26, 0.046, 1.45, metal, a)
        }
        if (grocery) {
          box(...at(mid, 2.68, 0.81), length / columns, 0.115, 1.59, metal, a)
          box(...at(mid, 2.63, 1.49), length / columns, 0.06, 0.055, material(0xff6a00), a)
          box(...at(mid, 2.61, 0.91), 1.48, 0.05, 0.1, bulb, a)
        }
        box(...at(mid, 2.28, 0.2), length / columns, 0.059, 0.1, gold, a)
        box(...at(mid, 0.24, 0.19), length / columns, 0.46, 0.12, cap, a)
        if (name === 'Harrods') {
          box(...at(mid, 2.64, 0.64), length / columns - 0.04, 0.16, 1.23, green, a)
          box(...at(mid, 2.54, 1.19), length / columns - 0.04, 0.17, 0.05, gold, a)
          box(...at(mid, 2.53, 0.33), 1.8, 0.08, 0.16, bulb, a)
        }
      }
    })
  }
  const red = material(0xde102e),
    blue = material(0x102770)
  const roundel = new T.TorusGeometry(0.57, 0.122, 8, 36)
  const tubeSign = painted(512, 96, (c) => {
    c.fillStyle = '#122b80'
    c.fillRect(0, 0, 512, 96)
    c.fillStyle = 'white'
    c.font = '800 57px Inter'
    c.textAlign = 'center'
    c.fillText('UNDERGROUND', 256, 68, 480)
  })
  const label = new T.MeshBasicMaterial({ map: tubeSign })
  for (const [index, [x, z]] of data.tube.entries()) {
    if (index === 1 || index === 4) {
      const south = index === 1,
        a = south ? -0.286 : -0.69
      const [cx, cz] = south ? [596.46, 1191.81] : [1385.54, 506.88]
      const d = south ? 1.61 : 2.96
      const px = cx - 4.85 * Math.cos(a) + d * Math.sin(a),
        pz = cz + 4.85 * Math.sin(a) + d * Math.cos(a)
      box(px, 3.52, pz, 1, 1, 1, red, a, roundel)
      box(px, 3.52, pz, 1.84, 0.36, 0.34, blue, a)
      const sign = new T.Mesh(new T.PlaneGeometry(1.81, 0.34), label)
      sign.rotation.y = a
      sign.position.set(px + 0.18 * Math.sin(a), 3.52, pz + 0.18 * Math.cos(a))
      scene.add(sign)
      continue
    }
    box(x, 1.49, z, 0.125, 3, 0.125, metal)
    box(x, 3.05, z, 1, 1, 1, red, 0, roundel)
    box(x, 3.05, z, 1.84, 0.36, 0.34, blue)
    for (const s of [-1, 1]) {
      const q = new T.Mesh(new T.PlaneGeometry(1.81, 0.34), label)
      q.position.set(x, 3.05, z + s * 0.18)
      q.rotation.y = s === 1 ? 0 : pi
      scene.add(q)
    }
  }
  // Low wrought-iron perimeter and swings at Hyde Park Playground.
  const wood = material(0xb57a42),
    rope = material(0x393d47)
  for (const side of [-1, 1]) {
    for (let n = -15; n <= 15; n++) {
      if (Math.abs(n) < 2) continue
      box(1368 + n, 0.48, 158 + side * 10, 0.055, 0.98, 0.055, metal)
    }
    for (let i of [-1, 1])
      for (let y of [0.25, 0.84]) box(1368 + i * 8.5, y, 158 + side * 10, 13.1, 0.05, 0.06, metal)
    box(1362 + side * 2, 1.27, 154, 0.16, 2.55, 0.16, wood)
    box(1362 + side, 0.55, 154, 0.61, 0.08, 0.34, red)
    for (const r of [-1, 1]) box(1362 + side + 0.26 * r, 1.53, 154, 0.024, 1.96, 0.024, rope)
  }
  box(1362, 2.55, 154, 4.38, 0.19, 0.19, wood)
  // Only instanced meshes have the instanceMatrix used by the shop finish shader.
  const finishesByMaterial = new Map()
  for (const [sample, colours] of [
    [0xae6849, [0x914f37, 0x93493a, 0x994837]],
    [0xb08570, [0x796957, 0xbb7547]],
    [0xcac4b9, [0xb99872, 0xc7b392]],
    [0xebe5d7, [0xe5dcca, 0xe0d8c7, 0xe5d5ba]],
  ]) {
    const source = finishes?.get(sample)
    if (!source) continue
    for (const colour of colours) {
      const base = material(colour)
      const surface = base.clone()
      surface.map = source.map
      surface.onBeforeCompile = source.onBeforeCompile
      finishesByMaterial.set(base, surface)
    }
  }
  for (const { m, geometry, parts } of group.values()) {
    const mesh = new T.InstancedMesh(geometry, finishesByMaterial.get(m) ?? m, parts.length)
    parts.forEach((matrix, i) => mesh.setMatrixAt(i, matrix))
    scene.add(mesh)
  }
  for (const { p, uv, index, m } of tiles.values()) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(index)
    g.computeVertexNormals()
    const mesh = new T.Mesh(g, m)
    mesh.receiveShadow = true
    mesh.castShadow = walls.includes(m)
    scene.add(mesh)
  }
  const grove = data.trees.map(([x, z], i) => trees.plant(scene, x, z, i % 3, 1.05 + (i % 4) * 0.18))
  for (const [x, z] of [
    [1368, 158],
    [1501, 740],
    [324, 250],
  ]) {
    for (let n = 0; n < 18; n++) {
      const a = (n * pi) / 9
      grove.push(
        trees.plant(
          scene,
          x + Math.cos(a) * (13 + (n % 5)),
          z + Math.sin(a) * (12 + (n % 4)),
          n % 3,
          1.1 + (n % 4) * 0.18,
        ),
      )
    }
  }
  return (x, z) => {
    const [day, , snow, season] = climate.value
    for (const m of lit) m.emissiveIntensity = 0.07 + (1 - day) * 0.95
    grass.color.setHex([0x89aa54, 0x72944e, 0x9d8849, 0xdce4ee][season])
    paving.color.setHex(snow ? 0xf2f7ff : 0xc7bfb1)
    for (const t of grove) t.visible = (x - t.position.x) ** 2 + (z - t.position.z) ** 2 < 85 ** 2
  }
}
