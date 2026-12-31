import * as T from 'three'
import { soften } from './interior.js'
import { bevelBox } from './shapes.js'

// A panelled door that slides into the wall beside it. It takes no floor space and never
// closes on someone standing in the opening.
export function pocketDoor(kit, x, z, name, across, y = 0) {
  const { scene, walls, action, motions, passages, brass } = kit
  const door = new T.Group()
  scene.add(door)
  // Six moulded panels in a painted frame, with a turned knob and a finger plate.
  const part = (shape, x, y, z, w, h, d, m) => {
    const mesh = new T.Mesh(shape, m)
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    mesh.castShadow = mesh.receiveShadow = true
    door.add(mesh)
  }
  kit.block ??= bevelBox()
  kit.ball ??= new T.SphereGeometry(0.5, 24, 16)
  kit.frame ??= soften(new T.MeshStandardMaterial({ color: 0x2c4a41, roughness: 0.38, envMapIntensity: 1.2 }))
  kit.inset ??= soften(new T.MeshStandardMaterial({ color: 0x35564b, roughness: 0.42, envMapIntensity: 1.2 }))
  part(kit.block, 0, 1.14, 0, 0.056, 2.28, 1.006, kit.frame)
  for (const sign of [-1, 1]) {
    for (const v of [-0.232, 0.232])
      for (const [h, tall] of [[0.5, 0.62], [1.32, 0.76], [1.965, 0.33]]) {
        part(kit.block, sign * 0.029, h, v, 0.018, tall, 0.386, kit.inset)
        part(kit.block, sign * 0.034, h, v, 0.018, tall - 0.045, 0.341, kit.frame)
        part(kit.block, sign * 0.038, h, v, 0.018, tall - 0.12, 0.266, kit.inset)
      }
    part(kit.block, sign * 0.033, 1.06, 0.452, 0.012, 0.24, 0.052, brass)
    part(kit.ball, sign * 0.062, 1.03, 0.452, 0.05, 0.056, 0.056, brass)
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
