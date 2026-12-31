import * as T from 'three'
import { radius } from './collision.js'
import { bevelBox } from './shapes.js'
import { soften } from './interior.js'

const railZ = -0.115
const width = 1.7
const travel = 1.676

// Shared by both panels. The approach zone opens the doors, while the
// safety zone also covers the pockets where a panel passes the fixed glass.
export const tradingHours = (minutes) => minutes >= 7 * 60 && minutes < 23 * 60

export class DoorDrive {
  locked = false
  phase = 0
  hold = 0
  opening = false

  get gap() {
    return travel * this.phase * this.phase * (3 - 2 * this.phase)
  }
  blocks = (x, z) => {
    if (Math.abs(z - railZ) > radius + 0.043 || (!this.locked && this.phase === 1)) return false
    if (this.locked) return Math.abs(x) < width + radius
    return Math.abs(x) + radius > this.gap && Math.abs(x) < width + radius
  }

  step(dt, p, trolley, people, trading = true) {
    this.locked = !trading && p.z > railZ + radius + 0.03
    const x = Math.abs(p.x),
      z = Math.abs(p.z - railZ)
    const near = x < 2.5 && z < (trolley ? 4.15 : 3.4)
    const occupied =
      (x < 3.55 && z < (trolley ? 2.1 : 0.72)) ||
      people.some((person) => Math.abs(person.x) < 2.1 && Math.abs(person.z - railZ) < 2.05)
    this.hold = this.locked ? 0 : near || occupied ? 1.15 : Math.max(0, this.hold - dt)
    const opening = this.hold > 0
    const started = opening !== this.opening && (opening ? this.phase < 1 : this.phase > 0)
    this.opening = opening
    this.phase = T.MathUtils.clamp(this.phase + dt * (opening ? 1 / 0.88 : -1 / 1.26), 0, 1)
    return started
  }
}

function safetyGraphics(texture, wordmark, side) {
  const decal = texture(1024, 768, (ctx, w, h) => {
    // Two rows of ceramic frit, a continuous band and an outward sliding arrow.
    for (const y of [132, 674]) {
      for (let i = 0; i < 18; i++) {
        ctx.fillStyle = 'rgba(255,255,255,.89)'
        ctx.beginPath()
        ctx.arc(28 + i * 57, y, 9, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 497, w, 88)
    ctx.fillStyle = '#ed6501'
    ctx.fillRect(0, 503, w, 76)
    wordmark(ctx, 373, 514, 278)
    // A continuous vinyl disc with a white keyline keeps the label legible on glass.
    ctx.translate(512, 300)
    function disc(radius, colour) {
      ctx.fillStyle = colour
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, 2 * Math.PI)
      ctx.fill()
    }
    disc(144, '#17314c')
    disc(141, '#ffffff')
    const enamel = ctx.createLinearGradient(-60, -120, 55, 120)
    enamel.addColorStop(0, '#1475c0')
    enamel.addColorStop(1, '#003e86')
    disc(129, enamel)
    ctx.fillStyle = 'white'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '900 31px Inter, sans-serif'
    function arcText(label, step, radius, top) {
      Array.from(label).forEach((letter, i) => {
        ctx.save()
        ctx.rotate((i - (label.length - 1) / 2) * step * top)
        ctx.fillText(letter, 0, -radius * top)
        ctx.restore()
      })
    }
    arcText('AUTOMATIC', 0.255, 102, 1)
    arcText('DOOR', 0.29, 100, -1)
    ctx.save()
    ctx.scale(side, 1)
    ctx.lineWidth = 10
    ctx.lineJoin = 'round'
    ctx.strokeStyle = 'white'
    ctx.strokeRect(-82, -51, 62, 102)
    ctx.fillRect(-69, -39, 16, 78)
    ctx.lineWidth = 18
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-2, 0)
    ctx.lineTo(84, 0)
    ctx.moveTo(48, -36)
    ctx.lineTo(84, 0)
    ctx.lineTo(48, 36)
    ctx.stroke()
    ctx.restore()
  })
  decal.transparent = false
  decal.alphaTest = 0.48
  return decal
}

export function buildEntrance({ scene, box, form, plane, texture, wordmark, reflection, light, drive, sky }) {
  const charcoal = 0x293238,
    edge = 0x10161a,
    steel = 0xa7afb0
  // Satin aluminium and powder coat pick up the real sky instead of a flat grey.
  const metal = (color, metalness, roughness, envMapIntensity) =>
    soften(new T.MeshStandardMaterial({ color, metalness, roughness, envMap: sky, envMapIntensity }))
  const aluminum = metal(0xb9c1c4, 0.72, 0.32, 0.62)
  const gasket = new T.MeshLambertMaterial({ color: edge })
  const frame = metal(0x3d484e, 0.4, 0.36, 0.55)
  const led = light(0xf8a130)
  const decals = [safetyGraphics(texture, wordmark, -1), safetyGraphics(texture, wordmark, 1)]
  const panels = []
  const cube = bevelBox()

  for (const side of [-1, 1]) {
    const panel = new T.Group()
    panel.name = side === 1 ? 'Entrance right' : 'Entrance left'
    panel.position.set((side * width) / 2, 0, railZ)
    scene.add(panel)
    panels.push({ side, panel })
    // Batch the moving extrusions in panel space. No moving parts in the baked shadow map.
    const parts = new Map()
    function bar(x, y, z, w, h, d, m) {
      if (!parts.has(m)) parts.set(m, [])
      parts.get(m).push(new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z))
    }
    for (const s of [-1, 1]) {
      bar(s * 0.81, 1.34, 0, 0.074, 2.59, 0.078, frame)
      bar(s * 0.769, 1.34, 0, 0.014, 2.53, 0.029, gasket)
      bar(s * 0.835, 1.34, 0, 0.009, 2.57, 0.081, aluminum)
    }
    // Bright pull rail and brush seal on the meeting edge.
    for (const face of [-1, 1]) bar(-side * 0.79, 1.34, face * 0.043, 0.02, 2.4, 0.01, aluminum)
    bar(-side * 0.848, 1.34, 0, 0.004, 2.56, 0.049, gasket)
    bar(0, 2.585, 0, 1.56, 0.099, 0.078, frame)
    bar(0, 2.528, 0, 1.56, 0.015, 0.029, gasket)
    bar(0, 0.135, 0, 1.69, 0.179, 0.078, frame)
    bar(0, 0.235, 0, 1.56, 0.023, 0.032, gasket)
    bar(0, 0.043, 0, 1.69, 0.021, 0.04, gasket)
    for (const face of [-1, 1]) {
      bar(0, 0.133, face * 0.041, 1.542, 0.12, 0.006, aluminum)
      for (let i = 0; i < 3; i++) bar(0, 0.116 + i * 0.017, face * 0.045, 1.54, 0.004, 0.002, frame)
      const graphic = new T.Mesh(plane, decals[side === face ? 1 : 0])
      graphic.position.set(0, 1.28, face * 0.009)
      graphic.rotation.y = face < 0 ? Math.PI : 0
      graphic.scale.set(1.534, 1.151, 1)
      panel.add(graphic)
    }
    for (const [material, matrices] of parts) {
      const mesh = new T.InstancedMesh(cube, material, matrices.length)
      matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
      mesh.receiveShadow = true
      panel.add(mesh)
    }
    const pane = new T.Mesh(plane, reflection)
    pane.scale.set(1.534, 2.3, 1)
    pane.position.y = 1.385
    pane.receiveShadow = true
    panel.add(pane)

    // Fixed door jambs with rubber seals and stainless wear plates.
    box(side * 1.691, 1.355, 0.101, 0.115, 2.71, 0.284, charcoal)
    box(side * 1.631, 1.355, 0.097, 0.018, 2.69, 0.225, edge)
    box(side * 1.69, 0.23, 0.116, 0.128, 0.41, 0.286, aluminum)
    box(side * 1.703, 1.54, 0.248, 0.019, 2.21, 0.014, steel)
    box(side * 1.627, 1.23, 0.095, 0.016, 0.135, 0.041, edge)
    box(side * 1.617, 1.23, 0.097, 0.005, 0.023, 0.023, led)
  }
  // Recessed microwave detector and service covers on the automatic header.
  for (const side of [-1, 1]) {
    box(0, 2.791, side * 0.286, 0.388, 0.105, 0.076, edge)
    box(0, 2.777, side * 0.326, 0.245, 0.056, 0.013, 0x273e4b)
    box(0.102, 2.784, side * 0.335, 0.016, 0.013, 0.006, led)
    box(side * 1.442, 2.792, 0.286, 0.391, 0.136, 0.02, frame)
    for (let n = -3; n <= 3; n++) box(side * 1.442 + n * 0.04, 2.792, 0.298, 0.016, 0.064, 0.005, edge)
  }
  // Sliding tracks run past the opening so each leaf can park behind the adjacent window.
  box(0, 2.69, railZ, 6.88, 0.129, 0.154, edge)
  box(0, 2.785, -0.116, 6.92, 0.193, 0.213, charcoal)
  box(0, 2.695, -0.228, 6.91, 0.016, 0.012, steel)
  box(0, 2.783, 0.112, 3.526, 0.25, 0.329, charcoal)
  box(0, 2.677, 0.278, 3.5, 0.024, 0.016, steel)
  box(0, 2.649, 0.184, 3.27, 0.012, 0.074, light(0xffedcc))
  box(0, 3.276, 0.032, 3.526, 0.752, 0.416, charcoal)
  const welcome = texture(1536, 288, (c, w, h) => {
    c.fillStyle = '#f36800'
    c.fillRect(0, 0, w, h)
    c.fillStyle = 'white'
    c.font = '700 101px Inter, sans-serif'
    c.fillText('Welcome to', 76, 176, 555)
    wordmark(c, 672, 69, 788)
  })
  form(plane, 0, 3.264, 0.247, 3.424, 0.642, 1, welcome)
  const exit = texture(1536, 288, (c, w, h) => {
    c.fillStyle = '#173b34'
    c.fillRect(0, 0, w, h)
    c.font = '800 137px Inter, sans-serif'
    c.fillStyle = 'white'
    c.fillText('Exit', 746, 188)
    c.lineWidth = 22
    c.strokeStyle = 'white'
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.beginPath()
    c.moveTo(592, 211)
    c.lineTo(592, 77)
    c.moveTo(535, 134)
    c.lineTo(592, 77)
    c.lineTo(649, 134)
    c.stroke()
  })
  form(plane, 0, 3.264, -0.19, 3.424, 0.642, 1, exit, Math.PI)
  for (const face of [-1, 1]) {
    const z = face === 1 ? 0.28 : -0.23
    box(0, 2.778, z, 0.414, 0.103, 0.121, edge)
    box(0, 2.749, z + face * 0.068, 0.323, 0.052, 0.039, 0x233340)
    box(0, 2.788, z + face * 0.064, 0.052, 0.012, 0.009, led)
  }
  // Ribbed walk-off mat with a flush sill and two guide channels.
  box(0, 0.013, -0.478, 3.65, 0.026, 3.11, 0x272c30)
  for (let n = 0; n < 77; n++) box(0, 0.027, 1.042 - n * 0.04, 3.57, 0.005, 0.014, 0x414545)
  for (const s of [-1, 1]) box(s * 1.818, 0.023, -0.478, 0.032, 0.016, 3.11, steel)
  for (const z of [1.075, -2.03]) box(0, 0.023, z, 3.65, 0.016, 0.034, steel)
  box(0, 0.032, railZ, 3.44, 0.012, 0.238, aluminum)
  for (const z of [-0.083, -0.038, 0.038, 0.083]) box(0, 0.039, railZ + z, 3.415, 0.003, 0.01, edge)
  const shutter = new T.Mesh(
    new T.PlaneGeometry(3.45, 2.68),
    texture(1024, 800, (c, w, h) => {
      for (let y = 0; y < h; y += 20) {
        const metal = c.createLinearGradient(0, y, 0, y + 20)
        metal.addColorStop(0, '#545e68')
        metal.addColorStop(0.76, '#353d45')
        metal.addColorStop(1, '#171c22')
        c.fillStyle = metal
        c.fillRect(0, y, w, 20)
      }
      c.fillStyle = '#faf9f5'
      c.fillRect(250, 253, 524, 203)
      c.fillStyle = '#ef6800'
      c.fillRect(250, 253, 524, 10)
      c.textAlign = 'center'
      c.fillStyle = '#222832'
      c.font = '750 58px Inter'
      c.fillText('Closed', 512, 343)
      c.font = '550 35px Inter'
      c.fillText('Every day   07:00 – 23:00', 512, 411)
    }),
  )
  shutter.position.set(0, 1.38, 0.13)
  const dim = new T.MeshBasicMaterial({
    color: 0x0f1c2a,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
  })
  const shades = new T.Group()
  for (const side of [-1, 1]) {
    const pane = new T.Mesh(new T.PlaneGeometry(7.28, 3.54), dim)
    pane.position.set(5.42 * side, 1.96, 0.084)
    pane.renderOrder = 3
    shades.add(pane)
  }
  shades.visible = false
  scene.add(shades)
  shutter.visible = false
  scene.add(shutter)
  return function update(dt, p, trolley, people, trading) {
    const started = drive.step(dt, p, trolley, people, trading)
    shutter.visible = shades.visible = drive.locked
    led.color.setHex(drive.opening ? 0x58ed99 : 0xf8a130)
    for (const { side, panel } of panels) panel.position.x = side * (width / 2 + drive.gap)
    return started
  }
}
