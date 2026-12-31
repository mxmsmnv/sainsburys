import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Four public buildings: a bank and a post office on Sloane Street, a hotel by the gardens and
// a picture house that closes the view along Brompton Walk. All names and films are invented.
const pi = Math.PI
const stone = 0xe8dfca, pale = 0xf4eee0, iron = 0x232f34, brass = 0xb38b53, slate = 0x39434b
// Rows of the Sloane Street terrace that these buildings take over.
export const sites = new Set([0, 1, 2, 5, 6])

const films = [
  { title: ['THE LAST', 'TRAM HOME'], tag: 'Every city keeps one secret', by: 'A film by Iris Calloway', kind: 'tram' },
  { title: ['SALT', '& STARS'], tag: 'Two sailors. One lighthouse.', by: 'Winner · Harbour Film Festival', kind: 'sea' },
  { title: ['CAPTAIN', 'BISCUIT'], tag: 'Small dog. Big orbit.', by: 'In cinemas for all the family', kind: 'dog' },
  { title: ['A QUIET', 'ORCHARD'], tag: 'Some things take a summer', by: 'Written by Tomas Verrall', kind: 'orchard' },
]

function poster(film) {
  return (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h)
    const wash = { tram: ['#0f1b33', '#c8593a'], sea: ['#0a2036', '#3f8a93'], dog: ['#3b2a78', '#f08a4b'], orchard: ['#f3d9a4', '#dd8f55'] }[film.kind]
    sky.addColorStop(0, wash[0])
    sky.addColorStop(1, wash[1])
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    const dot = (x, y, r, f) => {
      c.fillStyle = f
      c.beginPath()
      c.arc(x, y, r, 0, 2 * pi)
      c.fill()
    }
    const poly = (f, ...p) => {
      c.fillStyle = f
      c.beginPath()
      p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
      c.fill()
    }
    if (film.kind === 'tram') {
      dot(w * 0.7, h * 0.3, 74, '#f7d9a0')
      for (let i = 0; i < 9; i++) {
        const H = 120 + ((i * 71) % 130)
        c.fillStyle = i % 2 ? '#1c2746' : '#141d38'
        c.fillRect(i * 58 - 10, h * 0.62 - H, 60, H + 60)
        c.fillStyle = '#f6c56a'
        for (let k = 0; k < 9; k++) if ((i * 3 + k * 5) % 4 === 0) c.fillRect(i * 58 + (k % 3) * 15, h * 0.62 - H + 16 + Math.floor(k / 3) * 26, 7, 11)
      }
      poly('#0a0f1f', [0, h], [w, h], [w * 0.62, h * 0.6], [w * 0.4, h * 0.6])
      c.fillStyle = '#a7352b'
      c.beginPath()
      c.roundRect(w * 0.36, h * 0.46, w * 0.3, h * 0.24, 14)
      c.fill()
      c.fillStyle = '#ffe3a1'
      for (const u of [0.39, 0.475, 0.56]) c.fillRect(w * u, h * 0.49, w * 0.07, h * 0.075)
      dot(w * 0.43, h * 0.65, 10, '#fff2c4')
      dot(w * 0.59, h * 0.65, 10, '#fff2c4')
      for (const s of [-1, 1]) poly('#ffe9b022', [w * (0.51 + s * 0.08), h * 0.65], [w * (0.51 + s * 0.5), h], [w * (0.51 + s * 0.1), h])
    } else if (film.kind === 'sea') {
      for (let i = 0; i < 90; i++) dot((i * 97) % w, ((i * i * 13) % (h * 0.5)) | 0, i % 7 ? 1.3 : 2.8, '#fff6d8')
      poly('#fff3c433', [w * 0.62, h * 0.3], [0, h * 0.14], [0, h * 0.42])
      poly('#f4efe2', [w * 0.57, h * 0.66], [w * 0.7, h * 0.66], [w * 0.665, h * 0.33], [w * 0.605, h * 0.33])
      c.fillStyle = '#b8432f'
      for (const u of [0.4, 0.52]) c.fillRect(w * 0.588, h * u, w * 0.096, h * 0.055)
      c.fillStyle = '#ffd978'
      c.fillRect(w * 0.607, h * 0.275, w * 0.057, h * 0.05)
      poly('#7f2c22', [w * 0.595, h * 0.275], [w * 0.677, h * 0.275], [w * 0.636, h * 0.235])
      poly('#10202c', [w * 0.45, h * 0.72], [w * 0.52, h * 0.64], [w * 0.76, h * 0.64], [w * 0.9, h * 0.72])
      for (let j = 0; j < 7; j++) {
        c.fillStyle = ['#2f7480', '#245f6d', '#1b4d5c'][j % 3]
        c.beginPath()
        c.moveTo(0, h)
        for (let x = 0; x <= w; x += 6) c.lineTo(x, h * (0.69 + j * 0.045) + 7 * Math.sin(x * 0.03 + j * 2))
        c.lineTo(w, h)
        c.fill()
      }
      poly('#f3ead2', [w * 0.2, h * 0.72], [w * 0.2, h * 0.56], [w * 0.32, h * 0.72])
      poly('#6b3a26', [w * 0.12, h * 0.73], [w * 0.35, h * 0.73], [w * 0.31, h * 0.77], [w * 0.16, h * 0.77])
    } else if (film.kind === 'dog') {
      for (let i = 0; i < 60; i++) dot((i * 131) % w, (i * i * 17) % (h * 0.7), i % 6 ? 1.6 : 3.4, '#ffeec8')
      dot(w * 0.2, h * 0.24, 44, '#f6c667')
      c.strokeStyle = '#ffe6b0'
      c.lineWidth = 9
      c.beginPath()
      c.ellipse(w * 0.2, h * 0.24, 74, 15, -0.35, 0, 2 * pi)
      c.stroke()
      dot(w * 0.52, h * 0.47, 122, '#dfeef6')
      dot(w * 0.52, h * 0.47, 106, '#27496a')
      poly('#8a5530', [w * 0.33, h * 0.38], [w * 0.39, h * 0.35], [w * 0.41, h * 0.52], [w * 0.34, h * 0.53])
      poly('#8a5530', [w * 0.71, h * 0.38], [w * 0.65, h * 0.35], [w * 0.63, h * 0.52], [w * 0.7, h * 0.53])
      dot(w * 0.52, h * 0.46, 72, '#c98a52')
      dot(w * 0.52, h * 0.505, 40, '#f3dcbb')
      for (const s of [-1, 1]) {
        dot(w * (0.52 + s * 0.075), h * 0.44, 11, '#21160f')
        dot(w * (0.53 + s * 0.075), h * 0.434, 4, '#fff')
      }
      dot(w * 0.52, h * 0.488, 13, '#21160f')
      poly('#e56a5a', [w * 0.5, h * 0.525], [w * 0.545, h * 0.525], [w * 0.525, h * 0.56])
      c.fillStyle = '#e8eef0'
      c.beginPath()
      c.roundRect(w * 0.28, h * 0.6, w * 0.48, h * 0.16, 30)
      c.fill()
      c.fillStyle = '#d5503c'
      c.fillRect(w * 0.4, h * 0.635, w * 0.24, h * 0.055)
    } else {
      dot(w * 0.5, h * 0.36, 104, '#fbeec6')
      for (let j = 0; j < 4; j++) {
        c.fillStyle = ['#b9a45c', '#93924e', '#6e7d45', '#4c6338'][j]
        c.beginPath()
        c.moveTo(0, h)
        for (let x = 0; x <= w; x += 6) c.lineTo(x, h * (0.5 + j * 0.075) + 18 * Math.sin(x * 0.012 + j * 1.9))
        c.lineTo(w, h)
        c.fill()
      }
      for (const [x, y, k] of [[0.22, 0.6, 0.7], [0.8, 0.57, 0.62], [0.56, 0.7, 1.15]]) {
        c.fillStyle = '#4a3322'
        c.fillRect(w * x - 5 * k, h * y - 70 * k, 10 * k, 84 * k)
        for (let i = 0; i < 46; i++) {
          const a = i * 2.4,
            r = 9 * Math.sqrt(i) * k
          dot(w * x + r * Math.cos(a), h * y - 104 * k + r * Math.sin(a) * 0.8, 13 * k, ['#5c7a3a', '#496a30', '#718c46'][i % 3])
        }
        for (let i = 0; i < 9; i++) dot(w * x + 48 * k * Math.cos(i * 2.1), h * y - 104 * k + 38 * k * Math.sin(i * 1.7), 6 * k, '#c43f2c')
      }
    }
    const shade = c.createLinearGradient(0, h * 0.68, 0, h)
    shade.addColorStop(0, '#0000')
    shade.addColorStop(1, '#000b')
    c.fillStyle = shade
    c.fillRect(0, h * 0.68, w, h * 0.32)
    c.textAlign = 'center'
    c.fillStyle = '#fff6e2'
    c.font = '900 62px Inter, sans-serif'
    film.title.forEach((t, i) => c.fillText(t, w / 2, h * 0.835 + i * 58, w * 0.9))
    c.font = '600 19px Inter, sans-serif'
    c.fillText(film.tag, w / 2, h * 0.07, w * 0.9)
    c.font = '600 16px Inter, sans-serif'
    c.fillText(film.by, w / 2, h * 0.968, w * 0.9)
    c.strokeStyle = '#fff4d855'
    c.lineWidth = 3
    c.strokeRect(9, 9, w - 18, h - 18)
  }
}

export function archway(w, h, d = 0.16, band = 0.16) {
  const path = (P, r, y0) => {
    P.moveTo(-r, y0)
    P.lineTo(-r, h - w / 2)
    P.absarc(0, h - w / 2, r, pi, 0, true)
    P.lineTo(r, y0)
    P.closePath()
    return P
  }
  const frame = path(new T.Shape(), w / 2 + band, 0)
  frame.holes.push(path(new T.Path(), w / 2, 0))
  const pane = new T.ShapeGeometry(path(new T.Shape(), w / 2, 0), 20)
  const p = pane.attributes.position, uv = pane.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h)
  return { frame: new T.ExtrudeGeometry(frame, { depth: d, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1, curveSegments: 20 }), pane }
}
function column(r, h) {
  const shaft = new T.CylinderGeometry(r * 0.84, r, h, 60, 6)
  const p = shaft.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i))
    const k = 1 - 0.075 * Math.abs(Math.sin(a * 10)) ** 0.7
    p.setX(i, p.getX(i) * k)
    p.setZ(i, p.getZ(i) * k)
  }
  shaft.computeVertexNormals()
  const ring = (R, y, t) => new T.TorusGeometry(R, t, 10, 40).rotateX(pi / 2).translate(0, y, 0)
  const slab = (s, y, t) => new T.BoxGeometry(s, t, s).translate(0, y, 0)
  const parts = [shaft, ring(r * 1.08, -h / 2 + 0.05, 0.055), ring(r * 0.92, h / 2 - 0.05, 0.035), slab(r * 2.5, -h / 2 - 0.05, 0.12), slab(r * 2.3, h / 2 + 0.05, 0.12)]
  // Volutes of an Ionic capital.
  for (const s of [-1, 1]) parts.push(new T.CylinderGeometry(r * 0.34, r * 0.34, r * 2, 20).rotateX(pi / 2).translate(s * r * 0.95, h / 2 - 0.06, 0))
  return mergeGeometries(parts.map((g) => g.toNonIndexed()))
}

// Local axes: u runs along the front, v comes out of it.
const planks = new Map()
export const frontages = ({ box, cyl, orb, sign, form, solid }) => (X, Z, angle) => {
  const c = Math.cos(angle), s = Math.sin(angle)
  const at = (u, v) => [X + c * u + s * v, Z - s * u + c * v]
  return {
    at,
    // A plank tilted about the front's own horizontal axis.
    tilt(u, y, v, w, h, d, m, rx) {
      const key = [w, h, d, rx].map((n) => n.toFixed(3)).join()
      if (!planks.has(key)) planks.set(key, new T.BoxGeometry(w, h, d).rotateX(rx))
      const [x, z] = at(u, v)
      form(planks.get(key), x, y, z, 1, 1, 1, m, angle)
    },
    b(u, y, v, w, h, d, m, rz = 0, rx = 0) {
      const [x, z] = at(u, v)
      box(x, y, z, w, h, d, m, angle, rz, rx)
    },
    f(g, u, y, v, w, h, d, m, turn = 0) {
      const [x, z] = at(u, v)
      form(g, x, y, z, w, h, d, m, angle + turn)
    },
    r(u, y, v, w, h, m) {
      const [x, z] = at(u, v)
      cyl(x, y, z, w, h, m)
    },
    o(u, y, v, w, h, d, m) {
      const [x, z] = at(u, v)
      orb(x, y, z, w, h, d, m)
    },
    label(text, u, y, v, w, h, bg, fg, font = 'bold', size = 0.65) {
      const [x, z] = at(u, v)
      sign(text, x, y, z, w, h, bg, fg, angle, font, size)
    },
    stop(u, v, w, d, h) {
      const [x, z] = at(u, v), flat = Math.abs(c) > 0.5
      solid(x, z, flat ? w : d, flat ? d : w, h)
    },
  }
}

export function landmarks({ box, cyl, orb, sign, form, plane, windows, light, solid, contact, texture, panes }) {
  const lamp = light(0xffe9bd), cool = light(0x8fd0ff), red = light(0xff4a3a)
  const frontage = frontages({ box, cyl, orb, sign, form, solid })
  const sash = (F, u, y, w = 1.25, h = 1.95, trim = pale) => {
    F.b(u, y, 0.02, w + 0.2, h + 0.18, 0.1, trim)
    F.f(plane, u, y, 0.085, w, h, 1, panes)
    F.b(u, y - h / 2 - 0.12, 0.12, w + 0.42, 0.11, 0.3, trim)
  }
  const cornice = (F, y, w, m = stone, k = 1) => {
    F.b(0, y, 0.12 * k, w, 0.14, 0.26 * k, m)
    F.b(0, y + 0.14, 0.2 * k, w + 0.1, 0.14, 0.42 * k, m)
    F.b(0, y + 0.255, 0.26 * k, w + 0.2, 0.09, 0.56 * k, m)
  }

  // ---- Bank
  const tall = archway(1.7, 3.6), order = column(0.36, 4.7)
  function bank(X, Z, angle, grand) {
    const F = frontage(X, Z, angle), w = 12, h = 11.6
    F.b(0, 0.3, 0.1, w, 0.6, 0.24, 0xb9b0a0)
    // Banded masonry at street level.
    for (let i = 0; i < 10; i++) F.b(0, 0.83 + i * 0.44, 0.02, w, 0.415, 0.1, stone)
    for (const u of [-4.55, -2.28, 2.28, 4.55]) {
      F.f(tall.frame, u, 0.95, 0.06, 1, 1, 1, pale)
      F.f(plane, u, 2.55, 0.17, 1.7, 3.2, 1, windows.displayGlass)
      for (const k of [-0.28, 0.28]) F.b(u + k, 2.55, 0.13, 0.045, 3.2, 0.05, iron)
      for (const y of [1.75, 2.75, 3.68]) F.b(u, y, 0.13, 1.7, 0.045, 0.05, iron)
      F.b(u, 0.9, 0.17, 2.1, 0.13, 0.3, pale)
    }
    // Bronze doors between two columns.
    F.b(0, 2.35, 0.03, 2.2, 3.7, 0.2, pale)
    windows.room('bank', { X, Z, angle, w: 11.6, depth: 2.95, height: 3.95, openings: [[0, 1.8, 0.4, 3.1], ...[-4.55, -2.28, 2.28, 4.55].map((u) => [u, 1.7, 0.95, 3.7, true])] })
    F.f(plane, 0, 1.75, 0.16, 1.8, 2.7, 1, windows.displayGlass)
    for (const s of [-1, 1]) {
      F.b(s * 0.885, 1.75, 0.2, 0.07, 2.72, 0.09, brass)
      F.b(s * 0.03, 1.75, 0.2, 0.05, 2.72, 0.09, brass)
      F.b(s * 0.46, 0.55, 0.2, 0.8, 0.32, 0.06, brass)
      F.b(s * 0.46, 1.9, 0.2, 0.8, 0.05, 0.06, brass)
      F.b(s * 0.13, 1.45, 0.29, 0.035, 0.75, 0.05, 0xd8b466)
    }
    F.b(0, 3.14, 0.2, 1.84, 0.08, 0.1, brass)
    F.label('BANK', 0, 3.5, 0.2, 1.7, 0.5, '#1c3a34', '#f3dfa6')
    if (grand) for (const s of [-1, 1]) F.f(order, s * 1.36, 2.75, 0.3, 0.78, 1, 0.78, pale)
    F.b(0, 5.42, 0.2, w, 0.62, 0.36, pale)
    F.label('K N I G H T S B R I D G E   &   C O U N T Y   B A N K', 0, 5.42, 0.39, 10.6, 0.44, null, '#3b2f22', 'bold', 0.7)
    cornice(F, 5.78, w, pale)
    for (const y of [7.25, 9.7]) for (const u of [-4.8, -2.88, -0.96, 0.96, 2.88, 4.8]) sash(F, u, y, 1.12, y > 9 ? 1.5 : 1.85)
    for (const u of [-5.85, -3.84, -1.92, 0, 1.92, 3.84, 5.85]) {
      F.b(u, 8.4, 0.1, 0.34, 4.55, 0.2, pale)
      F.b(u, 10.62, 0.13, 0.48, 0.17, 0.28, pale)
    }
    cornice(F, h - 0.76, w, pale, 1.25)
    F.b(0, h - 0.18, 0.05, w, 0.6, 0.24, stone)
    // Projecting clock.
    F.b(0, 6.62, 0.55, 0.09, 0.09, 1, iron)
    F.r(0, 6.62, 1.05, 0.12, 0.8, iron)
    for (const s of [-1, 1]) F.f(dialPlate, s * 0.13, 6.62, 1.05, 1, 1, 1, clock, (s * pi) / 2)
    F.f(casing, 0, 6.62, 1.05, 1, 1, 1, iron, pi / 2)
    if (!grand) return
    // Cash machines set in the wall.
    for (const u of [-3.42, 3.42]) {
      F.b(u, 1.45, 0.13, 0.52, 1.35, 0.12, 0x24303a)
      F.f(plane, u, 1.68, 0.195, 0.36, 0.27, 1, atm)
      F.b(u, 1.4, 0.24, 0.34, 0.035, 0.14, 0x9aa3a6)
      for (let i = 0; i < 12; i++) F.b(u - 0.09 + (i % 3) * 0.09, 1.425, 0.2 + Math.floor(i / 3) * 0.028, 0.05, 0.012, 0.02, 0xd8dcda)
      F.b(u, 1.13, 0.2, 0.3, 0.035, 0.03, cool)
      F.label('CASH', u, 2.0, 0.196, 0.42, 0.13, '#1c3a34', '#f3dfa6')
    }
  }
  const casing = new T.CylinderGeometry(0.43, 0.43, 0.24, 40).rotateX(pi / 2)
  const dialPlate = new T.CircleGeometry(0.38, 40)
  const clock = texture(256, 256, (c, w) => {
    c.fillStyle = '#fdf8ea'
    c.beginPath()
    c.arc(128, 128, 128, 0, 2 * pi)
    c.fill()
    c.translate(w / 2, w / 2)
    for (let i = 0; i < 12; i++) {
      c.fillStyle = '#1d1d1b'
      c.fillRect(-5, -116, 10, i % 3 ? 18 : 32)
      c.rotate(pi / 6)
    }
    for (const [a, l, t] of [[5.23, 62, 12], [0.95, 92, 8]]) {
      c.save()
      c.rotate(a)
      c.fillRect(-t / 2, -l, t, l + 14)
      c.restore()
    }
  })
  const atm = texture(256, 192, (c, w, h) => {
    c.fillStyle = '#0d4f8c'
    c.fillRect(0, 0, w, h)
    c.fillStyle = 'white'
    c.textAlign = 'center'
    c.font = '700 27px Inter'
    c.fillText('Please insert', w / 2, 80)
    c.fillText('your card', w / 2, 114)
    c.fillStyle = '#8fd0ff'
    c.fillRect(48, 138, 160, 10)
  })

  // ---- Post office
  const notices = [['Send', 'a parcel', '#b3261e'], ['Passport', 'photos', '#1d4f7c'], ['Last post', '17:30', '#b3261e']].map(([a, bText, bg]) =>
    texture(256, 340, (c, w, h) => {
      c.fillStyle = '#fbf8f0'
      c.fillRect(0, 0, w, h)
      c.fillStyle = bg
      c.fillRect(0, 0, w, 206)
      c.fillStyle = '#f7d774'
      c.beginPath()
      c.roundRect(74, 50, 108, 82, 8)
      c.fill()
      c.strokeStyle = bg
      c.lineWidth = 7
      c.beginPath()
      c.moveTo(76, 54)
      c.lineTo(128, 98)
      c.lineTo(180, 54)
      c.stroke()
      c.fillStyle = '#22201c'
      c.textAlign = 'center'
      c.font = '800 42px Inter'
      c.fillText(a, w / 2, 258, w - 24)
      c.fillText(bText, w / 2, 306, w - 24)
    }),
  )
  function post(X, Z, angle) {
    const F = frontage(X, Z, angle), w = 6, crimson = 0xa3241c
    F.b(0, 0.28, 0.08, w, 0.56, 0.2, 0x6e1a15)
    F.b(0, 3.12, 0.16, w, 0.86, 0.34, crimson)
    F.label('POST OFFICE', 0, 3.12, 0.34, 5.1, 0.66, null, '#fff6df', 'bold', 0.78)
    for (const y of [2.68, 3.56]) F.b(0, y, 0.2, w, 0.05, 0.4, brass)
    for (const [u, W] of [[-1.72, 2.2], [1.95, 1.8]]) {
      F.f(plane, u, 1.62, 0.15, W, 2.05, 1, windows.displayGlass)
      for (const s of [-1, 0, 1]) F.b(u + (s * W) / 2, 1.62, 0.12, 0.07, 2.12, 0.12, crimson)
      for (const y of [0.58, 2.66]) F.b(u, y, 0.12, W + 0.07, 0.08, 0.14, crimson)
    }
    notices.forEach((m, i) => F.f(plane, [-2.35, -1.1, 2.4][i], 1.25, 0.17, 0.5, 0.67, 1, m))
    // Glazed door.
    windows.room('post', { X, Z, angle, w: 5.7, depth: 2.95, height: 2.66, openings: [[0.24, 1.0, 0.2, 2.55], [-1.72, 2.16, 0.6, 2.62], [1.95, 1.76, 0.6, 2.62]] })
    F.f(plane, 0.24, 1.4, 0.12, 1.1, 2.4, 1, windows.displayGlass)
    for (const s of [-1, 1]) F.b(0.24 + s * 0.52, 1.4, 0.14, 0.085, 2.45, 0.1, crimson)
    for (const y of [0.24, 1.05, 2.58]) F.b(0.24, y, 0.14, 1.05, y < 1 ? 0.24 : 0.09, 0.1, crimson)
    F.b(0.64, 1.3, 0.22, 0.04, 0.42, 0.06, brass)
    F.label('OPEN', 0.1, 1.95, 0.16, 0.42, 0.15, '#1f3b33', '#fff6df')
    // Letter boxes in the wall.
    F.b(-2.86, 1.3, 0.16, 0.2, 0.9, 0.2, 0xc02a20)
    F.b(-2.86, 1.5, 0.27, 0.14, 0.04, 0.02, 0x1b1b1b)
    for (const u of [-2, 0, 2]) for (const y of [4.95, 7.55]) sash(F, u, y, 1.05, 1.7)
    cornice(F, 8.95, w, pale)
    // Hanging sign.
    F.b(-2.7, 4.35, 0.5, 0.06, 0.06, 0.9, iron)
    const [x, z] = F.at(-2.7, 0.72)
    form(discPlate, x, 3.98, z, 1, 1, 1, crimson, angle + pi / 2)
    for (const s of [-1, 1]) {
      const [a, d] = F.at(-2.7 + s * 0.05, 0.72)
      sign('POST', a, 3.98, d, 0.58, 0.26, null, '#fff6df', angle + (s * pi) / 2)
    }
  }
  const discPlate = new T.CylinderGeometry(0.36, 0.36, 0.08, 40).rotateX(pi / 2)
  // A cast-iron pillar box: plinth, drum, moulded cap.
  const drum = new T.LatheGeometry([[0, 0], [0.27, 0], [0.27, 0.16], [0.235, 0.2], [0.235, 1.28], [0.29, 1.31], [0.29, 1.37], [0.26, 1.42], [0.16, 1.49], [0, 1.52]].map(([r, y]) => new T.Vector2(r, y)), 40)
  function pillarBox(x, z, angle) {
    const F = frontage(x, z, angle)
    F.f(drum, 0, 0.1, 0, 1, 1, 1, 0xb8201a)
    F.f(plane, 0, 0, 0, 0.001, 0.001, 1, 0x111111)
    F.b(0, 0.19, 0, 0.555, 0.17, 0.555, 0x191919)
    F.b(0, 1.2, 0.225, 0.27, 0.045, 0.04, 0x141414)
    F.b(0, 1.24, 0.24, 0.31, 0.03, 0.06, 0xb8201a)
    F.b(0, 0.9, 0.227, 0.17, 0.2, 0.02, pale)
    F.label('POST', 0, 0.95, 0.239, 0.15, 0.06, null, '#b8201a')
    F.b(0, 0.55, 0.23, 0.28, 0.36, 0.015, 0xa81c17)
    contact(x, 0.112, z, 0.95, 0.95)
    solid(x, z, 0.52, 0.52, 1.6)
  }

  // ---- Hotel
  const bow = new T.CylinderGeometry(1, 1, 1, 7, 1, false, -pi / 2, pi)
  function hotel(X, Z, angle, grand) {
    const F = frontage(X, Z, angle), w = 12, floors = 4, claret = 0x5d1f2b
    F.b(0, 1.95, 0.03, w, 3.9, 0.1, stone)
    F.b(0, 0.25, 0.09, w, 0.5, 0.2, 0x8d8779)
    for (let i = 1; i < 8; i++) F.b(0, 0.3 + i * 0.45, 0.083, w, 0.02, 0.006, 0xc9bea6)
    for (const u of [-4.3, -2.35, 2.35, 4.3]) {
      F.b(u, 1.85, 0.07, 1.66, 2.75, 0.12, pale)
      F.f(plane, u, 1.85, 0.16, 1.45, 2.5, 1, windows.displayGlass)
      F.b(u, 2.55, 0.16, 1.45, 0.05, 0.05, claret)
      F.b(u, 1.85, 0.16, 0.05, 2.5, 0.05, claret)
      for (let k = -2; k <= 2; k++) F.tilt(u + k * 0.36, 3.05, 0.52, 0.36, 0.045, 0.86, k % 2 ? pale : claret, 0.42)
      F.b(u, 2.82, 0.9, 1.8, 0.16, 0.03, claret)
      F.b(u, 0.52, 0.32, 1.45, 0.26, 0.28, 0x2f3c33)
      for (let k = -4; k <= 4; k++) F.o(u + k * 0.16, 0.72 + 0.03 * Math.sin(k * 3), 0.33, 0.22, 0.22, 0.26, k % 2 ? 0x3d5c36 : 0x4b6d3f)
      for (let k = -3; k <= 3; k++) F.o(u + k * 0.2, 0.83, 0.4, 0.075, 0.075, 0.075, k % 2 ? 0xf3e7ef : 0xb5475f)
    }
    // Revolving door under an iron and glass canopy.
    F.b(0, 1.75, 0.04, 2.5, 3.3, 0.14, pale)
    windows.room('lobby', { X, Z, angle, w: 11.6, depth: 2.95, height: 3.4, openings: [[0, 2.1, 0.15, 2.75], ...[-4.3, -2.35, 2.35, 4.3].map((u) => [u, 1.45, 0.6, 3.1])] })
    F.f(plane, 0, 1.45, 0.17, 2.1, 2.6, 1, windows.displayGlass)
    for (const s of [-1, 1]) {
      F.b(s * 1.05, 1.45, 0.24, 0.07, 2.66, 0.2, brass)
      F.b(s * 0.52, 1.42, 0.2, 0.04, 2.56, 0.05, brass)
      F.b(s * 0.27, 1.25, 0.235, 0.46, 0.04, 0.04, brass)
    }
    F.b(0, 1.42, 0.24, 0.05, 2.56, 0.1, brass)
    F.b(0, 2.8, 0.24, 2.2, 0.1, 0.24, brass)
    F.b(0, 0.115, 1.0, 2, 0.02, 1.7, claret)
    F.b(0, 3.42, 0.9, 3.5, 0.1, 1.75, iron)
    F.b(0, 3.35, 0.9, 3.2, 0.04, 1.5, lamp)
    F.b(0, 3.5, 1.79, 3.56, 0.4, 0.06, iron)
    F.label('SLOANE  GARDEN  HOTEL', 0, 3.5, 1.825, 3.4, 0.3, null, '#ffe2a0', 'bold', 0.72)
    for (const s of [-1, 1]) {
      F.b(s * 1.77, 3.5, 0.9, 0.05, 0.4, 1.78, iron)
      F.tilt(s * 1.6, 4.1, 0.75, 0.035, 0.035, 1.75, iron, 0.68)
      F.o(s * 1.32, 2.3, 0.35, 0.22, 0.34, 0.22, lamp)
      F.b(s * 1.32, 2.5, 0.3, 0.14, 0.05, 0.24, brass)
    }
    cornice(F, 3.98, w, pale)
    F.label('HOTEL', 0, 4.62, 0.12, 2.1, 0.44, null, '#4a1d26', 'bold', 0.9)
    const h = 4.3 + floors * 2.9
    for (let j = 0; j < floors; j++) {
      const y = 5.75 + j * 2.9
      if (j) for (const u of [-1.0, 1.0]) sash(F, u, y, 1.05, 1.8)
      // Bowed windows rising through every floor.
      for (const u of [-3.6, 3.6]) {
        F.f(bow, u, y - 1.1, 0, 1.75, 0.95, 0.85, 0x9a5038)
        F.f(bow, u, y + 0.05, 0, 1.66, 1.75, 0.79, 0x32434d)
        for (let k = 0; k <= 7; k++) {
          const a = -pi / 2 + (k * pi) / 7
          F.b(u + 1.7 * Math.sin(a), y + 0.05, 0.82 * Math.cos(a), 0.11, 1.8, 0.11, pale)
        }
        for (const [q, k] of [[-0.62, 1.85], [0.92, 1.85], [0.32, 1.72]]) F.f(bow, u, y + q, 0, k, q === 0.32 ? 0.05 : 0.13, k * 0.49, pale)
      }
      if (j < floors - 1) F.b(0, y + 1.42, 0.05, w, 0.13, 0.16, pale)
    }
    cornice(F, h - 0.4, w, pale, 1.3)
    if (!grand) return
    for (const s of [-1, 1]) {
      // Flags over the entrance.
      const [x, z] = F.at(s * 1.05, 0.7)
      form(pole, x, 5.4, z, 1, 1, 1, brass, angle)
      F.f(banner, s * 1.05, 5.55, 0.95, 1, 1, 1, s < 0 ? 0x5d1f2b : 0x23405c)
      // Clipped bay trees in lead tubs.
      const [a, d] = F.at(s * 1.5, 0.62)
      F.b(s * 1.5, 0.37, 0.62, 0.42, 0.5, 0.42, 0x59626a)
      F.r(s * 1.5, 0.92, 0.62, 0.05, 0.7, 0x5b4330)
      F.o(s * 1.5, 1.55, 0.62, 0.62, 0.62, 0.62, 0x35522f)
      F.o(s * 1.5, 1.56, 0.62, 0.59, 0.67, 0.64, 0x43643a)
      solid(a, d, 0.42, 0.42, 1.8)
    }
  }
  const pole = new T.CylinderGeometry(0.025, 0.025, 1.7, 10).rotateX(pi / 4)
  const banner = (() => {
    const g = new T.PlaneGeometry(1, 1, 14, 8), p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5
      p.setXYZ(i, 0.05 * Math.sin(u * 9 + v * 2) , v * 0.75 - 0.1 - u * 0.12, u * 1.0 * 0.7 + v * 0.45 - 0.25)
    }
    g.computeVertexNormals()
    const back = g.clone()
    back.index.array.reverse()
    back.computeVertexNormals()
    return mergeGeometries([g, back])
  })()

  // ---- Cinema
  const sheets = films.map((f) => texture(480, 720, poster(f)))
  const board = texture(1024, 230, (c, w, h) => {
    c.fillStyle = '#fffbea'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#c9c1a8'
    c.lineWidth = 3
    for (let i = 1; i < 4; i++) c.strokeRect(0, (i * h) / 4, w, 1)
    c.fillStyle = '#181512'
    c.font = '900 43px Inter'
    films.forEach((f, i) => {
      c.textAlign = 'left'
      c.fillText(f.title.join(' '), 26, 44 + i * 57)
      c.textAlign = 'right'
      c.fillStyle = '#a3241c'
      c.fillText(['14:20  20:45', '16:10  21:15', '11:00  13:30', '18:30'][i], w - 26, 44 + i * 57)
      c.fillStyle = '#181512'
    })
  })
  const quarter = new T.CylinderGeometry(1, 1, 1, 28, 1, false, 0, pi / 2)
  function cinema(X, Z, angle) {
    const F = frontage(X, Z, angle), w = 14, h = 12.4, plum = 0x5e1c2a, cream = 0xf1e6cf
    F.b(0, h / 2, -2.6, w, h, 5, cream)
    for (const s of [-1, 1]) F.b(s * 5.2, 0.32, 0.02, 3.6, 0.64, 0.3, 0x2a2226)
    // Streamlined wings with speed lines and a glazed fin in the middle.
    for (const s of [-1, 1]) {
      F.b(s * 4.6, 8.1, 0.12, 4.7, 7.2, 0.42, cream)
      F.f(quarter, s * 2.26, 8.1, -0.1, 0.44, 7.2, 0.44, cream, s > 0 ? -pi / 2 : 0)
      for (let i = 0; i < 5; i++) F.b(s * 4.6, 5.75 + i * 0.3, 0.35, 4.7, 0.09, 0.06, i % 2 ? plum : brass)
      for (const u of [3.3, 4.6, 5.9]) {
        F.b(s * u, 8.75, 0.34, 0.86, 2.7, 0.06, plum)
        F.f(plane, s * u, 8.75, 0.375, 0.7, 2.5, 1, panes)
        for (const y of [7.95, 8.75, 9.55]) F.b(s * u, y, 0.385, 0.72, 0.045, 0.03, cream)
      }
      F.b(s * 4.6, 11.8, 0.2, 4.9, 0.22, 0.62, plum)
      F.b(s * 1.42, 9.2, 0.62, 0.22, 8.8, 1.1, plum)
      F.b(s * 1.42, 9.2, 1.18, 0.07, 8.7, 0.05, red)
    }
    F.b(0, 9.2, 0.45, 2.65, 8.8, 0.7, 0x3a2028)
    for (let i = 0; i < 7; i++) {
      F.b(0, 12.55 - i * 1.02, 0.86, 1.1, 0.92, 0.12, 0x241419)
      F.label('LUMIÈRE'[i], 0, 12.55 - i * 1.02, 0.93, 0.95, 0.86, null, '#ffe7b0', '900', 0.95)
    }
    for (const s of [-1, 1]) for (let i = 0; i < 15; i++) F.o(s * 0.75, 5.7 + i * 0.5, 0.86, 0.1, 0.1, 0.1, lamp)
    F.o(0, 13.75, 0.6, 1.0, 1.0, 1.0, brass)
    F.r(0, 14.35, 0.6, 0.05, 0.9, brass)
    // Canopy with a lit programme board and a ceiling of bulbs.
    F.b(0, 4.18, 1.1, 11.2, 0.95, 2.1, plum)
    F.f(quarter, 5.6, 4.18, 1.13, 1.02, 0.95, 1.02, plum, 0)
    F.f(quarter, -5.6, 4.18, 1.13, 1.02, 0.95, 1.02, plum, -pi / 2)
    F.f(plane, 0, 4.2, 2.165, 7.4, 0.86, 1, board)
    for (const y of [3.74, 4.66]) F.b(0, y, 2.17, 11.2, 0.06, 0.08, brass)
    for (let i = -18; i <= 18; i++) F.o(i * 0.3, 3.74, 2.23, 0.085, 0.085, 0.085, lamp)
    F.b(0, 3.695, 1.1, 10.9, 0.02, 1.95, 0x3a2028)
    for (let i = -12; i <= 12; i++) for (let j = 0; j < 4; j++) F.o(i * 0.44, 3.67, 0.35 + j * 0.48, 0.1, 0.07, 0.1, lamp)
    // Doors, foyer and ticket window.
    windows.room('foyer', { X, Z, angle, w: 8.6, depth: 4.4, height: 3.2, openings: [[0, 6.8, 0.2, 3.3]] })
    F.f(plane, 0, 1.75, 0.2, 6.8, 3.1, 1, windows.displayGlass)
    for (let i = -4; i <= 4; i++) {
      F.b(i * 0.85, 1.75, 0.15, i % 2 ? 0.045 : 0.09, 3.1, 0.12, brass)
      if (i % 2) for (const s of [-1, 1]) F.b(i * 0.85 + s * 0.1, 1.3, 0.25, 0.03, 0.8, 0.04, brass)
    }
    for (const y of [0.28, 2.55, 3.3]) F.b(0, y, 0.15, 6.8, 0.1, 0.12, brass)
    for (const s of [-1, 1]) F.b(s * 5.2, 2.0, 0.06, 3.5, 3.4, 0.2, 0x6f2433)
    films.forEach((f, i) => {
      const u = [-6.05, -4.42, 4.42, 6.05][i]
      F.b(u, 1.98, 0.2, 1.34, 1.98, 0.1, brass)
      F.b(u, 1.98, 0.255, 1.24, 1.88, 0.02, 0x17110f)
      F.f(plane, u, 1.98, 0.27, 1.16, 1.74, 1, sheets[i])
      F.b(u, 2.93, 0.3, 1.2, 0.035, 0.09, lamp)
      F.label(i === 2 ? 'FAMILY' : i === 1 ? 'COMING SOON' : 'NOW SHOWING', u, 3.2, 0.18, 1.24, 0.2, '#f1e6cf', '#5e1c2a')
    })
    // Queue rail and a carpet out to the pavement.
    F.b(0, 0.112, 1.2, 3.4, 0.018, 2.3, 0x8a2233)
    for (const s of [-1, 1]) {
      for (const v of [0.75, 2.05]) {
        F.r(s * 1.85, 0.12, v, 0.3, 0.03, brass)
        F.r(s * 1.85, 0.58, v, 0.045, 0.92, brass)
        F.o(s * 1.85, 1.07, v, 0.1, 0.1, 0.1, brass)
      }
      F.f(rope, s * 1.85, 0.94, 1.4, 1, 1, 1, 0x7c1f30)
      F.stop(s * 1.85, 1.4, 0.18, 1.45, 1.1)
    }
    // Free-standing poster by the kerb.
    for (const [u, k] of [[-3.7, 0], [3.7, 2]]) {
      F.b(u, 1.02, 2.4, 0.96, 1.46, 0.07, iron)
      F.f(plane, u, 1.02, 2.44, 0.86, 1.32, 1, sheets[k])
      F.f(plane, u, 1.02, 2.36, 0.86, 1.32, 1, sheets[k + 1], pi)
      F.b(u, 0.16, 2.4, 0.9, 0.06, 0.46, iron)
      F.stop(u, 2.4, 1, 0.4, 1.8)
    }
  }
  const rope = new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0, 0, -0.65), new T.Vector3(0, -0.36, 0), new T.Vector3(0, 0, 0.65)), 16, 0.021, 8)

  // Sloane Street sees one front of each building, Brompton Walk the other.
  const block = (z0, z1, h, m) => {
    const z = (z0 + z1) / 2
    box(30.68, h / 2, z, 6.56, h, z1 - z0, m)
    box(30.68, h + 0.06, z, 6.7, 0.14, z1 - z0 + 0.06, slate)
    contact(27.5, 0.108, z, 4.9, z1 - z0 + 3)
  }
  block(54, 66, 11.6, stone)
  block(66, 72, 9.4, 0xa9674f)
  block(84, 96, 15.9, 0x9a5038)
  bank(27.4, 60, -pi / 2, true)
  bank(33.96, 60, pi / 2, false)
  post(27.4, 69, -pi / 2)
  post(33.96, 69, pi / 2)
  hotel(27.4, 90, -pi / 2, true)
  hotel(33.96, 90, pi / 2, false)
  pillarBox(26.05, 66.6, -pi / 2)
  cinema(93.9, 83, -pi / 2)
}
