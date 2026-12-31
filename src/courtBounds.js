// Ground plan of Cour des Lilas, shared by the model and the walking limits.
export const court = { x: 109.6, z: 98, w: 20, d: 20, gate: 93.5, street: 93.9 }
// Where the player may walk past the eastern edge of the district.
export function inCourt(x, z) {
  if (x < court.x - court.w / 2 + 0.45) return x > 92 && Math.abs(z - court.gate) < 1.02
  return x < court.x + court.w / 2 - 0.4 && Math.abs(z - court.z) < court.d / 2 - 0.4
}
