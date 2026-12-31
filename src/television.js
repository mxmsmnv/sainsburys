import { keep } from './release.js'
import * as T from 'three'
import { looseShape } from './greengrocer.js'
import { mobile } from './mobile.js'

const W = 768,
  H = 432,
  tau = Math.PI * 2
const font = 'Inter, sans-serif'

// Four programmes. Three are drawn on a canvas, the cookery show is a small lit set.
export function television(scene, x, y, z) {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')
  const picture = keep(new T.CanvasTexture(canvas))
  picture.colorSpace = T.SRGBColorSpace
  picture.generateMipmaps = false
  picture.minFilter = T.LinearFilter
  const screen = new T.Mesh(new T.PlaneGeometry(1.844, 1.035), new T.MeshBasicMaterial({ map: picture }))
  screen.position.set(x, y, z)
  scene.add(screen)
  // Titles for the cookery show lie just in front of its picture.
  const titles = new T.Mesh(
    screen.geometry,
    new T.MeshBasicMaterial({ map: picture, transparent: true, depthWrite: false }),
  )
  titles.position.set(x, y, z + 0.002)
  titles.visible = false
  scene.add(titles)

  const text = (value, u, v, size, colour = '#fff', weight = 700, align = 'left') => {
    c.fillStyle = colour
    c.font = weight + ' ' + size + 'px ' + font
    c.textAlign = align
    c.fillText(value, u, v)
  }
  const block = (u, v, w, h, colour) => {
    c.fillStyle = colour
    c.fillRect(u, v, w, h)
  }

  // ---- Football, seen from the main stand
  const pitch = (u, v) => {
    const k = 0.62 + 0.38 * v
    return [W / 2 + (u - 0.5) * W * 1.16 * k, 128 + v * 268, k]
  }
  const squad = Array.from({ length: 22 }, (_, i) => {
    const team = i < 11 ? 0 : 1,
      n = i % 11
    const home = n === 0 ? [0.03, 0.5] : [0.16 + 0.12 * Math.floor((n - 1) / 4), 0.16 + 0.225 * ((n - 1) % 4)]
    return { team, u: team ? 1 - home[0] : home[0], v: home[1], home, phase: i * 1.7 }
  })
  const ball = { u: 0.5, v: 0.5, from: [0.5, 0.5], to: [0.5, 0.5], time: 1, length: 1, owner: 5 }
  let goals = [1, 1]
  function football(t, dt) {
    ball.time += dt
    if (ball.time >= ball.length + 0.55) {
      const mates = squad.filter((p) => p.team === squad[ball.owner].team && p !== squad[ball.owner] && p.home[0] > 0.1)
      const forward = squad[ball.owner].team ? -1 : 1
      const near = mates
        .map((p) => [p, Math.hypot(p.u - ball.u, p.v - ball.v) - 0.2 * forward * (p.u - ball.u) + Math.random() * 0.4])
        .sort((a, b) => a[1] - b[1])
      const next = Math.random() < 0.2 ? squad[Math.floor(Math.random() * 20) + 1] : near[0][0]
      ball.owner = squad.indexOf(next)
      ball.from = [ball.u, ball.v]
      ball.to = [next.u, next.v]
      ball.time = 0
      ball.length = 0.45 + 1.3 * Math.hypot(next.u - ball.u, next.v - ball.v)
    }
    const k = Math.min(1, ball.time / ball.length)
    ball.u = T.MathUtils.lerp(ball.from[0], squad[ball.owner].u, k)
    ball.v = T.MathUtils.lerp(ball.from[1], squad[ball.owner].v, k)
    const lift = Math.sin(k * Math.PI) * 26 * ball.length
    // Crowd, boards and mown grass
    block(0, 0, W, 104, '#26303c')
    for (let i = 0; i < 640; i++) {
      const r = Math.abs(Math.sin(i * 91.7) * 9999) % 1
      block(
        (i * 37.7) % W,
        8 + ((i * 13) % 88) + 1.4 * Math.sin(t * 5 + i),
        4,
        5,
        ['#c2483f', '#e7ddd0', '#5272a0', '#caa384', '#3a4555'][Math.floor(r * 5)],
      )
    }
    block(0, 102, W, 24, '#f7f4ee')
    for (let i = -1; i < 5; i++)
      text(i % 2 ? 'KNIGHTSBRIDGE FC' : 'FRESH EVERY DAY', i * 230 + ((t * 22) % 460) - 230, 121, 17, i % 2 ? '#7d2b54' : '#ea5b0c', 800)
    for (let i = 0; i < 12; i++) {
      const a = pitch(i / 12, -0.02),
        b = pitch((i + 1) / 12, -0.02),
        d = pitch((i + 1) / 12, 1.2),
        e = pitch(i / 12, 1.2)
      c.fillStyle = i % 2 ? '#3f8a3d' : '#4a9845'
      c.beginPath()
      for (const q of [a, b, d, e]) c.lineTo(i === 0 && (q === a || q === e) ? 0 : i === 11 && (q === b || q === d) ? W : q[0], q[1])
      c.fill()
    }
    c.strokeStyle = '#ffffffc0'
    c.lineWidth = 2
    const line = (...points) => {
      c.beginPath()
      for (const p of points) c.lineTo(...pitch(...p).slice(0, 2))
      c.stroke()
    }
    line([0, 0], [1, 0], [1, 1], [0, 1], [0, 0])
    line([0.5, 0], [0.5, 1])
    line([0, 0.22], [0.15, 0.22], [0.15, 0.78], [0, 0.78])
    line([1, 0.22], [0.85, 0.22], [0.85, 0.78], [1, 0.78])
    c.beginPath()
    c.ellipse(W / 2, pitch(0.5, 0.5)[1], 66, 40, 0, 0, tau)
    c.stroke()
    // Teams shift with the ball. The nearest opponent closes it down.
    const press = squad
      .filter((p) => p.team !== squad[ball.owner].team && p.home[0] > 0.1)
      .sort((a, b) => Math.hypot(a.u - ball.u, a.v - ball.v) - Math.hypot(b.u - ball.u, b.v - ball.v))[0]
    for (const p of [...squad].sort((a, b) => a.v - b.v)) {
      const side = p.team ? 1 - p.home[0] : p.home[0]
      const keeper = p.home[0] < 0.1
      let u = side + (keeper ? 0 : (ball.u - 0.5) * 0.55 + 0.02 * Math.sin(t * 0.7 + p.phase))
      let v = p.home[1] + (ball.v - 0.5) * (keeper ? 0.16 : 0.3) + 0.025 * Math.cos(t * 0.6 + p.phase)
      if (p === press) [u, v] = [ball.u + 0.012, ball.v + 0.02]
      const du = u - p.u,
        dv = v - p.v,
        gap = Math.hypot(du, dv),
        step = Math.min(gap, 0.13 * dt)
      if (gap > 0.004) {
        p.u += (du / gap) * step
        p.v += (dv / gap) * step
      }
      const [X, Y, s] = pitch(p.u, p.v)
      const run = gap > 0.01 ? Math.sin(t * 11 + p.phase) : 0
      c.fillStyle = '#0004'
      c.beginPath()
      c.ellipse(X + 5, Y, 9 * s, 3 * s, 0, 0, tau)
      c.fill()
      c.lineCap = 'round'
      const limb = (x1, y1, x2, y2, w, colour) => {
        c.strokeStyle = colour
        c.lineWidth = w * s
        c.beginPath()
        c.moveTo(X + x1 * s, Y - y1 * s)
        c.lineTo(X + x2 * s, Y - y2 * s)
        c.stroke()
      }
      const shirt = keeper ? '#e9d43c' : p.team ? '#f5f6f8' : '#b5202c'
      limb(-1, 13, -1 + run * 5, 0, 3, p.team ? '#20305e' : '#f1ece4')
      limb(1, 13, 1 - run * 5, 0, 3, p.team ? '#20305e' : '#f1ece4')
      limb(0, 26, 0, 15, 8.5, shirt)
      limb(-4, 25, -5 - run * 4, 16, 2.6, shirt)
      limb(4, 25, 5 + run * 4, 16, 2.6, shirt)
      c.fillStyle = ['#d5a07a', '#8a5a3c', '#e4b592'][Math.floor(p.phase) % 3]
      c.beginPath()
      c.arc(X, Y - 33 * s, 3.8 * s, 0, tau)
      c.fill()
    }
    const [bx, by, bs] = pitch(ball.u, ball.v)
    c.fillStyle = '#0004'
    c.beginPath()
    c.ellipse(bx + 8, by + 1, 4, 2, 0, 0, tau)
    c.fill()
    c.fillStyle = '#fff'
    c.beginPath()
    c.arc(bx + 8, by - 3 - lift, 3.7 * bs, 0, tau)
    c.fill()
    block(26, 22, 250, 34, '#121c2ee8')
    block(26, 22, 6, 34, '#b5202c')
    text('KNI', 44, 46, 20)
    text(goals[0] + ' – ' + goals[1], 128, 46, 21, '#ffe05e', 800, 'center')
    text('CHE', 168, 46, 20)
    const clock = 67 * 60 + Math.floor(t)
    text(String(Math.floor(clock / 60) % 90).padStart(2, '0') + ':' + String(clock % 60).padStart(2, '0'), 226, 46, 17, '#cdd6e4')
    text('LIVE', W - 72, 46, 19, '#ff5b4d', 800)
  }

  // ---- Evening news with a ticker
  const stories = [
    ['Knightsbridge gardens reopen', 'Families return to Lennox Gardens after replanting'],
    ['Bakers up before dawn', 'Queues outside Sloane Street for the first sourdough'],
    ['More buses on Brompton Road', 'New timetable adds a bus every six minutes'],
  ]
  function news(t) {
    const g = c.createLinearGradient(0, 0, W, H)
    g.addColorStop(0, '#0d2242')
    g.addColorStop(1, '#5d1732')
    c.fillStyle = g
    c.fillRect(0, 0, W, H)
    // Skyline screen behind the desk
    c.save()
    c.beginPath()
    c.roundRect(300, 34, 440, 236, 6)
    c.clip()
    const dusk = c.createLinearGradient(0, 34, 0, 270)
    dusk.addColorStop(0, '#2c4778')
    dusk.addColorStop(1, '#f1a36a')
    c.fillStyle = dusk
    c.fillRect(300, 34, 440, 236)
    for (let layer = 0; layer < 2; layer++)
      for (let i = 0; i < 34; i++) {
        const h = 30 + Math.abs(Math.sin(i * 7.3 + layer * 3)) * (90 - layer * 26)
        const u = 290 + ((i * 22 - t * (4 + layer * 5)) % 748 + 748) % 748 - 150
        block(u, 270 - h, 21, h, layer ? '#16253e' : '#38456a')
        if (layer) for (let w = 0; w < h - 14; w += 11) if ((i * 5 + w) % 3) block(u + 5 + (w % 2) * 6, 270 - h + 7 + w, 4, 5, '#ffd98f')
      }
    c.restore()
    // Presenter
    const nod = Math.sin(t * 1.9) * 2,
      talk = Math.abs(Math.sin(t * 9) * Math.sin(t * 2.3))
    c.fillStyle = '#26324e'
    c.beginPath()
    c.moveTo(78, 330)
    c.quadraticCurveTo(88, 226, 146, 216)
    c.lineTo(196, 216)
    c.quadraticCurveTo(254, 226, 264, 330)
    c.fill()
    c.fillStyle = '#f5f1ec'
    c.beginPath()
    c.moveTo(150, 215)
    c.lineTo(171, 275)
    c.lineTo(192, 215)
    c.fill()
    c.fillStyle = '#b47b58'
    c.fillRect(156, 188, 30, 36)
    c.beginPath()
    c.moveTo(152, 214)
    c.lineTo(171, 238)
    c.lineTo(190, 214)
    c.fill()
    c.fillStyle = '#2b1a14'
    c.beginPath()
    c.ellipse(171, 146 + nod, 47, 54, 0, 0, tau)
    c.fill()
    c.fillRect(125, 146 + nod, 20, 58)
    c.fillRect(197, 146 + nod, 20, 58)
    c.fillStyle = '#c68c67'
    c.beginPath()
    c.ellipse(171, 156 + nod, 33, 43, 0, 0, tau)
    c.fill()
    c.fillStyle = '#2b1a14'
    c.beginPath()
    c.ellipse(166, 117 + nod, 36, 17, -0.2, 0, tau)
    c.fill()
    const blink = t % 3.7 < 0.13 ? 0.6 : 4
    for (const s of [-1, 1]) {
      c.fillStyle = '#fff'
      c.beginPath()
      c.ellipse(171 + s * 13, 151 + nod, 5.6, blink, 0, 0, tau)
      c.fill()
      c.fillStyle = '#342017'
      c.beginPath()
      c.ellipse(171 + s * 13, 151 + nod, 2.6, Math.min(blink, 2.7), 0, 0, tau)
      c.fill()
      c.fillRect(171 + s * 13 - 7, 141 + nod, 14, 2.4)
    }
    c.fillStyle = '#8d3340'
    c.beginPath()
    c.ellipse(171, 178 + nod, 9, 2 + 4 * talk, 0, 0, tau)
    c.fill()
    block(0, 304, W, 34, '#8f1f35')
    const story = stories[Math.floor(t / 9) % stories.length]
    block(0, 322, W, 66, '#f6f3ee')
    block(0, 322, 14, 66, '#c8102e')
    text(story[0], 32, 352, 27, '#1a1d28', 800)
    text(story[1], 32, 377, 18, '#4b4e5b', 500)
    block(0, 388, W, 44, '#141926')
    const ticker = 'Weather: dry and bright, 14°C   •   Tube: good service on the Piccadilly line   •   Milk £1.45 at the corner shop   •   '
    c.font = '600 20px ' + font
    const span = c.measureText(ticker).width
    for (let u = -((t * 70) % span); u < W; u += span) text(ticker, u, 417, 20, '#fff', 600)
    block(W - 118, 388, 118, 44, '#c8102e')
    text('NEWS', W - 59, 417, 22, '#fff', 800, 'center')
  }

  // ---- A quiet river film: hills, sun on water and geese
  function nature(t) {
    const sky = c.createLinearGradient(0, 0, 0, 250)
    sky.addColorStop(0, '#5a7fb4')
    sky.addColorStop(0.7, '#f3b98a')
    sky.addColorStop(1, '#ffe2ae')
    c.fillStyle = sky
    c.fillRect(0, 0, W, 252)
    const glow = c.createRadialGradient(540, 190, 6, 540, 190, 150)
    glow.addColorStop(0, '#fffbe2')
    glow.addColorStop(0.16, '#ffeab4')
    glow.addColorStop(1, '#ffdf9a00')
    c.fillStyle = glow
    c.fillRect(0, 0, W, 252)
    for (let k = 0; k < 4; k++) {
      c.fillStyle = ['#8f8fa8', '#6d7a8c', '#4b6660', '#2e4a3b'][k]
      c.beginPath()
      c.moveTo(0, 256)
      for (let u = 0; u <= W; u += 6) {
        const s = u + t * (3 + k * 4)
        c.lineTo(u, 170 + k * 21 - 30 * Math.sin(s * 0.007 + k * 2) - 11 * Math.sin(s * 0.021 + k) - (k === 3 ? Math.abs(6 * Math.sin(s * 0.4)) : 0))
      }
      c.lineTo(W, 256)
      c.fill()
    }
    const river = c.createLinearGradient(0, 250, 0, H)
    river.addColorStop(0, '#e6ae82')
    river.addColorStop(0.35, '#7e88a3')
    river.addColorStop(1, '#2f4b6b')
    c.fillStyle = river
    c.fillRect(0, 250, W, H - 250)
    for (let i = 0; i < 170; i++) {
      const v = (i * 0.618) % 1,
        y = 252 + v * v * 180
      const near = Math.abs(((i * 97) % W) - 540) < 110
      const u = ((i * 97 + t * (6 + 26 * v)) % (W + 80)) - 40
      c.globalAlpha = (near ? 0.5 : 0.2) * (0.5 + 0.5 * Math.sin(t * 2.1 + i))
      block(u, y, 14 + 48 * v, 1 + 2.4 * v, near ? '#fff0c4' : '#c9d6e8')
    }
    c.globalAlpha = 1
    c.strokeStyle = '#29303c'
    c.lineWidth = 2.6
    c.lineCap = 'round'
    for (let i = 0; i < 9; i++) {
      const s = i % 2 ? 1 : -1,
        n = Math.ceil(i / 2)
      const u = ((t * 24) % (W + 260)) - 60 - n * 26,
        v = 88 + s * n * 12 + 5 * Math.sin(t + i)
      const flap = Math.sin(t * 7 + i * 0.8) * 8
      c.beginPath()
      c.moveTo(u - 11, v - flap)
      c.quadraticCurveTo(u - 4, v - 3, u, v)
      c.quadraticCurveTo(u + 4, v - 3, u + 11, v - flap)
      c.stroke()
    }
    if (t % 24 < 8) {
      text('Wild Rivers', 36, H - 58, 38, '#fff', 800)
      text('The long flight south', 38, H - 30, 20, '#ffffffd0', 500)
    }
  }

  // ---- Cookery: real loaves and fruit on a turning table
  let set
  function kitchen() {
    const stage = new T.Scene()
    stage.background = new T.Color(0x6b4a35)
    const eye = new T.PerspectiveCamera(30, W / H, 0.05, 12)
    const oak = new T.MeshStandardMaterial({ color: 0x9a653b, roughness: 0.55 })
    const board = new T.Mesh(new T.CylinderGeometry(0.42, 0.43, 0.035, 56), oak)
    board.position.y = -0.018
    const desk = new T.Mesh(new T.BoxGeometry(6, 0.06, 3), new T.MeshStandardMaterial({ color: 0xe9e2d6, roughness: 0.35 }))
    desk.position.y = -0.066
    const wall = new T.Mesh(new T.PlaneGeometry(9, 4), new T.MeshStandardMaterial({ color: 0x8a5d43, roughness: 0.9 }))
    wall.position.set(0, 1, -1.8)
    const table = new T.Group()
    table.add(board)
    const item = (name, w, h, d, u, v, spin, y = 0) => {
      const { geometry, material } = looseShape(name)
      const m = new T.Mesh(geometry, material)
      m.scale.set(w, h, d)
      m.position.set(u, y + h / 2, v)
      m.rotation.y = spin
      table.add(m)
    }
    item('crusty', 0.29, 0.12, 0.19, -0.07, -0.05, 0.4)
    item('baguette', 0.46, 0.08, 0.1, 0.05, 0.19, 0.2)
    item('croissant', 0.18, 0.07, 0.09, 0.22, -0.02, 1.2)
    item('croissant', 0.18, 0.07, 0.09, 0.27, -0.14, 0.3)
    item('tomato', 0.07, 0.062, 0.07, -0.26, 0.13, 0)
    item('tomato', 0.07, 0.062, 0.07, -0.2, 0.19, 2)
    item('pepper', 0.09, 0.1, 0.09, -0.3, 0, 1)
    item('lemon', 0.085, 0.06, 0.06, 0.05, -0.27, 1)
    item('apple', 0.078, 0.073, 0.078, -0.1, -0.3, 1)
    item('apple', 0.078, 0.073, 0.078, 0.14, -0.31, 3)
    const key = new T.DirectionalLight(0xffe3bd, 3.4)
    key.position.set(-1.5, 2, 1.6)
    const rim = new T.DirectionalLight(0xa9c8ff, 1.6)
    rim.position.set(2, 1, -1.5)
    stage.add(desk, wall, table, new T.HemisphereLight(0xfff2e0, 0x9a7a5e, 1.3), key, rim)
    // Warm, soft lights out of focus behind the table.
    for (let i = 0; i < 9; i++) {
      const lamp = new T.Mesh(
        new T.CircleGeometry(0.05 + 0.04 * (i % 3), 20),
        new T.MeshBasicMaterial({ color: 0xffcf8a, transparent: true, opacity: 0.35 }),
      )
      lamp.position.set((i - 4) * 0.37, 0.42 + 0.16 * Math.sin(i * 2.2), -1.5)
      stage.add(lamp)
    }
    const film = new T.WebGLRenderTarget(mobile ? 384 : W, mobile ? 216 : H, { samples: mobile ? 0 : 4 })
    const surface = new T.MeshBasicMaterial({ map: film.texture })
    return { stage, eye, table, film, surface }
  }
  const drawn = screen.material
  let time = 0,
    channel = 0,
    due = 0,
    shot = -1,
    on = true
  screen.onBeforeRender = (renderer, world) => {
    if (channel !== 2 || !set || world === set.stage || shot === time) return
    shot = time
    const target = renderer.getRenderTarget(),
      shadows = renderer.shadowMap.autoUpdate
    renderer.shadowMap.autoUpdate = false
    set.table.rotation.y = time * 0.28
    const swing = Math.sin(time * 0.17)
    set.eye.position.set(swing * 0.5, 0.42 + 0.12 * Math.cos(time * 0.13), 1.36 - 0.2 * swing)
    set.eye.lookAt(0, 0.05, 0)
    renderer.setRenderTarget(set.film)
    renderer.clear()
    renderer.render(set.stage, set.eye)
    renderer.setRenderTarget(target)
    renderer.shadowMap.autoUpdate = shadows
  }
  function cookery(t) {
    c.clearRect(0, 0, W, H)
    const steps = ['Sourdough, baked slowly', 'Let the loaf rest for an hour', 'Serve with ripe tomatoes']
    c.fillStyle = '#1b120ec8'
    c.beginPath()
    c.roundRect(34, H - 96, 420, 62, 8)
    c.fill()
    text('The Morning Bake', 54, H - 67, 24, '#ffd79a', 800)
    text(steps[Math.floor(t / 7) % 3], 54, H - 45, 17, '#fff', 500)
  }
  const programmes = [news, football, cookery, nature]
  const names = ['News', 'Football', 'The Morning Bake', 'Wild Rivers']
  function draw(dt) {
    c.textBaseline = 'alphabetic'
    programmes[channel](time, dt)
    if (time < 2.4) {
      c.fillStyle = '#10131ad0'
      c.beginPath()
      c.roundRect(W - 268, 74, 240, 44, 8)
      c.fill()
      text(channel + 1 + '   ' + names[channel], W - 250, 103, 21, '#fff', 700)
    }
    picture.needsUpdate = true
  }
  function tune(next) {
    channel = next
    time = 0
    shot = -1
    if (channel === 2) set ??= kitchen()
    screen.material = channel === 2 ? set.surface : drawn
    titles.visible = on && channel === 2
    draw(0)
  }
  tune(0)
  return {
    get on() {
      return on
    },
    get channel() {
      return on ? channel : null
    },
    get next() {
      return names[channel + 1]
    },
    // News, football, cookery, nature, then off.
    press() {
      if (!on) {
        on = screen.visible = true
        tune(0)
      } else if (channel === names.length - 1) on = screen.visible = titles.visible = false
      else tune(channel + 1)
    },
    update(dt, player) {
      if (!on || !player || Math.hypot(player.x - x, player.z - z) > 7) return
      time += dt
      due -= dt
      if (due > 0) return
      const step = mobile ? 1 / 12 : 1 / 24
      due = step
      draw(step)
    },
  }
}
