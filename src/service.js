import { deskScreens, labelParcel, serviceVisitors } from './collection.js'
import * as T from 'three'
import { person, shopper } from './people.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { wordmark } from './branding.js'
import { fx } from './sound.js'

const plum = 0x552039,
  orange = 0xf06c00,
  ink = 0x28262b,
  paper = 0xfffcf3
export function counter({ box, sign, solid, contact, light, plane, form, texture }) {
  const x = -6.98
  const strip = light(0xfff2d7)
  solid(x, -3.26, 5.69, 2.11, 1.1)
  solid(x, -4.46, 5.65, 0.29, 2.9)
  box(x, 1.42, -4.46, 5.65, 2.84, 0.28, 0xe4ded6)
  box(x, 0.52, -2.82, 5.56, 1.04, 1.04, plum)
  box(x, 0.097, -2.82, 5.58, 0.18, 1.05, ink)
  for (let i = 0; i < 73; i++)
    box(-9.68 + i * 0.075, 0.581, -2.28, 0.061, 0.807, 0.047, i % 3 ? 0xb48154 : 0xbb8c63)
  box(x, 1.034, -2.82, 5.69, 0.092, 1.17, paper)
  box(x, 0.969, -2.253, 5.58, 0.022, 0.04, strip)
  contact(x, 0.005, -2.8, 6.5, 1.81)
  box(x, 2.67, -3.35, 5.77, 0.58, 2.05, plum)
  box(x, 2.34, -3.35, 5.72, 0.076, 2.02, paper)
  box(x, 2.293, -3.2, 5.28, 0.02, 0.15, strip)
  box(x, 2.96, -2.313, 5.77, 0.055, 0.034, orange)
  sign('Customer services', x, 2.68, -2.316, 4.25, 0.48, '#552039', 'white', 0, 'bold', 0.76)
  sign('i', -9.45, 2.68, -2.314, 0.39, 0.39, '#ee6600', 'white', 0, 'bold', 0.83)
  sign(
    'Customer services',
    -4.085,
    2.67,
    -3.35,
    1.89,
    0.45,
    '#552039',
    'white',
    Math.PI / 2,
    'bold',
    0.38,
  )
  for (const [a, title] of [
    [-8.43, 'Collections'],
    [-5.56, 'Help & returns'],
  ]) {
    box(a, 0.582, -2.232, 1.98, 0.432, 0.045, plum)
    sign(title, a, 0.582, -2.207, 1.92, 0.4, '#552039', 'white', 0, 'bold', 0.43)
    box(a, 1.086, -2.84, 0.33, 0.018, 0.23, ink)
    box(a, 1.231, -2.85, 0.065, 0.31, 0.073, ink)
    box(a, 1.395, -2.85, 0.495, 0.303, 0.062, ink)
    sign('Sainsbury’s', a, 1.4, -2.814, 0.421, 0.18, '#27242a', 'white')
    box(a, 1.1, -3.16, 0.419, 0.036, 0.156, ink)
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 4; j++)
        box(a - 0.178 + i * 0.032, 1.121, -3.21 + j * 0.032, 0.028, 0.008, 0.026, 0x47434b)
    // Countertop thermal printer, exposed receipt and contactless reader.
    box(a + 0.365, 1.16, -2.96, 0.178, 0.164, 0.213, 0x434448)
    box(a + 0.365, 1.245, -2.939, 0.149, 0.01, 0.021, ink)
    box(a + 0.365, 1.285, -2.94, 0.116, 0.088, 0.007, paper)
    box(a - 0.275, 1.157, -2.46, 0.075, 0.154, 0.089, ink)
    box(a - 0.275, 1.246, -2.46, 0.119, 0.194, 0.038, ink, 0, 0, -0.4)
    deskScreens({texture,plane,form,box},a,a < -7)
  }
  // Collection shelves and individually labelled parcels.
  for (let j = 0; j < 4; j++) {
    const y = 0.32 + j * 0.467
    box(-8.61, y, -4.16, 2.22, 0.04, 0.314, 0x696467)
    for (let i = 0; i < 5; i++) {
      const a = -9.45 + i * 0.419,
        h = 0.21 + 0.09 * ((j + i * 2) % 3)
      box(a, y + 0.02 + h / 2, -4.17, 0.397, h, 0.27, (i + j) % 2 ? 0xbd9064 : 0xe2c19b)
      box(a, y + 0.02 + h / 2, -4.03, 0.05, h, 0.012, 0xaa784d)
      box(a + 0.105, y + 0.02 + h / 2, -4.022, 0.119, 0.075, 0.009, paper)
      for (let k = 0; k < 6; k++)
        box(a + 0.072 + k * 0.012, y + 0.024 + h / 2, -4.015, k % 2 ? 0.005 : 0.008, 0.036, 0.004, ink)
    }
  }
  const board = texture(860, 512, (c, w, h) => {
    c.fillStyle = '#fffaf4'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#54203b'
    c.font = '800 64px Inter, sans-serif'
    c.fillText('How can we help?', 44, 95)
    ;['Find a product', 'Returns & exchanges', 'Collection point'].forEach((name, i) => {
      c.fillStyle = '#f16c00'
      c.fillRect(46, 162 + i * 104, 9, 59)
      c.fillStyle = '#343038'
      c.font = '700 46px Inter, sans-serif'
      c.fillText(name, 83, 209 + i * 104)
    })
  })
  form(plane, -5.041, 1.64, -4.302, 1.45, 0.864, 1, board)
  sign('Sainsbury’s', -6.66, 2.012, -4.302, 1.47, 0.38, '#ef6600', 'white')
  for (const x of [-7.86, -7.17]) {
    box(x, 0.013, -1.46, 1.15, 0.012, 0.057, orange)
    sign(
      x < -7.5 ? 'Please wait' : 'Open',
      x,
      1.193,
      -2.444,
      0.356,
      0.182,
      x < -7.5 ? '#54203b' : '#057454',
      'white',
      0,
      'bold',
      0.32,
    )
    box(x, 1.182, -2.477, 0.361, 0.204, 0.055, plum)
  }
}

// Lay the badge on the blouse: find the cloth at the left breast in bind space and follow its slope.
export function nameBadge(actor, texture, name) {
  const chest = actor.bones.chest
  const skin = actor.root.getObjectByProperty('isSkinnedMesh', true)
  const { position, normal } = skin.geometry.attributes
  const { bones, boneInverses } = skin.skeleton
  const neck = new T.Vector3().setFromMatrixPosition(boneInverses[bones.indexOf(actor.bones.neck)].clone().invert())
  const target = new T.Vector2(0.085, neck.y - 0.17)
  const spots = []
  for (let i = 0; i < position.count; i++) {
    if (position.getZ(i) < neck.z) continue
    spots.push([Math.hypot(position.getX(i) - target.x, position.getY(i) - target.y), i])
  }
  spots.sort((a, b) => a[0] - b[0])
  const at = new T.Vector3(), out = new T.Vector3()
  for (const [, i] of spots.slice(0, 6)) {
    at.add(new T.Vector3().fromBufferAttribute(position, i))
    out.add(new T.Vector3().fromBufferAttribute(normal, i))
  }
  at.divideScalar(6)
  out.normalize()
  const pin = new T.Group()
  pin.name = 'Name badge · ' + name
  const basis = new T.Matrix4().lookAt(out, new T.Vector3(), new T.Vector3(0, 1, 0))
  basis.setPosition(at.addScaledVector(out, 0.007))
  basis.premultiply(boneInverses[bones.indexOf(chest)]).decompose(pin.position, pin.quaternion, pin.scale)
  chest.add(pin)
  const width = .082, height = .039
  const clasp = new T.Mesh(
    new RoundedBoxGeometry(.039, .012, .007, 2, .0015),
    new T.MeshStandardMaterial({ color: 0x554f52, metalness: .42, roughness: .55 }),
  )
  clasp.position.set(0, .006, -.003)
  pin.add(clasp)
  const shell = new T.Mesh(
    new RoundedBoxGeometry(width, height, .0036, 3, .00175),
    new T.MeshStandardMaterial({color: 0xe2d9ca, roughness: .41}),
  )
  shell.position.z = .0018
  shell.receiveShadow = true
  pin.add(shell)
  const print = texture(512, 240, (c, w, h) => {
    c.beginPath()
    c.roundRect(0, 0, w, h, 15)
    c.clip()
    c.fillStyle = '#fffdf6'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#ed6700'
    c.fillRect(0, 0, w, 82)
    wordmark(c, 109, 12, 294)
    c.font = '800 132px Inter, sans-serif'
    c.fillStyle = '#38202c'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(name, w / 2, 169, w - 46)
  })
  const face = new T.Mesh(
    new T.PlaneGeometry(width - .0019, height - .0019),
    new T.MeshStandardMaterial({map: print.map, alphaTest: .4, roughness: .58}),
  )
  face.position.z = .0037
  face.receiveShadow = true
  pin.add(face)
}

export function team(scene, asset, texture, space) {
  const staff = []
  function create(figure, x, z, angle, name, dye, hem) {
    const a = person(scene, asset, figure, { dye, hem })
    if(name) space.post(x, z, 0.3)
    a.root.position.set(x, 0, z)
    a.root.rotation.y = angle
    staff.push(a)
    if (name) nameBadge(a, texture, name)
    return a
  }
  const maya = create('Black_F_1_Casual', -6.49, -3.58, Math.PI, 'Maya', 0x80234b, 0.9)
  const sam = create('Asian_M_3_Casual', -8.99, -3.61, Math.PI, 'Sam', 0x731e49, 0.935)
  const guest = create('White_F_3_Casual', -9, -1.76, 0)
  const next = create('White_M_1_Casual', -9.59, -0.86, -0.33)
  const carry = shopper(next)
  const visitors = serviceVisitors(guest, next, space, scene, texture)
  // A collection is checked at the other till while the player receives help.
  const parcel = new T.Group()
  scene.add(parcel)
  function pack(w, h, d, y, color) {
    const piece = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color }))
    piece.position.y = y
    parcel.add(piece)
    return piece
  }
  pack(0.325, 0.186, 0.257, 0, 0xc99663)
  pack(0.059, 0.189, 0.26, 0, 0xb98551)
  pack(0.111, 0.003, 0.122, 0.095, paper).position.x = 0.086
  labelParcel(parcel, texture)
  const reader = new T.Mesh(
    new T.BoxGeometry(0.085, 0.063, 0.136),
    new T.MeshStandardMaterial({ color: ink }),
  )
  scene.add(reader)
  const grip=new T.Mesh(new RoundedBoxGeometry(.048,.129,.054,2,.012),reader.material)
  grip.position.set(0,-.057,-.036)
  grip.rotation.x=.33
  reader.add(grip)
  const lens=new T.Mesh(new T.BoxGeometry(.067,.025,.004),new T.MeshBasicMaterial({color:0x9a201f}))
  lens.position.z=.068
  reader.add(lens)
  const stripe = new T.Mesh(
    new T.PlaneGeometry(0.085, 0.006),
    new T.MeshBasicMaterial({ color: 0xff2424 }),
  )
  stripe.rotation.x = -Math.PI / 2
  stripe.position.set(0.086, 0.098, 0)
  parcel.add(stripe)
  let time = 0,
    greet = 0
  return (dt, p, open) => {
    const active = open || Math.hypot(p.x + 7, p.z + 3) < 19
    for (const a of staff) a.root.visible = active
    parcel.visible = reader.visible = active
    const visit = visitors(dt,p,open,active)
    if (!active) return
    time += dt
    greet = open ? greet + dt : 0
    const t = time * 1.35,
      beat = 0.5 - 0.5 * Math.cos(t)
    maya.pose(dt, 0, 0, open ? -0.05 : T.MathUtils.clamp((p.x + 6.5) * 0.22, -0.48, 0.48))
    maya.bones.head.rotateX((open ? 0.07 : 0.19) * Math.sin(t * 2))
    const lift = open && greet < 1.75 ? Math.sin((Math.PI * greet) / 1.75) : 0
    // Hands rest palm down on the counter. Maya waves with an open hand towards the player.
    const down = (who) => who.dir(0, -1, 0)
    const wave = 0.3 * lift * Math.sin(greet * 11)
    maya.arm(
      1,
      maya.world(0.225 + 0.1 * lift, 1.15 + 0.27 * lift, -0.377 + 0.11 * lift),
      maya.dir(0, lift - 1, -lift),
      lift > 0.01 ? maya.dir(wave, 1.6 * lift - 0.35, -1 + 0.85 * lift).normalize() : null,
    )
    maya.arm(-1, maya.world(-0.284, 1.136 + 0.021 * beat, -0.38), down(maya))
    sam.pose(dt, 0, 0, 0.31 * beat)
    const {phase,collection,canMove}=visit
    const check = collection ? T.MathUtils.smoothstep(phase, 1, 2.7) - T.MathUtils.smoothstep(phase, 3.8, 4.7) : 0
    const slide = T.MathUtils.smoothstep(phase, 4.03, 5.6)-T.MathUtils.smoothstep(phase,6.3,7.5)
    parcel.visible=collection
    parcel.position.set(-9.024, 1.176, -3.012 + .505*slide)
    if (collection && canMove && phase >= 3.2 && phase - dt < 3.2 && Math.hypot(p.x + 9, p.z + 2.8) < 3.4 && !open) fx('scan')
    stripe.visible = phase > 2.88 && phase < 3.52
    stripe.position.z = .044*Math.sin(phase*16)
    lens.material.color.setHex(check>.9 ? phase<3.2?0xff2525:0x60ea90:0x711011)
    const hand = sam.arm(
      -1,
      sam.world(-0.231 + 0.16 * check, 1.145 + 0.256 * check, -0.366 - 0.19 * check),
    )
    reader.position.copy(hand.getWorldPosition(new T.Vector3())).add(new T.Vector3(0, -0.016, 0.111))
    reader.rotation.x = 0.42
    const explain=collection?0:T.MathUtils.smoothstep(phase,2.4,3.25)-T.MathUtils.smoothstep(phase,4.7,5.22)
    sam.arm(1, sam.world(.23-.18*slide,1.15+.31*explain,-.382-.22*slide), down(sam))
    carry(t * 0.48)
  }
}

export function helpDesk({ goods, bag, remove, walkTo, money }) {
  const dialog = document.createElement('dialog')
  dialog.id = 'service'
  dialog.setAttribute('aria-labelledby', 'serviceTitle')
  dialog.innerHTML = `<header><span>Maya · Customer services</span><button class="exitDesk" aria-label="Close customer services"></button></header>
 <h2 id="serviceTitle"></h2><div id="answers"></div>`
  document.body.append(dialog)
  const answers = dialog.querySelector('#answers'),
    title = dialog.querySelector('h2')
  function screen(label) {
    title.textContent = label
    answers.replaceChildren()
  }
  function choice(label, icon, fn, container = answers) {
    const item = document.createElement('button')
    item.textContent = label
    item.className = icon
    item.onclick = fn
    container.append(item)
    return item
  }
  function leaveFor(destination) {
    dialog.close()
    fx('ok')
    walkTo(destination)
  }
  function find() {
    screen('What are you looking for?')
    const input = document.createElement('input'),
      list = document.createElement('div')
    input.type = 'search'
    input.placeholder = 'Search products'
    input.setAttribute('aria-label', 'Search products')
    list.className = 'results'
    answers.append(input, list)
    function results() {
      list.replaceChildren()
      const stocked = new Map()
      for (const item of goods) {
        if (item.taken || !item.name.toLowerCase().includes(input.value.trim().toLowerCase())) continue
        if (!stocked.has(item.name) || item.pos.z > stocked.get(item.name).pos.z)
          stocked.set(item.name, item)
      }
      for (const [name, o] of [...stocked].sort(([a], [b]) => a.localeCompare(b))) {
        choice(
          name + ' · ' + money(o.price),
          'showWay',
          () =>
            leaveFor({
              x: o.pos.x + o.normal.x * 1.26,
              z: o.pos.z + o.normal.z * 1.26,
              face: o.angle,
              name: o.name,
              product: o,
            }),
          list,
        )
      }
      if (!list.childElementCount) list.textContent = 'No matches in stock. Try another name.'
    }
    input.oninput = results
    results()
    choice('Back', 'previous', home)
    input.focus()
  }
  function returns(message) {
    screen(message || 'Which item should I put back?')
    const items = bag()
    const list = document.createElement('div')
    list.className = 'results'
    answers.append(list)
    if (!items.length) list.textContent = 'You have no unpaid items.'
    else
      for (const item of items) {
        choice(
          item.name + ' · ' + money(item.price),
          'takeBack',
          () => {
            remove(item)
            fx('place')
            returns('Item returned · ' + money(bag().reduce((n, o) => n + o.price, 0)))
          },
          list,
        )
      }
    choice('Back', 'previous', home)
  }
  function home() {
    screen('How can I help?')
    choice('Find a product', 'findItem', find)
    choice('Return an unpaid item', 'takeBack', () => returns())
    choice('Show me the checkouts', 'findTill', () =>
      leaveFor({ x: 0, z: -20.42, face: 0, name: 'Checkout' }),
    )
  }
  dialog.querySelector('.exitDesk').onclick = () => dialog.close()
  dialog.onclick = (e) => {
    const rect = dialog.getBoundingClientRect()
    if (
      e.target === dialog &&
      (e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom)
    )
      dialog.close()
  }

  const camera = new T.PerspectiveCamera(45, 1, 0.04, 80)
  const bounds = new T.Box3(new T.Vector3(-9.82, 0, -4.57), new T.Vector3(-4.08, 3, -2.2))
  return {
    get open() {
      return dialog.open
    },
    hit: (ray) => ray.intersectsBox(bounds),
    show() {
      home()
      dialog.showModal()
      fx('tap')
    },
    view() {
      const narrow = innerWidth < 760
      camera.aspect = innerWidth / innerHeight
      camera.fov = narrow ? 57 : 40
      camera.position.set(-6.49, 1.56, narrow ? -1.88 : -1.45)
      camera.lookAt(-6.49, 1.46, -3.57)
      camera.setViewOffset(
        innerWidth,
        innerHeight,
        narrow ? 0 : innerWidth * 0.2,
        narrow ? innerHeight * 0.22 : 0,
        innerWidth,
        innerHeight,
      )
      camera.updateProjectionMatrix()
      return camera
    },
  }
}
