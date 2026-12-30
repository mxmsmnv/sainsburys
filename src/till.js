import { screenArt, glyph } from './checkoutDisplay.js'
import { wordmark } from './branding.js'
import { carrier, bagSlot } from './carriers.js'
import { foley } from './sound.js'
import * as T from 'three'
import { rounded } from './hands.js'
import { say, fx, quiet } from './sound.js'
const $ = (id) => document.getElementById(id),
  V = (...a) => new T.Vector3(...a),
  pi = Math.PI
const mat = (c) => new T.MeshStandardMaterial({ color: c }),
  lit = (c) => new T.MeshBasicMaterial({ color: c }),
  coal = mat(0x26272a),
  steel = mat(0xbcc3c5),
  dark = mat(0x464748),
  orange = mat(0xeb6402),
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
  canvas.width = width
  canvas.height = Math.round((width * h) / w)
  let ctx = canvas.getContext('2d'),
    map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  let panel = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
  parent.add(panel)
  panel.position.set(x, y, z)
  panel.rotation.x = rx
  const update = (fn) => {
    ctx.save()
    fn(ctx, canvas.width, canvas.height)
    ctx.restore()
    map.needsUpdate = true
  }
  update.canvas = canvas
  return update
}
function word(p, s, x, y, px, color = '#2c2623', align = 'left', weight = 'bold', maxWidth = 4096) {
  p.fillStyle = color
  p.textAlign = align
  p.font = weight + ' ' + px + 'px Mona Sans'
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
export function makeTill(x, n) {
  let root = new T.Group()
  root.position.set(x, 0.98, -21.86)
  const B = (...v) => rounded(root, ...v)
  const silver = new T.MeshStandardMaterial({ color: 0x9fa7aa, metalness: 0.3, roughness: 0.37 })
  const keys = mat(0x424349),
    trim = mat(0x111318),
    beacon = lit(0x4ce7a4),
    reader = lit(0x566266),
    printer = lit(0x8c9a94)
  const pads = []
  const clickBounds = new T.Box3().setFromCenterAndSize(V(x, 1, -21.86), V(1.88, 1.64, 0.94))
  B(0, -0.901, 0.405, 1.6, 0.11, 0.07, trim)
  for (let s of [-1, 1]) {
    B(s * 0.6, -0.52, 0.417, 0.012, 0.66, 0.013, trim)
    for (let i = 0; i < 6; i++) B(s * 0.39, -0.53 - i * 0.03, 0.416, 0.22, 0.012, 0.012, trim)
  }
  const front = display(root, 0.43, 0.133, 0, -0.341, 0.411, 600)
  front((p, w, h) => {
    rect(p, 0, 0, w, h, '#252729')
    wordmark(p, 44, 42, 512)
  })

  B(0, -0.51, 0, 1.66, 0.94, 0.78, dark, 0.048)
  B(0, -0.51, 0.393, 1.56, 0.81, 0.022, coal)
  B(0, -0.12, 0.413, 1.57, 0.041, 0.025, orange)
  B(0, -0.046, 0, 1.79, 0.085, 0.87, steel, 0.021)
  for (let s of [-1, 1]) {
    B(s * 0.538, 0.001, 0, 0.656, 0.019, 0.782, coal)
    B(s * 0.538, 0.011, 0, 0.64, 0.012, 0.777, silver)
    for (let j = 0; j < 12; j++)
      B(s * 0.538, 0.018, 0.348 - j * 0.063, 0.612, 0.008, 0.026, steel, 0.003)
    const rail = lit(0x6b7379)
    pads.push(rail)
    B(s * 0.536, 0.019, 0.386, 0.603, 0.009, 0.009, rail)
    const pad = display(root, 0.32, 0.069, s * 0.539, 0.024, -0.056, 520, -pi / 2)
    pad((p, w, h) => {
      rect(p, 0, 0, w, h, '#929a9c')
      glyph(p, s < 0 ? 'cart' : 'bag', 57, 56, 67, '#323c42')
      word(p, s < 0 ? 'Your items' : 'Bagging area', 109, 74, 51, '#28343b', 'left', 'bold', 392)
    })
    B(s * 0.876, 0.04, 0, 0.026, 0.114, 0.84, dark)
  }
  B(0, 0.016, 0, 0.425, 0.044, 0.783, dark, 0.014)
  B(0, 0.043, 0.103, 0.336, 0.023, 0.406, coal)
  B(0, 0.056, 0.103, 0.276, 0.007, 0.337, mat(0x14252e))
  const pane = display(root, 0.27, 0.331, 0, 0.06, 0.103, 460, -pi / 2)
  pane((p, w, h) => {
    const shine = p.createLinearGradient(0, 0, w, h)
    for (let [n, c] of [
      [0, '#121d24'],
      [0.26, '#364650'],
      [0.28, '#24333c'],
      [0.62, '#10191e'],
      [0.63, '#26323c'],
      [1, '#10191e'],
    ])
      shine.addColorStop(n, c)
    rect(p, 0, 0, w, h, shine)
    for (const s of [-1, 1])
      for (const f of [-1, 1]) {
        const x = s < 0 ? 17 : w - 17,
          y = f < 0 ? 17 : h - 17
        rect(p, x, y, -s * 82, -f * 7, '#d2d7d9')
        rect(p, x, y, -s * 7, -f * 82, '#d2d7d9')
      }
  })
  const sensor = display(root, 0.248, 0.055, 0, 0.042, 0.346, 520, -pi / 2)
  sensor((p, w, h) => {
    rect(p, 0, 0, w, h, '#303136')
    glyph(p, 'scan', 70, 56, 74)
    word(p, 'Scan here', 131, 79, 64, 'white')
  })
  for (let s of [-1, 1]) B(s * 0.19, 0.041, 0.109, 0.007, 0.006, 0.54, silver)

  let laser = lit(0xf03736)
  for (let j = -1; j <= 1; j++)
    B(0, 0.061, 0.098 + j * 0.029, 0.249, 0.002, 0.003, laser).rotation.y = j * 0.24
  B(0, 0.127, -0.21, 0.399, 0.235, 0.16, coal, 0.027)
  B(0, 0.14, -0.125, 0.27, 0.102, 0.014, mat(0x351417))
  B(0, 0.14, -0.115, 0.255, 0.004, 0.007, laser)
  for (let s of [-1, 1]) {
    B(s * 0.159, 0.142, -0.126, 0.014, 0.071, 0.01, laser)
    B(s * 0.157, 0.048, 0.1, 0.005, 0.007, 0.32, silver)
  }
  B(0, 0.343, -0.309, 0.127, 0.687, 0.107, coal)
  let kiosk = group(root, 0, 0.471, -0.246, -0.2)
  rounded(kiosk, 0, 0, 0, 0.685, 0.427, 0.059, coal, 0.025)
  let screen = display(kiosk, 0.63, 0.378, 0, 0, 0.031, 1000)
  B(0.453, 0.172, -0.254, 0.083, 0.33, 0.113, coal)
  let pin = group(root, 0.464, 0.296, -0.176, -0.55)
  rounded(pin, 0, 0, 0, 0.201, 0.297, 0.068, coal, 0.022)
  const pinScreen = display(pin, 0.17, 0.133, 0, 0.058, 0.036, 320)
  for (let i = -1; i <= 1; i++) rounded(pin, i * 0.031, 0.135, 0.036, 0.022, 0.005, 0.004, reader)
  for (let s of [-1, 1]) rounded(pin, s * 0.091, -0.067, 0.047, 0.013, 0.145, 0.049, trim)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.052,
        y = -0.032 - j * 0.029
      rounded(
        pin,
        x,
        y,
        0.037,
        0.044,
        0.023,
        0.01,
        j === 3 ? mat([0xc33e29, 0xfacc3e, 0x42b369][i]) : keys,
      )
      const digit = display(pin, 0.035, 0.018, x, y, 0.0425, 96)
      digit((p, w, h) => {
        rect(p, 0, 0, w, h, j === 3 ? ['#c33e29', '#facc3e', '#42b369'][i] : '#49494b')
        word(
          p,
          j === 3 ? ['×', '‹', '✓'][i] : String(j * 3 + i + 1),
          48,
          42,
          46,
          j === 3 && i === 1 ? 'black' : 'white',
          'center',
        )
      })
    }
  rounded(pin, 0, -0.147, 0.015, 0.133, 0.009, 0.01, trim)

  B(-0.461, 0.217, -0.271, 0.217, 0.426, 0.18, coal, 0.016)
  B(-0.461, 0.432, -0.27, 0.183, 0.009, 0.017, dark)
  B(-0.461, 0.393, -0.177, 0.166, 0.008, 0.006, printer)
  const label = display(root, 0.197, 0.112, -0.461, 0.3, -0.178, 360)
  label((p, w, h) => {
    rect(p, 0, 0, w, h, '#27282a')
    glyph(p, 'receipt', 180, 72, 94)
    word(p, 'Receipt', 180, 177, 52, '#ffffff', 'center')
  })
  for (let i = 0; i < 4; i++) B(-0.461, 0.105 + i * 0.017, -0.18, 0.129, 0.007, 0.008, trim)
  let slip = group(root, -0.461, 0.433, -0.27, -0.16)
  rounded(slip, 0, 0.108, 0, 0.151, 0.217, 0.002, paper)
  let print = display(slip, 0.148, 0.215, 0, 0.108, 0.002, 320)
  slip.visible = false
  B(0.768, 0.799, -0.35, 0.031, 1.59, 0.031, steel)
  B(0.768, 1.577, -0.35, 0.092, 0.212, 0.092, beacon, 0.032)
  B(0.767, 1.36, -0.346, 0.48, 0.18, 0.046, trim, 0.01)
  let marker = display(root, 0.455, 0.154, 0.767, 1.36, -0.319, 480)
  marker((p, w, h) => {
    rect(p, 0, 0, w, h, '#343336')
    word(p, 'Card only', 20, 102, 63, 'white')
    word(p, '0' + n, w - 18, 102, 63, '#ff892f', 'right')
  })
  let card = group(root)
  card.visible = false
  rounded(card, 0, 0, 0, 0.161, 0.102, 0.004, mat(0x123746))
  let bank = display(card, 0.157, 0.097, 0, 0, 0.0025, 480)
  bank((p, w, h) => {
    let grad = p.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, '#0c3142')
    grad.addColorStop(1, '#11747b')
    rect(p, 0, 0, w, h, grad)
    word(p, 'DEBIT', 26, 53, 29, '#f8f8ed')
    waves(p, 371, 51, 'white')
    rect(p, 32, 101, 75, 56, '#dfc07f')
    for (let i = 1; i < 3; i++) rect(p, 32, 100 + i * 19, 75, 2, '#9e864e')
    word(p, '••••  0348', 28, 252, 33, 'white')
    for (let i = 0; i < 2; i++) {
      p.fillStyle = i ? '#ff9f26' : '#fb5739'
      p.beginPath()
      p.arc(376 + i * 43, 231, 36, 0, 2 * pi)
      p.fill()
    }
  })
  function refresh(items = [], all = 0, phase = 'idle', next = null, packed = 0) {
    const paid = ['paid', 'open', 'pack', 'receipt', 'collect'].includes(phase),
      sum = price(total(items)),
      tap = phase === 'tap',
      idle = phase === 'idle'
    beacon.color.set(idle ? 0x4ce7a4 : 0xffb02c)
    reader.color.set(tap ? 0x7fffe2 : paid ? 0x35e18a : 0x59646b)
    printer.color.set(phase === 'receipt' ? 0x66ffb4 : 0x7c8283)
    pads[0].color.set(phase === 'scan' ? 0xffb134 : 0x6b7379)
    pads[1].color.set(phase === 'pack' ? 0xffb134 : 0x6b7379)
    screen((p) => screenArt(p, n, items, all, phase, next, packed))
    pinScreen((p, w, h) => {
      rect(p, 0, 0, w, h, paid ? '#137558' : '#edf6f8')
      word(
        p,
        paid ? 'APPROVED' : tap ? 'TAP CARD' : 'CARD ONLY',
        160,
        52,
        36,
        paid ? 'white' : '#192e3d',
        'center',
      )
      waves(p, 129, 132, paid ? 'white' : '#223948')
      word(p, tap || paid ? sum : 'Contactless', 160, 227, 40, paid ? 'white' : '#1a333c', 'center')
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
        word(p, 'Total   ' + sum, 15, 342, 32)
        word(p, 'CARD APPROVED', 15, 380, 22)
        for (let i = 0; i < 91; i++) rect(p, 18 + i * 3, 400, i % 3 === 0 ? 2 : 1, 42, 'black')
      })
  }
  refresh()
  return { root, refresh, laser, pin, card, slip, clickBounds, kiosk, n, canvas: screen.canvas }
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
  const { arms, bin, left, right, stored } = rig
  const handHome = V(0.45, -0.43, 0.993),
    elbow = V(0.545, -0.22, 1.3)
  const startBin = V(-0.32, 0.41, 0.64),
    endBin = V(-0.55, 0.226, 0.055)
  const scannedTotal = () => price(total(scanned))
  const remaining = () => getBag().filter((o) => !scanned.includes(o))
  const touch = $('tillTouch'),
    mini = $('tillMini'),
    action = $('step')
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
    $('checkoutBar').setAttribute('aria-label', mode + ' ' + $('tillCount').textContent)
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
    rig.stretch(true)
    if (cart) {
      startBin.copy(bin.position).sub(till.root.position)
      startBin.y = -0.014
      endBin.set(-1.202, -0.014, -0.115)
    } else {
      startBin.set(-0.32, 0.41, 0.64)
      endBin.set(-0.55, 0.226, 0.055)
    }
    change('entry', cart ? 'Parking trolley…' : 'Setting down basket…', true)
    till.refresh([], getBag().length, 'scan', getBag().at(-1))
    say(0)
  }
  function pose() {
    const parked = rig.kind === 'trolley'
    // Keep the end of the sleeve behind the lower edge of wide-angle views.
    leftElbow.set(-0.64, -0.17, parked ? 1.28 : 1.16)
    if (cam.aspect < 0.8) {
      handHome.set(0.48, -0.63, 1.44)
      elbow.set(0.54, -0.31, 1.72)
    } else {
      handHome.set(0.45, -0.43, 0.993)
      elbow.set(0.545, -0.22, 1.3)
    }
    // Frame the parked trolley until the last item moves across the scanner.
    const scanning = stage === 'entry' || stage === 'scan' || stage === 'moving'
    const shift =
      parked && scanning
        ? stage === 'moving' && getBag().length === scanned.length
          ? 1 - ease((t - 1.6) / 1.25)
          : 1
        : 0
    const pos = (parked ? V(-0.218 - 0.17 * shift, 0.957, 1.18) : V(0, 0.82, 1.058)).add(
      till.root.position,
    )
    const orient = new T.Quaternion().setFromEuler(
      new T.Euler(parked ? -0.53 : -0.49, parked ? -0.11 + 0.104 * shift : 0, 0, 'YXZ'),
    )
    let a = stage === 'entry' ? ease(t / 0.64) : 1
    cam.position.lerpVectors(before, pos, a)
    cam.quaternion.copy(origin).slerp(orient, a)
    cam.fov = T.MathUtils.lerp(
      rest,
      (2 *
        Math.atan(Math.tan((55 * pi) / 360) * Math.max(1, (parked ? 1.66 : 1.48) / cam.aspect)) *
        180) /
        pi,
      a,
    )
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  function ready() {
    const rem = remaining()
    if (rem.length) change('scan', 'Scan ' + rem.at(-1).name + '  ·  E')
    else {
      change('pay', 'Pay ' + scannedTotal() + ' by card')
      till.refresh(scanned, getBag().length, 'ready')
    }
  }
  function step(o) {
    if (!till || $('step').disabled) return
    if (stage === 'scan') {
      let rem = remaining()
      selected = rem.includes(o) ? o : rem.findLast((item) => stored.get(item).visible)
      piece = stored.get(selected)
      arms.attach(piece)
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
    if (!till || (paid && finished !== true) || (!paid && $('back').disabled)) return
    mini.hidden = touch.hidden = true
    mini.replaceChildren()
    rig.stretch(false)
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
  function receipt() {
    const rows = purchaseLines(scanned).map(({ name, units, amount }) => {
      const quantity =
        units.length > 1 ? '<small>' + units.length + ' × ' + price(units[0].price) + '</small>' : ''
      return '<div><span>' + name + quantity + '</span><span>' + price(amount) + '</span></div>'
    })
    $('receipt').innerHTML =
      '<button id="closeReceipt" aria-label="Close receipt" title="Close receipt"></button><h2 class="wordmark">' +
      receiptMark +
      '</h2><b>Self checkout · Demo receipt</b>' +
      '<section class="receiptLines" aria-label="Purchased items" tabindex="0">' +
      rows.join('') +
      '</section>' +
      '<div class="total"><span>Total</span><span>' +
      scannedTotal() +
      '</span></div><div class="approved">Paid by card · ' +
      scannedTotal() +
      '</div>Contactless •••• 0348<div class="barcode"></div>'
    nextStage()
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
      0.033 + (selected.fruit ? 0.049 : 0.079),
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
    let grip = grab * (1 - release)
    let wrist = a.clone().add(V((selected.fruit ? 0.056 : 0.074) + 0.03 * (1 - grip), 0.017, 0.078))
    wrist.lerp(handHome, 1 - reach)
    wrist.y += 0.29 * Math.sin(reach * pi)
    wrist.lerp(handHome, withdraw)
    wrist.y += 0.29 * Math.sin(withdraw * pi)
    right(wrist, elbow, grip, 1.05, -0.09 * grip)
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
      till.refresh(scanned, getBag().length, 'scan')
      status(selected.name + '  ·  ' + price(selected.price))
      if (scanned.length === 1 && getBag().length > 1) say(1)
    }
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
        g.position.y =
          rig.kind === 'trolley' ? (next.fruit ? -0.29 : -0.19) : next.fruit ? -0.136 : -0.106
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
      .lerp(V(0.145, 0.351, 0.44), up)
      .lerp(V(0.455, 0.379, -0.109), tap)
      .lerp(V(0.435, -0.14, 0.76), away)
    card.position.copy(pos)
    card.rotation.set(-0.14 - 0.41 * tap, -0.22 * (1 - tap), 0.09 * (1 - tap))
    right(pos.clone().add(V(0.081, -0.009, 0.073)), elbow, 0.885, 1.035, -0.18)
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
      receipt()
    }
  }
  let bags = [],
    packed = [],
    activeBag,
    slipStart,
    slipRot,
    oldBag
  const bagPos = V(-0.274, 0.067, 0.201),
    leftElbow = V(-0.64, -0.17, 0.93)
  const unpacked = () => scanned.filter((o) => !packed.includes(o) && stored.get(o).visible)
  function nextStage() {
    let rem = unpacked()
    if (packed.length === scanned.length) change('takeReceipt', 'Take receipt  ·  E')
    else if (!activeBag || activeBag.userData.goods.length === 6)
      change('open', 'Open bag ' + (bags.length + 1) + '  ·  E')
    else change('pack', 'Pack ' + rem[0].name + '  ·  E')
    $('more').hidden = !(stage === 'pack' && activeBag.userData.goods.length)
    till.refresh(
      scanned,
      scanned.length,
      stage === 'takeReceipt' ? 'receipt' : stage,
      null,
      packed.length,
    )
  }
  function openBag() {
    oldBag = activeBag
    activeBag = carrier(arms)
    bags.push(activeBag)
    activeBag.scale.set(0.86, 0.04, 0.08)
    activeBag.position.copy(bagPos)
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
    let hold = V(-0.477, 0.274, 0.28)
    left(hold, leftElbow, 0.86, 1, -0.32)
    if (stage === 'opening') {
      let open = ease((t - 0.19) / 0.89),
        lift = ease(t / 0.52),
        drop = ease((t - 0.58) / 0.58)
      if (oldBag) {
        oldBag.position.lerpVectors(bagPos, V(-0.644, 0.029, 0.026), open)
        oldBag.rotation.y = -0.18 * open
        oldBag.scale.setScalar(1 - 0.17 * open)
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
      b.position.copy(bagPos)
      b.position.y += 0.15 * (lift - drop)
      b.scale.set(0.74 + 0.26 * open, 0.05 + 0.95 * open, 0.08 + 0.92 * open)
      let wrist = V(-0.065, b.position.y + 0.038 + 0.18 * open, 0.24 + 0.1 * open)
      wrist.lerp(handHome, 1 - ease(t / 0.29))
      wrist.lerp(handHome, ease((t - 1.09) / 0.48))
      right(wrist, elbow, 0.76, 1, -0.25)
      left(V(-0.71, 0.365, 0.128).lerp(hold, ease(t / 0.81)), leftElbow, 0.85, 1, -0.24)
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
        .lerp(from.clone().setY(0.423), up)
        .lerp(dest.clone().setY(0.473), cross)
        .lerp(dest, down)
      pt.y += 0.04 * Math.sin(cross * pi)
      piece.position.copy(pt)
      piece.rotation.z = -0.13 * Math.sin(pi * cross)
      let wrist = pt.clone().add(V(selected.fruit ? 0.062 : 0.075, 0.032, 0.079))
      wrist.lerp(handHome, 1 - a)
      wrist.lerp(handHome, back)
      wrist.y += 0.29 * Math.sin(a * pi) + 0.38 * Math.sin(back * pi)
      right(wrist, elbow, ease((t - 0.23) / 0.2) * (1 - ease((t - 1.66) / 0.23)), 1.04, -0.08)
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
      let grip = V(0.077, 0.144, 0.014).applyQuaternion(slip.quaternion).add(slip.position)
      let wrist = grip.add(V(0.069, 0.005, 0.064)).lerp(handHome, 1 - a)
      wrist.y += 0.145 * Math.sin(pi * a)
      right(wrist, elbow, ease((t - 0.36) / 0.24), 1.05, -0.12)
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
        $('receipt').querySelector('.total span').textContent =
          'Total · ' + scanned.length + (scanned.length === 1 ? ' item' : ' items')
        till.refresh(scanned, scanned.length, 'collect')
        mini.hidden = true
        $('receipt').hidden = false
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
        g.position.lerpVectors(positions[i], V(s * 0.31, 0.164, i === 2 ? 0.018 : 0.309), up)
        g.position.y += 0.064 * Math.sin(pi * up)
        g.scale.setScalar(i !== 1 && bags.length > 1 ? 0.83 + 0.17 * up : 1)
        g.rotation.y = paired && i !== 1 ? 0 : -s * 0.12 * up
        // Bring both left handles together before lifting the bags.
        if (paired && i !== 1) g.rotation.x = (i === 2 ? 1 : -1) * 0.465 * a
        if (i === 2) continue
        let handle = g.localToWorld(V(0, 0.322, 0))
        arms.worldToLocal(handle)
        if (i === 0)
          left(hold.clone().lerp(handle.add(V(-0.088, 0.032, 0.018)), a), leftElbow, 0.9, 1, -0.12)
        else rig.gripRight(handHome.clone().lerp(handle.add(V(0.088, 0.032, 0.018)), a), elbow)
      }
      if (t > 1.06) {
        rig.stretch(false)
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
    if (!dirty && !$('step').disabled && size === lastSize) return false
    lastSize = size
    dirty = false
    t += dt
    pose()
    let a = stage === 'entry' ? ease((t - 0.18) / 0.78) : 1
    if (rig.kind === 'trolley') {
      bin.position.lerpVectors(startBin, endBin, a)
      bin.position.z += 0.82 * Math.sin(pi * a)
      bin.rotation.set(0, 0, 0)
    } else {
      bin.position.lerpVectors(startBin, endBin, a)
      bin.rotation.set(0.3 * (1 - a), -0.1 * (1 - a), 0)
    }
    const wrist = bin.position
      .clone()
      .add(rig.kind === 'trolley' ? V(0.088, 0.077, 0.517) : V(-0.25, 0.148, 0.02))
    wrist.lerp(cam.aspect < 0.8 ? V(-0.47, -0.6, 1.48) : V(-0.46, -0.43, 1), ease((a - 0.68) / 0.32))
    left(wrist, V(-0.7, -0.24, cam.aspect < 0.8 ? 1.7 : 1.39), 1, 1, -0.09)
    right(handHome, elbow, 0.28, 1)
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
      if (ray.intersectObject(bin, true).length || ray.intersectObject(till.kiosk, true).length)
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
