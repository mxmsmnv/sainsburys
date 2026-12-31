import { inCourt } from './courtBounds.js'
import { inYard } from './carPark.js'

// Distances are in metres in the horizontal plane. Route searches use only
// persistent obstacles. A pedestrian crossing an aisle can leave it again.
export const radius = 0.29
export function touches(p, x, z, r) {
  return (p.x - x) ** 2 + (p.z - z) ** 2 < (r + radius) ** 2
}
export class WalkingSpace {
  fixed = []
  moving = []
  constructor(walls, blocked = () => false) {
    this.blocked = blocked
    this.walls = walls
  }
  post = (x, z, r) => {
    this.fixed.push({ x, z, r })
  }
  #clear(list, x, z) {
    for (const body of list) if (touches(body, x, z, body.r)) return false
    return true
  }
  open = (x, z) => {
    if (z <= -41.5 || z >= 130) return false
    if (z >= 114.23 && Math.abs(x + 7) >= (z < 115.5 ? 2.25 : 9)) return false
    if (z < 0.42 ? Math.abs(x) >= 11.45 : z < 13.8 ? x <= -13.45 || x >= 15.7 :
      z > 55 && z < 113 ? x <= -83 || (x >= 93 && !inCourt(x, z)) : x <= -41.6 || (x >= 26.5 && !inYard(x, z))) return false
    for (const b of this.walls)
      if (Math.abs(x - b.x) < b.w / 2 + radius && Math.abs(z - b.z) < b.d / 2 + radius) return false
    return this.#clear(this.fixed, x, z)
  }
  available = (x, z) => {
    return this.open(x, z) && !this.blocked(x, z) && this.#clear(this.moving, x, z)
  }
  move(p, dx, dz) {
    // Bound the step even when travelling diagonally at a low frame rate.
    const n = Math.ceil(Math.hypot(dx, dz) / 0.045)
    if (!n) return
    const u = dx / n,
      v = dz / n
    for (let i = 0; i < n; i++) {
      const x = p.x + u,
        z = p.z + v
      if (this.available(x, z)) {
        p.x = x
        p.z = z
        continue
      }
      // Preserve the unobstructed component when brushing a car or wall.
      if (u && this.available(x, p.z)) {
        p.x = x
        continue
      }
      if (v && this.available(p.x, z)) {
        p.z = z
        continue
      }
      break
    }
  }
}
