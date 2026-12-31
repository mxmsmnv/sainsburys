// A case opens for someone who stops at it, or turns to it, and looks at the glass.
export function chillerOpens(door, p, pace = 0, yaw) {
  const { side, z, near } = door
  const reach = side * p.x
  if (p.z >= 0 || reach < (near ? 8.7 : 9.02) || reach > 11.75) return false
  if (Math.abs(p.z - z) > (near ? 0.98 : 0.8)) return false
  // Heading along the view: yaw 0 looks towards -z.
  const facing = yaw === undefined ? 1 : -Math.sin(yaw) * side
  if (near) return facing > 0.2
  return facing > 0.62 && pace < 0.7
}
