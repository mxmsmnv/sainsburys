// The market hall lies behind the main shop, reached through a wide opening on the right.
export const hallBounds = { left: -12, right: 12, front: -24.13, back: -42, arch: [7.7, 11.3] }
export const inHall = (p) => p.z < -24.1 && p.z > -42.2 && Math.abs(p.x) < 12.2
// True when any part of the opening falls within the view from p.
export function archInView(p, yaw) {
  if (p.z > 0.6) return false
  const [a, b] = hallBounds.arch.map((x) => {
    const d = Math.atan2(-(x - p.x), -(-24 - p.z)) - yaw
    return Math.atan2(Math.sin(d), Math.cos(d))
  })
  const limit = 1.15
  return Math.abs(a) < limit || Math.abs(b) < limit || (Math.abs(a - b) < Math.PI && a * b < 0) || Math.hypot(p.x - 9.5, p.z + 24) < 2.4
}
