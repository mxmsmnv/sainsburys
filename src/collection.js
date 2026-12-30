// Customer and colleague displays share the same order number, receipt and scan state.
import * as T from 'three'

export function deskScreens({ texture, plane, form, box }, x, collection) {
  const surface = texture(480, 266, (c, w, h) => {
    c.fillStyle = '#fffcf4'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#552039'
    c.fillRect(0, 0, w, 56)
    c.font = '700 29px Inter, sans-serif'
    c.fillStyle = 'white'
    c.fillText(collection ? 'Click & Collect' : 'Help & returns', 18, 38)
    c.font = '700 25px Inter, sans-serif'
    const rows = collection
      ? ['Order  01852', 'Location  B12', 'Check collection code']
      : ['Item lookup', 'Find receipt', 'Return to card']
    rows.forEach((label, i) => {
      c.fillStyle = i === 2 ? '#f9d6ad' : '#ede8e4'
      c.fillRect(15, 69 + i * 62, w - 30, 52)
      c.fillStyle = '#332930'
      c.fillText(label, 30, 104 + i * 62)
      c.fillText('›', 426, 104 + i * 62)
    })
  })
  form(plane, x, 1.396, -2.882, 0.46, 0.256, 1, surface, Math.PI)
  const reader = texture(256, 210, (c, w, h) => {
    c.fillStyle = '#fcfcfb'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#54203b'
    c.fillRect(0, 0, w, 52)
    c.fillStyle = '#fff'
    c.font = 'bold 27px Inter, sans-serif'
    c.textAlign = 'center'
    c.fillText('Sainsbury’s', 128, 36)
    c.strokeStyle = '#144638'
    c.lineWidth = 6
    c.lineCap = 'round'
    for (let i = 0; i < 4; i++) {
      c.beginPath()
      c.arc(100, 108, 15 + i * 15, -0.76, 0.76)
      c.stroke()
    }
    c.fillStyle = '#144638'
    c.font = 'bold 26px Inter, sans-serif'
    c.fillText('Tap or insert', 128, 185)
  })
  form(plane, x - 0.275, 1.298, -2.453, 0.103, 0.085, 1, reader, 0, 0, -0.4)
  const keymat = texture(240, 195, (c, w, h) => {
    c.fillStyle = '#17171d'
    c.fillRect(0, 0, w, h)
    c.textAlign = 'center'
    c.font = 'bold 30px Inter, sans-serif'
    ;['1', '2', '3', '4', '5', '6', '7', '8', '9', '×', '0', '✓'].forEach((n, i) => {
      const u = (i % 3) * 80,
        v = Math.floor(i / 3) * 49
      c.fillStyle = i === 9 ? '#b71925' : i === 11 ? '#027245' : '#47474b'
      c.fillRect(u + 3, v + 2, 74, 44)
      c.fillStyle = 'white'
      c.fillText(n, u + 40, v + 35)
    })
  })
  form(plane, x - 0.275, 1.212, -2.416, 0.103, 0.09, 1, keymat, 0, 0, -0.4)
  box(x - 0.275, 1.155, -2.399, 0.089, 0.007, 0.015, 0x161317)
  for (let k = 0; k < 15; k++) box(x - 0.169 + 0.024 * k, 1.289, -2.816, 0.01, 0.03, 0.008, 0x111116)
  for (let k = 0; k < 6; k++)
    box(x + 0.355, 1.308 - 0.009 * k, -2.935, 0.073 + 0.019 * Math.sin(k), 0.002, 0.002, 0x454343)
}

export function labelParcel(parcel, texture) {
  const label = texture(256, 256, (c, w, h) => {
    c.fillStyle = '#fffbf1'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#1c171a'
    c.font = 'bold 35px Inter, sans-serif'
    c.fillText('B12', 12, 40)
    c.font = 'bold 20px Inter, sans-serif'
    c.fillText('COLLECTION', 99, 39)
    c.fillRect(10, 55, 235, 4)
    c.font = 'bold 24px Inter, sans-serif'
    c.fillText('KNIGHTSBRIDGE', 12, 90)
    for (let x = 13; x < 238; x += 7) c.fillRect(x, 108, 2 + (x % 5), 94)
    c.font = 'bold 24px Inter, sans-serif'
    c.fillText('KNG 14 / 01852', 16, 233)
  })
  const print = new T.Mesh(new T.PlaneGeometry(0.109, 0.12), label)
  print.position.set(0.086, 0.097, 0)
  print.rotation.x = -Math.PI / 2
  parcel.add(print)
  const tape = new T.Mesh(
    new T.BoxGeometry(0.329, 0.019, 0.259),
    new T.MeshStandardMaterial({ color: 0x966438 }),
  )
  tape.position.y = 0.056
  parcel.add(tape)
}

// Each visitor approaches the desk, presents a query and steps out to
// the side. They use separate lanes while the next visitor moves up.
export function serviceVisitors(guest, next, space, scene, texture) {
  const actors = [guest, next]
  const point = (x, z) => new T.Vector3(x, 0, z)
  const route = new T.CatmullRomCurve3([
    point(-9.08, -1.78),
    point(-8.47, -1.63),
    point(-8.13, -1.04),
    point(-8.69, -0.81),
    point(-9.66, -0.81),
    point(-10.04, -1.12),
    point(-9.83, -1.59),
    point(-9.08, -1.78),
  ])
  const pause = 6.8,
    duration = 11,
    distance = route.getLength()
  const periods = actors.map((actor, i) => ({ actor, offset: i * duration }))
  const messages = [
    'Can I collect my order?',
    'May I see your code?',
    'Where can I return this?',
    'At the next desk, please.',
  ]
  const bubbles = messages.map((msg, i) => {
    const material = texture(512, 92, (c, w, h) => {
      c.fillStyle = i % 2 ? '#552039' : '#fff9ec'
      c.beginPath()
      c.roundRect(0, 0, w, h - 16, 20)
      c.fill()
      c.beginPath()
      c.moveTo(205, h - 17)
      c.lineTo(226, h)
      c.lineTo(247, h - 17)
      c.fill()
      c.font = 'bold 33px Inter, sans-serif'
      c.textAlign = 'center'
      c.fillStyle = i % 2 ? '#fff' : '#392333'
      c.fillText(msg, w / 2, 51, w - 26)
    })
    const sprite = new T.Sprite(new T.SpriteMaterial({ map: material.map, depthWrite: false }))
    sprite.scale.set(1.24, 0.224, 1)
    sprite.position.set(-9.065, i % 2 ? 2.111 : 1.992, i % 2 ? -3.34 : -1.725)
    sprite.visible = false
    scene.add(sprite)
    return sprite
  })
  let time = 0
  function sample(t) {
    const phase = t % (duration * 2)
    const progress =
      phase <= pause
        ? 0
        : phase < duration
          ? ((phase - pause) / (duration - pause)) * 0.57
          : phase < duration + pause
            ? 0.57
            : 0.57 + (0.43 * (phase - duration - pause)) / (duration - pause)
    return { phase, pos: route.getPointAt(progress), progress }
  }
  return (dt, p, open, active) => {
    for (const bubble of bubbles) bubble.visible = false
    if (!active) return
    const canMove = periods.every(({ offset }) => {
      const { pos } = sample(time + dt + offset)
      return (
        Math.hypot(pos.x - p.x, pos.z - p.z) > 0.605 &&
        !space.moving.some((body) => Math.hypot(body.x - pos.x, body.z - pos.z) < body.r + 0.3 && !body.queue)
      )
    })
    if (canMove) time += dt
    const phase = time % duration
    for (const { actor, offset } of periods) {
      const { pos, progress, phase: local } = sample(time + offset)
      const heading = route.getTangentAt(progress)
      const front = local < pause
      const walking = canMove && phase > pause
      const yaw = walking ? Math.atan2(-heading.x, -heading.z) : front ? 0 : -0.45
      const delta = yaw - actor.root.rotation.y
      actor.root.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 9)
      actor.root.position.copy(pos)
      if (!open) space.moving.push({ x: pos.x, z: pos.z, r: 0.294, queue: true })
      actor.pose(
        dt,
        progress * distance,
        walking ? 1 : 0,
        front ? 0.09 * Math.sin(time * 3) : 0.24 * Math.sin(time),
      )
      if (front) {
        const raise = T.MathUtils.smoothstep(phase, 0.4, 1.1) - T.MathUtils.smoothstep(phase, 4, 5.3)
        actor.arm(-1, actor.world(-0.215, 0.885 + 0.353 * raise, -0.159 - 0.393 * raise))
        actor.bones.head.rotateX(0.08 * Math.sin(phase * 5))
      }
    }
    if (!open && Math.hypot(p.x + 9, p.z + 2) < 4.3 && phase > 0.75 && phase < 4.7)
      bubbles[(time % (2 * duration) >= duration ? 2 : 0) + (phase > 2.62 ? 1 : 0)].visible = true
    return { phase, collection: time % (duration * 2) < duration, canMove }
  }
}
