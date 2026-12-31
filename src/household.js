import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Everything a supermarket sells beyond the pantry: frozen food, cleaning, toiletries, pets,
// magazines, flowers and lunch. Labels are our own drawings on canvas.
const formats = {
  bag: ['pouch', 190, 268, 70],
  carton: ['box', 226, 168, 62],
  pizza: ['box', 262, 262, 36],
  meal: ['box', 182, 142, 44],
  tub: ['tub', 178, 112, 120],
  squeeze: ['bottle', 74, 226, 74],
  pump: ['pump', 72, 186, 72],
  spray: ['spray', 88, 268, 88],
  rolls: ['rolls', 226, 226, 113],
  tall: ['rolls', 246, 232, 123],
  packet: ['box', 172, 206, 78],
  small: ['box', 128, 96, 62],
  paste: ['box', 188, 46, 40],
  tissue: ['box', 226, 92, 116],
  tin: ['tin', 78, 112, 78],
  sack: ['pouch', 206, 296, 96],
  cover: ['cover', 215, 285, 6],
  card: ['cover', 130, 184, 4],
  bunch: ['bunch', 230, 470, 230],
  wedge: ['wedge', 152, 108, 82],
  tote: ['cover', 300, 330, 14],
}
const line = (kind, art, title, size, pence, colour, accent) => [
  title.replace('|', ' ') + (size ? ' ' + size : ''),
  pence,
  colour,
  null,
  ...formats[kind],
  { kind, art, title, size, accent },
]
export const everyday = {
  peas: line('bag', 'balls', 'Garden|peas', '900g', 185, '#1d6b45', '#8ccb4a'),
  berries: line('bag', 'balls', 'Mixed|berries', '450g', 325, '#6a2148', '#a63a5f'),
  chips: line('bag', 'chips', 'Oven|chips', '900g', 210, '#a3281f', '#f3c65a'),
  fish: line('carton', 'chips', 'Fish fingers', '300g', 260, '#14507c', '#eda944'),
  pizza: line('pizza', 'pizza', 'Margherita|pizza', '340g', 295, '#26392e', '#e4b24c'),
  salami: line('pizza', 'pizza', 'Pepperoni|pizza', '355g', 325, '#7a1f1c', '#e4a24c'),
  lasagne: line('meal', 'bowl', 'Beef lasagne', '400g', 350, '#5b2a1f', '#d8693a'),
  curry: line('meal', 'bowl', 'Chicken curry', '400g', 375, '#8a5210', '#eeb23c'),
  vanilla: line('tub', 'scoop', 'Vanilla ice cream', '900ml', 290, '#e9d9a8', '#fff3cc'),
  strawberry: line('tub', 'scoop', 'Strawberry ice cream', '900ml', 290, '#d77f92', '#ffd3da'),
  lollies: line('carton', 'lolly', 'Fruit ice lollies', '6 pack', 195, '#20789a', '#f0563f'),
  washing: line('squeeze', 'bubbles', 'Washing|up liquid', '500ml', 110, '#2f9b57', '#d6f3a4'),
  spray: line('spray', 'bubbles', 'Kitchen|cleaner', '750ml', 165, '#e07b1d', '#ffe39a'),
  bathroom: line('spray', 'bubbles', 'Bathroom|cleaner', '750ml', 165, '#2a7fb3', '#c9ecff'),
  bins: line('packet', 'sack', 'Bin bags', '20 x 50 litre', 220, '#33383d', '#8c989f'),
  tablets: line('packet', 'tablet', 'Dishwasher|tablets', '30 washes', 480, '#1c4f94', '#76c4f0'),
  sponges: line('small', 'sponge', 'Sponge|scourers', '4 pack', 90, '#c99a12', '#f7dd57'),
  toilet: line('rolls', 'feather', 'Toilet tissue', '4 rolls', 235, '#5d7fb0', '#dbe8f8'),
  kitchen: line('tall', 'feather', 'Kitchen towel', '2 rolls', 215, '#3f8f7e', '#d8f0e8'),
  tissues: line('tissue', 'feather', 'Soft tissues', '80 sheets', 95, '#8f6fa8', '#eadcf3'),
  shampoo: line('squeeze', 'leaf', 'Coconut|shampoo', '400ml', 210, '#e8dfc8', '#7d9c5a'),
  conditioner: line('squeeze', 'leaf', 'Argan|conditioner', '400ml', 210, '#8a5a33', '#e3b56a'),
  shower: line('squeeze', 'leaf', 'Mint|shower gel', '250ml', 150, '#3a9b8f', '#bff0df'),
  soap: line('pump', 'leaf', 'Lavender|hand wash', '250ml', 120, '#7b68a8', '#d9cbf2'),
  paste: line('paste', 'stripe', 'Fresh mint toothpaste', '75ml', 140, '#1766a8', '#e8463f'),
  plasters: line('small', 'cross', 'Fabric|plasters', '40 pack', 165, '#b5735a', '#f2c3a4'),
  cat: line('tin', 'paw', 'Cat food|tuna', '400g', 85, '#1b6f8a', '#f2b84a'),
  dog: line('tin', 'paw', 'Dog food|beef', '400g', 95, '#8a2f22', '#f2c46a'),
  biscuits: line('sack', 'paw', 'Dog|biscuits', '1500g', 425, '#b5651d', '#f6d48c'),
  kibble: line('sack', 'paw', 'Cat|complete', '1500g', 450, '#4b3a7a', '#e3a6c8'),
  news: line('cover', 'news', 'The Morning|Post', '', 180, '#f4f1e8', '#222'),
  garden: line('cover', 'flower', 'Garden|Days', '', 495, '#3f7f56', '#f4a6b8'),
  cook: line('cover', 'bowl', 'Good|Kitchen', '', 525, '#c9482c', '#ffd27a'),
  home: line('cover', 'house', 'London|Homes', '', 550, '#2a4a68', '#e9c79a'),
  puzzle: line('cover', 'grid', 'Puzzle|Time', '', 275, '#e2a413', '#fff'),
  birthday: line('card', 'balloon', 'Happy|Birthday', '', 225, '#f7e3d4', '#e0563f'),
  thanks: line('card', 'flower', 'Thank|you', '', 195, '#dfeee6', '#e58aa0'),
  tulips: line('bunch', 'tulip', 'British tulips', '', 500, '#e2475a', '#e2475a'),
  roses: line('bunch', 'rose', 'Dozen roses', '', 1000, '#c01c33', '#c01c33'),
  sunflowers: line('bunch', 'sun', 'Sunflowers', '', 600, '#f0b41c', '#f0b41c'),
  egg: line('wedge', 'egg', 'Egg & cress sandwich', '', 225, '#e9c95a', '#fff4c0'),
  chicken: line('wedge', 'ham', 'Chicken & bacon sandwich', '', 295, '#b5542f', '#f1b08a'),
  cheese: line('wedge', 'egg', 'Cheese & pickle sandwich', '', 235, '#c98420', '#f7cf63'),
  tote: line('tote', 'leaf', 'Reusable|bag', '', 100, '#ed6500', '#fff'),
}
export const everydayList = Object.values(everyday)
const row = Object.keys(everyday)
let start = 0
export const setEveryday = (first) => (start = first)
export const everydayId = (name) => start + row.indexOf(name)

const turn = Math.PI * 2
export function printEveryday(c, product, wordmark) {
  const [, , colour, , , w, h, , { kind, art, title, size, accent }] = product
  const W = Math.round((512 * w) / h),
    H = 512
  c.scale(384 / W, 1)
  const cover = formats[kind][0] === 'cover',
    pale = new T.Color(colour).getHSL({}).l > 0.72
  const ink = pale ? '#2a2a2c' : '#fffaf0'
  const g = c.createLinearGradient(0, 0, W * 0.4, H)
  g.addColorStop(0, colour)
  g.addColorStop(1, '#' + new T.Color(colour).multiplyScalar(pale ? 0.9 : 0.66).getHexString())
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
  const oval = (x, y, a, b, fill, rot = 0) => {
    c.fillStyle = fill
    c.beginPath()
    c.ellipse(x, y, a, b, rot, 0, turn)
    c.fill()
  }
  const bar = (x, y, a, b, fill, r = 8) => {
    c.fillStyle = fill
    c.beginPath()
    c.roundRect(x, y, a, b, r)
    c.fill()
  }
  const wide = W > 640
  const R = wide ? 180 : Math.min(150, W * 0.36)
  const X = wide ? W - R - 60 : W / 2,
    Y = wide ? 256 : cover ? 330 : 345
  c.save()
  c.translate(X, Y)
  c.scale(R / 100, R / 100)
  const rays = (n, fn) => {
    for (let i = 0; i < n; i++) {
      c.save()
      c.rotate((i / n) * turn)
      fn(i)
      c.restore()
    }
  }
  const bloom = (n, size, petal, heart) => {
    rays(n, () => oval(0, -size * 0.62, size * 0.27, size * 0.42, petal))
    oval(0, 0, size * 0.27, size * 0.27, heart)
  }
  const draw = {
    balls() {
      for (let i = 0; i < 46; i++) {
        const a = i * 2.4,
          r = 13.5 * Math.sqrt(i)
        const tone = art && i % 3 ? accent : '#' + new T.Color(accent).multiplyScalar(0.72).getHexString()
        oval(r * Math.cos(a), r * Math.sin(a), 15, 15, tone)
        oval(r * Math.cos(a) - 4, r * Math.sin(a) - 5, 4, 3, '#fff8')
      }
    },
    chips() {
      for (let i = 0; i < 17; i++) {
        c.save()
        c.translate(((i * 37) % 120) - 60, ((i * 53) % 110) - 55)
        c.rotate(((i * 29) % 20) / 10 - 1)
        bar(-52, -12, 104, 24, '#0003', 5)
        bar(-52, -15, 104, 24, i % 2 ? accent : '#ffdf8f', 5)
        c.restore()
      }
    },
    pizza() {
      oval(0, 4, 100, 100, '#0004')
      oval(0, 0, 100, 100, '#c98a3f')
      oval(0, 0, 86, 86, '#c43c1f')
      for (let i = 0; i < 22; i++) oval(13.6 * Math.sqrt(i) * Math.cos(i * 2.4) * 1.2, 15 * Math.sqrt(i) * Math.sin(i * 2.4), 17, 13, '#f8e3a6', i)
      const meat = title.startsWith('Pepper')
      rays(7, () => oval(0, -52, meat ? 17 : 15, meat ? 17 : 8, meat ? '#9e2418' : '#3f8033'))
    },
    bowl() {
      oval(0, 8, 104, 70, '#0004')
      oval(0, 0, 104, 70, '#f7f3ea')
      oval(0, -4, 86, 54, accent)
      for (let i = 0; i < 20; i++)
        oval(17 * Math.sqrt(i) * Math.cos(i * 2.4), 10 * Math.sqrt(i) * Math.sin(i * 2.4) - 4, 12, 8, ['#fff0c4', '#8d3b1e', '#5f8f3a'][i % 3], i)
    },
    scoop() {
      for (const [x, y] of [[-46, 22], [46, 22], [0, -34]]) {
        oval(x, y, 54, 50, '#0002')
        oval(x, y - 4, 52, 48, accent)
        oval(x - 14, y - 20, 16, 10, '#fff9')
      }
    },
    lolly() {
      ;['#f0563f', '#f6b32c', '#58b368'].forEach((v, i) => {
        c.save()
        c.translate((i - 1) * 62, 0)
        c.rotate((i - 1) * 0.16)
        bar(-6, 40, 12, 56, '#e3c08a', 5)
        bar(-24, -78, 48, 126, v, 24)
        bar(-13, -62, 7, 90, '#fff6', 4)
        c.restore()
      })
    },
    bubbles() {
      for (const [x, y, r] of [[0, 6, 56], [-58, -34, 28], [50, -50, 34], [64, 34, 20], [-52, 52, 24], [4, -78, 15]]) {
        oval(x, y, r, r, '#ffffff4d')
        oval(x, y, r * 0.9, r * 0.9, accent + '99')
        oval(x - r * 0.34, y - r * 0.38, r * 0.24, r * 0.15, '#fff', -0.6)
      }
    },
    sack() {
      oval(0, 24, 72, 70, '#17191b')
      bar(-17, -76, 34, 46, '#17191b', 12)
      bar(-26, -46, 52, 13, '#d8452f', 6)
      oval(-26, 4, 9, 34, '#fff2', 0.3)
    },
    tablet() {
      bar(-74, -46, 148, 92, '#f4f7fa', 20)
      bar(-74, -46, 148, 38, accent, 18)
      oval(0, 4, 27, 27, '#e33f34')
    },
    sponge() {
      for (const y of [-52, 10]) {
        bar(-80, y, 160, 48, '#f5d33d', 9)
        bar(-80, y, 160, 14, '#2f7d43', 6)
        for (let i = 0; i < 12; i++) oval(-68 + i * 12, y + 26 + (i % 3) * 6, 3, 3, '#c9a218')
      }
    },
    feather() {
      c.rotate(0.5)
      oval(0, 0, 27, 98, '#fffd')
      c.fillStyle = accent
      for (let i = -8; i < 9; i++) c.fillRect(-24, i * 10, 48, 2)
      c.fillRect(-2, -90, 4, 204)
    },
    leaf() {
      rays(7, (i) => {
        oval(0, -54, 18, 46, i % 2 ? accent : '#fff9')
        c.fillStyle = '#0002'
        c.fillRect(-1, -96, 2, 82)
      })
    },
    stripe() {
      for (let i = 0; i < 3; i++) bar(-96, -36 + i * 26, 190, 20, [accent, '#fff', '#53c1ea'][i], 10)
    },
    cross() {
      c.rotate(-0.5)
      bar(-92, -30, 184, 60, accent, 30)
      bar(-30, -30, 60, 60, '#fff6', 4)
    },
    paw() {
      oval(0, 32, 52, 42, accent)
      for (const [x, y] of [[-62, -10], [-24, -52], [24, -52], [62, -10]]) oval(x, y, 20, 27, accent, x / 160)
    },
    news() {
      c.fillStyle = '#2a2a2c'
      for (let i = 0; i < 4; i++) c.fillRect(-110, -112 + i * 13, 220 - (i % 2) * 36, 6)
      bar(-110, -50, 128, 92, '#7a93a6', 0)
      oval(-70, 4, 34, 40, '#33475a')
      for (let i = 0; i < 17; i++) c.fillRect(i < 9 ? 30 : -110, i < 9 ? -50 + i * 11 : 54 + (i - 9) * 11, i < 9 ? 80 : 220, 4)
    },
    flower() {
      for (const [x, y, s] of [[-44, 24, 62], [46, 6, 72], [0, -58, 54]]) {
        c.save()
        c.translate(x, y)
        bloom(8, s, accent, '#f6cf53')
        c.restore()
      }
    },
    house() {
      bar(-70, -34, 140, 124, accent, 0)
      c.fillStyle = '#7d3a2c'
      c.beginPath()
      c.moveTo(-88, -32)
      c.lineTo(0, -100)
      c.lineTo(88, -32)
      c.fill()
      for (const x of [-46, 14]) for (const y of [-14, 34]) bar(x, y, 32, 34, '#fff8e0', 0)
      bar(-14, 40, 26, 50, '#214538', 0)
    },
    grid() {
      bar(-92, -92, 184, 184, '#222', 4)
      for (let i = 0; i < 49; i++)
        if ((i * 5) % 9 !== 2) {
          bar(-88 + (i % 7) * 25.5, -88 + Math.floor(i / 7) * 25.5, 23, 23, '#fff', 0)
          c.fillStyle = '#222'
          c.font = '700 16px Inter, sans-serif'
          if (i % 4 === 0) c.fillText('TEAROSKNLIP'[i % 11], -80 + (i % 7) * 25.5, -70 + Math.floor(i / 7) * 25.5)
        }
    },
    balloon() {
      ;[accent, '#f1b13a', '#3f8fb5'].forEach((v, i) => {
        c.fillStyle = '#6b5a50'
        c.fillRect((i - 1) * 52 - 1, 0, 2, 100)
        oval((i - 1) * 52, -34 + (i % 2) * -28, 34, 43, v)
        oval((i - 1) * 52 - 12, -52 + (i % 2) * -28, 7, 12, '#fff7')
      })
    },
    egg() {
      oval(0, 0, 90, 60, '#fff')
      oval(0, 0, 40, 34, accent)
    },
    ham() {
      oval(0, 0, 92, 54, accent)
      for (let i = -2; i < 3; i++) bar(-74, i * 17 - 5, 148, 7, '#a8412d', 4)
    },
  }
  draw[art]?.()
  c.restore()
  const words = title.split('|')
  c.textAlign = wide ? 'left' : 'center'
  c.fillStyle = ink
  const x = wide ? 46 : W / 2,
    room = wide ? W - R * 2 - 130 : W * 0.86
  if (!cover && kind !== 'paste') wordmark(c, wide ? 46 : W / 2 - Math.min(180, W * 0.52) / 2, 36, Math.min(180, W * 0.52), ink)
  const tall = cover ? 82 : wide ? (kind === 'paste' ? 150 : 88) : 58
  if (wide && words.length === 1) {
    // Long names run over two lines beside the picture.
    const all = title.split(' ')
    if (all.length > 1) words.splice(0, 1, all.slice(0, Math.ceil(all.length / 2)).join(' '), all.slice(Math.ceil(all.length / 2)).join(' '))
  }
  c.font = `900 ${tall}px Inter, sans-serif`
  const top = cover ? 88 : wide ? 236 : 132
  words.forEach((s, i) => c.fillText(s, x, top + i * tall * 0.98, room))
  c.font = '700 26px Inter, sans-serif'
  if (size) c.fillText(size, x, wide ? 470 : 492, room)
}

// Shapes. Each fills a unit cube.
const lathe = (points, sides = 20) => new T.LatheGeometry(points.map(([x, y]) => new T.Vector2(x, y - 0.5)), sides)
const flask = lathe([[0, 0], [0.44, 0], [0.49, 0.03], [0.5, 0.12], [0.48, 0.4], [0.5, 0.62], [0.47, 0.73], [0.34, 0.81], [0.2, 0.84], [0.2, 0.86]])
const flip = lathe([[0.27, 0.84], [0.29, 0.85], [0.29, 0.97], [0.26, 1], [0, 1]])
const round = lathe([[0, 0], [0.46, 0], [0.5, 0.03], [0.5, 0.62], [0.42, 0.7], [0.2, 0.73], [0.2, 0.78], [0, 0.78]])
const roll = lathe([[0.18, 0], [0.5, 0], [0.5, 1], [0.18, 1], [0.18, 0]], 18)
const wrap = new T.CylinderGeometry(0.507, 0.507, 1, 18, 1, true, -1.3, 2.6)
const plane = new T.PlaneGeometry()
const box = new T.BoxGeometry()
const soft = new RoundedBoxGeometry(1, 1, 1, 2, 0.09)
const tube = new T.CylinderGeometry(0.5, 0.5, 1, 14)
// Half a sandwich box: a right-angled wedge standing on its short side.
const slab = (() => {
  const s = new T.Shape([new T.Vector2(-0.5, -0.5), new T.Vector2(0.5, -0.5), new T.Vector2(0.5, 0.5)])
  return new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5).rotateY(Math.PI / 2)
})()
const film = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, roughness: 0.12, depthWrite: false })
const white = 0xf7f6f1
const flowers = new Map()
function flower(art) {
  if (flowers.has(art)) return flowers.get(art)
  const parts = []
  const add = (g, hex, shade = 0.22) => {
    g = g.index ? g.toNonIndexed() : g
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k)
    const c = new T.Color(hex),
      n = g.attributes.position,
      v = new Float32Array(n.count * 3)
    for (let i = 0; i < n.count; i++) {
      const s = 1 - shade + shade * 2 * Math.abs(Math.sin(n.getX(i) * 71 + n.getZ(i) * 53 + n.getY(i) * 31))
      v.set([c.r * s, c.g * s, c.b * s], i * 3)
    }
    g.setAttribute('color', new T.BufferAttribute(v, 3))
    parts.push(g)
  }
  const heads = art === 'sun' ? 5 : 11
  for (let i = 0; i < heads; i++) {
    const a = i * 2.4,
      r = (art === 'sun' ? 0.17 : 0.105) * Math.sqrt(i + 0.3),
      y = 0.36 - r * 0.32 + 0.02 * Math.sin(i * 5)
    const at = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)
    const lean = new T.Matrix4().makeRotationFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(at.x * 1.5, 0.8, at.z * 1.5).normalize()),
    )
    const stem = new T.TubeGeometry(new T.LineCurve3(new T.Vector3(at.x * 0.14, -0.5, at.z * 0.14), at), 1, 0.011, 5)
    add(stem, 0x4f8038)
    if (art === 'tulip') {
      const tone = [0xe2475a, 0xf0a53c, 0xe98fb0][i % 3]
      for (let k = 0; k < 3; k++)
        add(new T.SphereGeometry(0.06, 9, 7).scale(0.72, 1.25, 0.6).translate(0, 0.045, 0.026).rotateY((k * turn) / 3).applyMatrix4(lean).translate(...at), tone)
    } else if (art === 'rose') {
      add(new T.SphereGeometry(0.052, 10, 7).scale(1, 0.95, 1).translate(0, 0.02, 0).applyMatrix4(lean).translate(...at), 0x8f1226)
      for (let k = 0; k < 6; k++)
        add(new T.SphereGeometry(0.044, 8, 6).scale(1, 0.9, 0.36).translate(0, 0.02, 0.046).rotateY(k * 1.05 + i).applyMatrix4(lean).translate(...at), k % 2 ? 0xc01c33 : 0xd63048)
    } else {
      add(new T.SphereGeometry(0.068, 12, 7).scale(1, 0.34, 1).translate(0, 0.018, 0).applyMatrix4(lean).translate(...at), 0x4c2d14, 0.4)
      for (let k = 0; k < 14; k++)
        add(new T.SphereGeometry(0.05, 6, 4).scale(0.4, 0.14, 1).translate(0, 0, 0.1).rotateY((k * turn) / 14).applyMatrix4(lean).translate(...at), k % 2 ? 0xf0b41c : 0xf7c93a)
    }
    for (let k = 0; k < 2; k++)
      add(new T.SphereGeometry(0.1, 6, 5).scale(0.24, 1, 0.06).translate(0, 0.02, 0).rotateZ(0.5).rotateY(a + k * 2.2).translate(at.x * 0.8, y - 0.17 - k * 0.07, at.z * 0.8), 0x3f7634)
  }
  const paper = new T.CylinderGeometry(0.36, 0.075, 0.62, 18, 1, true)
  const p = paper.attributes.position
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + 0.035 * Math.sin(i * 2.1))
  paper.computeVertexNormals()
  add(paper.translate(0, -0.18, 0), 0xe9dcc3, 0.05)
  const g = mergeGeometries(parts)
  const entry = { g, m: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: T.DoubleSide }) }
  flowers.set(art, entry)
  return entry
}

const own = ['tub', 'bottle', 'pump', 'spray', 'rolls', 'cover', 'bunch', 'wedge']
export const isEveryday = (id) => start && id >= start
export function buildEveryday(product, form, x, y, z, w, h, d, rot, print, back) {
  const [, , colour, , shape, , , , { art, kind }] = product
  if (!own.includes(shape)) return false
  const sin = Math.sin(rot),
    cos = Math.cos(rot),
    label = print()
  const front = (g, dx, dy, dz, a, b, c, m) =>
    form(g, x + cos * dx + sin * dz, y + dy, z + cos * dz - sin * dx, a, b, c, m, rot)
  if (shape === 'tub') {
    front(soft, 0, -h * 0.07, 0, w * 0.94, h * 0.86, d * 0.94, colour)
    front(soft, 0, h * 0.4, 0, w, h * 0.2, d, white)
    front(plane, 0, -h * 0.09, d * 0.473, w * 0.86, h * 0.68, 1, label)
    if (!back) form(plane, x, y + h * 0.505, z, w * 0.9, d * 0.86, 1, label, 0, rot, -Math.PI / 2)
  } else if (shape === 'bottle' || shape === 'spray') {
    const pale = shape === 'spray'
    front(flask, 0, pale ? -h * 0.09 : 0, 0, w, pale ? h * 0.82 : h, d * 0.72, colour)
    front(wrap, 0, pale ? -h * 0.16 : -h * 0.1, 0, w * 0.99, h * 0.56, d * 0.72, label)
    if (pale) {
      front(tube, 0, h * 0.335, 0, w * 0.4, h * 0.08, w * 0.4, white)
      front(soft, 0, h * 0.44, d * 0.1, w * 0.34, h * 0.12, d * 0.78, white)
      front(box, 0, h * 0.345, d * 0.31, w * 0.13, h * 0.12, d * 0.09, 0xd6452f)
    } else front(flip, 0, 0, 0, w, h, d * 0.86, white)
  } else if (shape === 'pump') {
    front(round, 0, 0, 0, w, h, d, colour)
    front(wrap, 0, -h * 0.19, 0, w, h * 0.5, d, label)
    front(tube, 0, h * 0.31, 0, w * 0.46, h * 0.07, w * 0.46, white)
    front(tube, 0, h * 0.4, 0, w * 0.13, h * 0.14, w * 0.13, white)
    front(soft, 0, h * 0.47, d * 0.18, w * 0.27, h * 0.055, d * 0.68, white)
  } else if (shape === 'rolls') {
    const tiers = kind === 'tall' ? 1 : 2
    for (const u of [-1, 1])
      for (let t = 0; t < tiers; t++)
        front(roll, u * w * 0.25, ((t + 0.5) / tiers - 0.5) * h, 0, w * 0.49, h / tiers - 0.003, d * 0.97, white)
    front(soft, 0, 0, 0, w, h, d, film)
    front(plane, 0, 0, d * 0.507, w * 0.66, h * 0.6, 1, label)
  } else if (shape === 'cover') {
    front(box, 0, 0, 0, w, h, d, white)
    front(plane, 0, 0, d * 0.55, w * 0.995, h * 0.995, 1, label)
  } else if (shape === 'wedge') {
    front(slab, 0, 0, 0, w, h, d, 0xe8c996)
    front(plane, 0, 0, d * 0.507, w * 0.98, h * 0.98, 1, label)
  } else {
    const { g, m } = flower(art)
    front(g, 0, 0, 0, w, h, d, m)
  }
  return true
}
