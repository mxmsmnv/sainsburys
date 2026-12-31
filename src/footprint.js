// Do two oriented rectangles touch? `l` and `w` are half sizes along and across (dx, dz).
export function intersects(a, b, gap = 0) {
  const x = b.x - a.x,
    z = b.z - a.z
  const c = Math.abs(a.dx * b.dx + a.dz * b.dz),
    s = Math.abs(a.dz * b.dx - a.dx * b.dz)
  return (
    Math.abs(x * a.dx + z * a.dz) < a.l + c * b.l + s * b.w + gap &&
    Math.abs(x * a.dz - z * a.dx) < a.w + s * b.l + c * b.w + gap &&
    Math.abs(x * b.dx + z * b.dz) < b.l + c * a.l + s * a.w + gap &&
    Math.abs(x * b.dz - z * b.dx) < b.w + s * a.l + c * a.w + gap
  )
}
// Cars from Brompton Road and Hans Crescent meet here. The first to arrive goes first.
export const merging = (b) => b.x > 14 && b.x < 27 && b.z > 38 && b.z < 54
