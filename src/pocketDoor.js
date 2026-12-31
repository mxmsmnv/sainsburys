import * as T from 'three'

// A panelled door that slides into the wall beside it. It takes no floor space and never
// closes on someone standing in the opening.
export function pocketDoor({ scene, walls, panel, action, motions, passages, walnut, brass, green }, x, z, name, across, y = 0) {
  const door = new T.Group()
  scene.add(door)
  panel(door, 0, 1.14, 0, 0.07, 2.28, 1.006, walnut)
  for (const sign of [-1, 1]) {
    for (const h of [0.6, 1.69]) panel(door, sign * 0.038, h, 0, 0.016, 0.944, 0.81, green)
    panel(door, sign * 0.057, 1.08, 0.383, 0.022, 0.227, 0.042, brass)
  }
  if (across) door.rotation.y = Math.PI / 2
  const wall = { x, z, w: across ? 1.01 : 0.09, d: across ? 0.09 : 1.01 }
  walls.push(wall)
  let open = across,
    amount = Number(open)
  const position = () => {
    door.position.set(across ? x + Math.sign(x) * amount * 1.038 : x, y, across ? z : z - amount * 1.038)
    wall.x = door.position.x
    wall.z = door.position.z
  }
  position()
  passages.push(() => {
    open = true
    amount = 1
    position()
  })
  const inOpening = (p) => Math.abs(p.x - x) <= wall.w / 2 + 0.34 && Math.abs(p.z - z) <= wall.d / 2 + 0.34
  motions.push((dt, player) => {
    // Reopen if the player steps through while the door is sliding shut.
    if (!open && amount > 0.01 && inOpening(player)) open = true
    amount = T.MathUtils.damp(amount, Number(open), 11, dt)
    position()
  })
  action(
    x,
    z,
    name,
    () => (open ? 'Close door' : 'Open door'),
    () => {
      open = !open
    },
    1.42,
    (p) => !open || !inOpening(p),
  )
}
