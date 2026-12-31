import { wordmark } from './branding.js'
import { firstPantry, pantry, printPantry } from './pantry.js'
import { compactImage, mobile } from './mobile.js'
import { original, printCola, softDrinks } from './cola.js'
import * as T from 'three'
import { range } from './range.js'
import { shotProducts } from './packshots.js'
import { fresh } from './freshShapes.js'
import { bakes, looseShape, packs, produce } from './greengrocer.js'
import { buildEveryday, everydayList, isEveryday, printEveryday, setEveryday } from './household.js'
import { real } from './real.js'
import groceries from '../assets/grocery.webp'
import chilled from '../assets/fresh.webp'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export async function loadPrints() {
  const sources = [groceries, chilled, ...real.map((a) => a[3]), ...range.map((a) => a[3])]
  const output = []
  const batch = mobile ? 4 : sources.length
  for (let start = 0; start < sources.length; start += batch) {
    const group = await Promise.all(
      sources.slice(start, start + batch).map(async (src, i) => {
        const image = new Image()
        image.src = src
        await image.decode()
        // The first two sheets have fixed pixel crops. Individual packs use relative coordinates.
        return start + i < 2 ? image : compactImage(image, 512)
      }),
    )
    output.push(...group)
  }
  return output
}
export const products = [
  ['Orange juice', 185, '#e67819'],
  ['Apple juice', 155, '#658625'],
  ['Whole milk', 145, '#f9f9ef'],
  ['Cherry juice', 210, '#750e24'],
  ['Corn flakes', 245, '#efac26'],
  ['Fruit muesli', 290, '#b42559'],
  ['Porridge oats', 170, '#235685'],
  ['Granola', 320, '#17573c'],
  ['Penne', 115, '#153775'],
  ['Basmati rice', 130, '#592653'],
  ['Couscous', 150, '#ee6013'],
  ['Lasagne', 180, '#a41515'],
  ['Breakfast tea', 260, '#144330'],
  ['Coffee', 490, '#562c1e'],
  ['Cocoa', 340, '#84311b'],
  ['Peppermint', 210, '#078988'],
  ['Cookies', 190, '#53200e'],
  ['Crackers', 120, '#b72320'],
  ['Wafers', 145, '#e5781c'],
  ['Milk chocolate', 165, '#552886'],
  ['Farmhouse white', 140, '#92172a'],
  ['Bread rolls', 75, '#b7814c'],
  ['Blueberry muffins', 120, '#43265d'],
  ['Brioche', 190, '#df952b'],
  ['Mature Cheddar', 280, '#ffbf40'],
  ['Greek yogurt', 90, '#fcf9f0'],
  ['Double cream', 155, '#fff9f1'],
  ['Salted butter', 240, '#f4ce52'],
  ['Salmon fillets', 550, '#222120'],
  ['Chicken breast', 475, '#302d24'],
  ['Beef steaks', 850, '#241e1d'],
  ['Pork sausages', 325, '#292426'],
  ['Carrots', 85, '#dd6616'],
  ['Baby leaf spinach', 129, '#3c6e25'],
  ['Cherry tomatoes', 170, '#bb3922'],
  ['Tenderstem broccoli', 190, '#36602b'],
  ['Apple', 45, '#ba2418'],
  ['Orange', 55, '#fa8415'],
  ['Lime', 35, '#83b106'],
  ['Peach', 60, '#ee9951'],
  ...real,
  ...range,
  ...softDrinks,
  ...pantry,
  ...bakes,
  ...produce,
  ...fresh,
  ...shotProducts,
  ...packs,
  ...everydayList,
]
setEveryday(products.length - everydayList.length)
export const firstPack = products.length - everydayList.length - packs.length
export const firstShot = firstPack - shotProducts.length
export const firstFresh = firstShot - fresh.length
export const firstGreen = firstFresh - produce.length
export const firstBake = firstGreen - bakes.length
const backBox = new T.BoxGeometry()
const smooth = new RoundedBoxGeometry(1, 1, 1, 1, 0.058)
const foil = new T.PlaneGeometry(1, 1, 12, 12)
for (let i = 0; i < foil.attributes.position.count; i++) {
  const a = foil.attributes.position,
    x = a.getX(i),
    y = a.getY(i)
  a.setZ(i, 0.067 * Math.cos(x * Math.PI) * Math.cos(y * Math.PI) + 0.007 * (1 + Math.sin(x * 39 + y * 18)))
}
foil.computeVertexNormals()
const canShoulder = new T.CylinderGeometry(0.436, 0.5, 1, 16)
const wrap = new T.CylinderGeometry(0.501, 0.501, 1, 16, 1, true, -1.52, 3.04)
export function stock(api, images) {
  const { texture, form, plane, box, cyl, orb, begin, end, contact } = api,
    faces = new Map(),
    edges = new Map()
  function label(id, side = false) {
    let cache = side ? edges : faces
    if (!cache.has(id)) {
      const [name, , colour] = products[id],
        n = id < 20 ? id : id - 20,
        img = images[id < 20 ? 0 : 1]
      const photo = real[id - 40]
      const own = id >= firstPantry && !side
      const extra = id >= 57 && id < original && !side ? images[id - 38] : null
      const cola = id >= original && id < original + softDrinks.length
      const carton = cola && products[id][4] === 'case'
      const width = isEveryday(id) && !side ? 384 : carton ? 768 : cola || own ? 384 : extra ? extra.width : photo && !side ? 512 : 256
      const height = carton ? 256 : cola || own ? 512 : extra ? extra.height : photo && !side ? 768 : 320
      const label = texture(width, height, (p, w, h) => {
        if (own && isEveryday(id)) {
          printEveryday(p, products[id], wordmark)
        } else if (own) {
          printPantry(p, id, wordmark)
        } else if (cola) {
          printCola(p, w, h, id)
        } else if (extra) {
          p.drawImage(extra, 0, 0)
        } else if (photo && !side) {
          const [, , , , l, t, r, b] = photo,
            source = images[id - 38],
            u = source.width / 1000
          p.drawImage(source, l * u, t * u, (r - l) * u, (b - t) * u, 0, 0, w, h)
        } else if (!side) {
          let row = n >> 2,
            col = n % 4,
            yList =
              id < 20 ? [0, 311, 615, 922, 1210, 1536] : [0, 0.25, 0.5, 0.75, 1].map((q) => q * img.height)
          let width = img.width / 4
          p.drawImage(
            img,
            col * width + 2,
            yList[row] + 2,
            width - 4,
            yList[row + 1] - yList[row] - 4,
            0,
            0,
            w,
            h,
          )
        } else {
          p.fillStyle = colour
          p.fillRect(0, 0, w, h)
          p.fillStyle = '#faf6eb'
          p.fillRect(15, 23, 226, 190)
          p.fillStyle = '#29292b'
          p.font = 'bold 22px Arial'
          p.fillText(name, 23, 51, 201)
          p.font = 'bold 13px Arial'
          p.fillText(
            (id >= 50 && id < 57) || id === 89 ? 'Nutrition per 100ml' : 'Nutrition per 100g',
            23,
            79,
          )
          for (let j = 0; j < 9; j++) {
            p.fillRect(24, 90 + j * 13, 205, 1)
            for (let f = 0; f < 5; f++) p.fillRect(24 + f * 43, 95 + j * 13, 12 + Math.sin(j * f) * 8, 3)
          }
          p.fillStyle = '#fff'
          p.fillRect(48, 244, 160, 58)
          p.fillStyle = '#191918'
          for (let j = 0; j < 52; j++) p.fillRect(57 + j * 2.7, 249, 1 + Math.sin(j * 7) * 0.77, 39)
        }
        let g = p.createLinearGradient(0, 0, w, 0)
        for (let [x, c] of [
          [0, '#0400094c'],
          [0.043, '#ffffff32'],
          [0.13, '#ffffff00'],
          [0.8, '#ffffff00'],
          [0.94, '#ffffff16'],
          [1, '#0e030045'],
        ])
          g.addColorStop(x, c)
        p.fillStyle = g
        p.fillRect(0, 0, w, h)
        g = p.createLinearGradient(0, 0, 0, h)
        g.addColorStop(0, '#16090233')
        g.addColorStop(0.16, '#ffffff01')
        g.addColorStop(0.76, '#00000000')
        g.addColorStop(1, '#0c061447')
        p.fillStyle = g
        p.fillRect(0, 0, w, h)
      })
      label.transparent = false
      label.alphaTest = 0
      // Match highlights on printed film to the long ceiling fittings.
      label.onBeforeCompile = (shader) => {
        shader.vertexShader =
          'varying vec3 filmPos; varying vec3 filmNormal;\n' +
          shader.vertexShader.replace(
            '#include <project_vertex>',
            `
 #include <project_vertex>
 filmPos=mvPosition.xyz;
 filmNormal=normalize(normalMatrix*normal);
 #ifdef USE_INSTANCING
 filmNormal=normalize(normalMatrix*mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));
 #endif
 `,
          )
        shader.fragmentShader =
          'varying vec3 filmPos; varying vec3 filmNormal;\n' +
          shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
 vec3 eyeRay=normalize(filmPos);
 vec3 reflected=inverseTransformDirection(reflect(eyeRay,normalize(filmNormal)),viewMatrix);
 float gloss=pow(max(0.,1.-abs(reflected.x)*.93),18.);
 float facing=abs(dot(eyeRay,normalize(filmNormal)));
 float edge=pow(1.-facing,3.);
 outgoingLight*=.68+.29*facing+.12*vMapUv.y;
 outgoingLight+=vec3(.99,.98,.94)*(.065*gloss+.087*edge);
 #include <opaque_fragment>
 `,
          )
      }
      cache.set(id, label)
    }
    return cache.get(id)
  }
  function place(id, x, base, z, rot, w, h, d, options = {}) {
    const [name, price, c] = products[id],
      sin = Math.sin(rot),
      cos = Math.cos(rot),
      y = base + h * 0.5
    const front = (g, dx, dy, dz, width, height, depth, m, ry = 0) =>
      form(g, x + cos * dx + sin * dz, y + dy, z + cos * dz - sin * dx, width, height, depth, m, rot + ry)
    const shadow = options.back ? null : contact(x, base + 0.002, z, w * 1.55, d * 1.6)
    const obj = {
      id,
      parts: [],
      shadow,
      packWidth: id >= 40 ? w : 0,
      name,
      price,
      pos: new T.Vector3(x, y, z),
      angle: rot,
      fruit: (id >= 36 && id < 40) || options.type === 'loose',
      taken: false,
      normal: new T.Vector3(sin, 0, cos),
      cabinet: options.cabinet,
    }
    begin(obj)
    const type = options.type
    // Stock behind the first facing stays individually selectable. Simplify
    // the hidden seams and caps while retaining the actual printed front.
    if (type === 'loose') {
      const shape = looseShape(products[id][8].model)
      for (const { geometry, material } of [shape, ...(shape.extra || [])])
        form(geometry, x, y, z, ...options.size, material, options.spin, options.roll[0], options.roll[1])
    } else if (id === 2 || products[id][4] === 'model') {
      // Whole milk keeps its place in the range but wears the scanned carton.
      const { model, turn } = products[id][8] || { model: 'milk', turn: 0 }
      const shape = looseShape(model)
      const wide = id === 2 ? Math.min(w, h * 0.6) : w,
        deep = id === 2 ? Math.min(d, h * 0.34) : d
      for (const { geometry, material } of [shape, ...(shape.extra || [])])
        form((options.back && shape.far) || geometry, x, y, z, wide, h, deep, material, rot + turn)
    } else if (isEveryday(id) && buildEveryday(products[id], form, x, y, z, w, h, d, rot, () => label(id), options.back)) {
      // Bottles, rolls, tubs and magazines have shapes of their own.
    } else if (options.back && id >= 40 && products[id][4] !== 'case') {
      const shape = products[id][4]
      if (['tin', 'can', 'sauce', 'coffee'].includes(shape)) {
        cyl(x, y, z, w, h, c)
        front(wrap, 0, 0, 0, w * 1.012, h * 0.94, w * 1.012, label(id))
        cyl(x, y + h * 0.485, z, w, 0.005, shape === 'sauce' ? 0x13753e : 0xbac1c5)
      } else {
        front(backBox, 0, 0, 0, w, h, d, c)
        front(plane, 0, 0, d * 0.505, w * 0.99, h * 0.99, 1, label(id))
      }
    } else if (id >= 57) {
      const shape = products[id][4]
      if (shape === 'case') {
        front(smooth, 0, 0, 0, w, h, d, c)
        const print = label(id)
        for (const sign of [-1, 1]) {
          front(plane, 0, 0, sign * d * 0.502, w * 0.994, h * 0.97, 1, print, sign < 0 ? Math.PI : 0)
          front(plane, sign * w * 0.502, 0, 0, d * 0.99, h * 0.97, 1, print, (sign * Math.PI) / 2)
          front(smooth, sign * w * 0.504, h * 0.315, 0, 0.002, 0.017, 0.077, 0x401011)
        }
        form(plane, x, y + h * 0.504, z, w * 0.98, d * 0.88, 1, print, 0, rot, -Math.PI / 2)
        front(smooth, 0, h * 0.51, d * 0.413, w * 0.98, 0.001, 0.003, 0x7d0a0f)
      } else if (shape === 'can') {
        const silver = 0xc2c8cc
        cyl(x, y, z, w, h * 0.891, c)
        front(wrap, 0, 0, 0, w * 1.012, h * 0.886, w * 1.012, label(id))
        for (const sign of [-1, 1]) {
          form(canShoulder, x, y + sign * h * 0.464, z, w, h * 0.044, w, c, 0, sign < 0 ? Math.PI : 0)
          cyl(x, y + sign * h * 0.488, z, w * 0.91, h * 0.024, silver)
        }
        cyl(x, y + h * 0.502, z, w * 0.794, 0.001, 0x899395)
        front(smooth, 0, h * 0.51, -w * 0.17, w * 0.22, 0.001, w * 0.198, 0x44454c)
        front(smooth, 0, h * 0.512, w * 0.11, w * 0.198, 0.002, w * 0.32, silver)
      } else if (shape === 'tin') {
        const silver = 0xbac1c5
        cyl(x, y, z, w, h * 0.97, c)
        front(wrap, 0, 0, 0, w * 1.012, h * 0.948, w * 1.012, label(id))
        for (const sign of [-1, 1]) cyl(x, y + sign * (h / 2 - 0.003), z, w * 1.025, 0.006, silver)
        cyl(x, y + h / 2, z, w * 0.88, 0.001, 0x899395)
        front(smooth, 0, h / 2 + 0.002, w * 0.19, w * 0.17, 0.002, w * 0.29, silver)
      } else if (shape === 'coffee' || shape === 'sauce') {
        const coffee = shape === 'coffee',
          lid = coffee ? 0xd3aa63 : 0x13753e
        const body = coffee ? 0.8 : 0.84
        cyl(x, base + (h * body) / 2, z, w, h * body, c)
        orb(x, base + h * body, z, w, h * 0.19, w, c)
        cyl(x, base + h * 0.89, z, w * 0.84, h * 0.13, c)
        cyl(x, base + h * (coffee ? 0.91 : 0.964), z, w * 0.96, h * (coffee ? 0.18 : 0.072), lid)
        front(wrap, 0, coffee ? -h * 0.08 : 0, 0, w * 1.012, h * (coffee ? 0.71 : 0.56), w * 1.012, label(id))
      } else {
        const pouch = shape === 'pouch'
        front(smooth, 0, 0, 0, w, h, d, c)
        front(pouch ? foil : plane, 0, 0, d * 0.504, w * 0.99, h * 0.99, pouch ? 0.24 : 1, label(id))
        if (pouch) {
          for (const edge of [-1, 1]) front(smooth, 0, edge * h * 0.486, 0, w * 1.025, 0.009, d * 1.02, c)
        } else {
          front(plane, 0, 0, -d * 0.51, w * 0.95, h * 0.96, 1, label(id, true), Math.PI)
          front(smooth, 0, h / 2, 0, w * 0.95, 0.002, d * 0.045, 0x917e68)
        }
      }
    } else if (id >= 40) {
      const carton = id >= 50,
        tea = id >= 46 && !carton
      front(smooth, 0, 0, 0, w, h, d, c)
      front(plane, 0, 0, d * 0.502, w * 0.996, h * 0.995, 1, label(id))
      for (let s of [-1, 1])
        front(plane, s * w * 0.502, 0, 0, d * 0.973, h * 0.965, 1, label(id, true), (s * Math.PI) / 2)
      front(plane, 0, 0, -d * 0.503, w * 0.96, h * 0.952, 1, label(id, true), Math.PI)
      if (carton) {
        const capX = id === 50 || id >= 54 ? 0.24 * w : 0
        front(smooth, 0, h * 0.5, -d * 0.32, w * 0.993, 0.004, 0.005, c)
        cyl(x + cos * capX, base + h + 0.007, z - sin * capX, 0.042, 0.014, 0xfdfcf1)
        cyl(x + cos * capX, base + h + 0.016, z - sin * capX, 0.037, 0.011, 0xf1f0ec)
      } else {
        front(smooth, 0, h * 0.5, d * 0.155, w * 0.977, 0.002, d * 0.66, c)
        front(smooth, 0, h * 0.5, -d * 0.19, w * 0.946, 0.001, 0.0015, 0x8f826d)
        if (tea) front(smooth, 0, h * 0.32, 0, w * 1.012, 0.002, d * 1.015, 0x876c44)
      }
    } else if (id >= 36 && id < 40) {
      orb(x, y, z, w, h, d, c)
      cyl(x, y + h * 0.493, z, 0.008, 0.031, 0x664027, 0.2)
      orb(x + 0.024, y + h * 0.522, z, 0.055, 0.013, 0.034, 0x36591b, 0.38, 0.32)
    } else if (type === 'bottle' || type === 'jar' || type === 'pot') {
      const bottle = type === 'bottle',
        pot = type === 'pot',
        body = bottle ? h * 0.64 : h * 0.88,
        cy = base + body * 0.5
      const cap =
        id === 2 ? 0x1857ab : id === 25 ? 0x1f4278 : id === 26 ? 0xe32472 : bottle ? 0xfff2db : 0x282423
      cyl(x, cy, z, w, body, c)
      front(wrap, 0, cy - y, 0, w * 1.01, body * 0.91, w * 1.01, label(id))
      if (bottle) {
        orb(x, base + body, z, w, 0.37 * h, w, c)
        cyl(x, base + h * 0.821, z, w * 0.51, h * 0.202, c)
        cyl(x, base + h * 0.955, z, w * 0.568, h * 0.102, cap)
        cyl(x, base + h * 0.9, z, w * 0.548, h * 0.019, 0xebe7d9)
      } else {
        cyl(x, base + h * 0.938, z, w * 1.05, h * 0.124, cap)
        cyl(x, base + h * 0.868, z, w * 1.032, 0.009, 0xedebe3)
      }
    } else {
      let soft = type === 'bag',
        tray = type === 'tray'
      front(smooth, 0, 0, 0, w, h, d, c)
      front(soft ? foil : plane, 0, 0, d * 0.505, w * 0.978, h * 0.982, 1, label(id))
      if (!tray)
        for (let s of [-1, 1])
          front(plane, s * w * 0.504, 0, 0, d * 0.95, h * 0.93, 1, label(id, true), (s * Math.PI) / 2)
      if (type === 'carton') {
        front(smooth, 0, h * 0.514, 0, w * 0.99, 0.016, d * 0.992, 0xf9f3e9)
        front(smooth, 0, h * 0.544, -d * 0.31, w * 0.97, 0.012, 0.008, 0xe0daca)
        cyl(x + cos * w * 0.218, base + h + 0.026, z - sin * w * 0.218, 0.042, 0.024, 0xf9f5e4)
        cyl(
          x + cos * w * 0.218,
          base + h + 0.04,
          z - sin * w * 0.218,
          0.045,
          0.019,
          id === 1 ? 0x7aaf29 : 0xf9880c,
        )
      } else if (soft) {
        front(smooth, 0, h * 0.489, 0, w * 1.035, 0.015, d * 1.034, c)
      } else if (tray) {
        front(smooth, 0, h * 0.46, d * 0.514, w * 0.94, 0.004, 0.004, 0xc7c7bb)
      }
    }
    end(obj, w, h, d, options.tilt)
    return obj
  }
  return { place, label }
}
