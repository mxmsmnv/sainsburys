// Fittings shared by the three checkout bays. Keep the queue and exit clear.
export function checkoutZone({ box, sign, cyl, solid, light, contact }) {
  const charcoal = 0x303236,
    brushed = 0x929390,
    orange = 0xef6708,
    oak = 0xb17244
  const glow = light(0xffefcb)
  box(0, 1.97, -23.78, 15.15, 3.95, 0.17, charcoal)
  for (let i = -58; i <= 58; i++) {
    const x = i * 0.129
    box(x, 2.17, -23.652, 0.107, 3.55, 0.083, [0xb97a49, oak, 0xc58958][(i + 60) % 3])
  }
  for (let y of [0.12, 0.54, 1.07]) box(0, y, -23.57, 15.15, 0.077, 0.081, brushed)
  box(0, 0.57, -23.61, 15.13, 1.14, 0.06, 0x48474a)
  box(0, 2.92, -23.515, 14.97, 0.95, 0.23, 0xebe7e3)
  box(0, 2.415, -23.43, 14.97, 0.047, 0.12, glow)
  sign('Good food for all of us', 0, 2.93, -23.377, 5.11, 0.68, null, '#cf5400', 0, 'bold', 0.71)
  for (const x of [-3, 0, 3]) {
    box(x, 3.56, -21.83, 2.35, 0.14, 0.82, charcoal)
    box(x, 3.48, -21.83, 2.23, 0.03, 0.72, glow)
    for (const s of [-1, 1]) cyl(x + s * 0.89, 3.8, -21.83, 0.019, 0.48, charcoal)
    contact(x, 0.013, -21.77, 3.3, 2.62)
    box(x, 0.009, -20.69, 1.84, 0.009, 0.065, orange)
    for (let i = 0; i < 3; i++)
      box(x + 0.71 - i * 0.117, 0.01, -20.52, 0.061, 0.008, 0.15, orange, -0.38)
  }
  for (const s of [-1, 1]) {
    const x = 4.69 * s
    box(x, 1.1, -22.46, 0.093, 2.2, 1.85, charcoal)
    box(x, 2.22, -22.46, 0.125, 0.062, 1.9, orange)
    solid(x, -22.46, 0.12, 1.9, 2.24)
    box(x, 0.5, -21.14, 0.47, 1, 0.47, 0x48474a)
    box(x, 1.01, -21.14, 0.48, 0.054, 0.49, brushed)
    box(x, 1.04, -21.14, 0.34, 0.018, 0.23, charcoal)
    box(x,.048,-21.14,.485,.096,.485,charcoal)
    for(const edge of [-1,1])box(x+edge*.183,1.045,-21.14,.023,.031,.28,0x187052)
    box(x,.465,-20.902,.34,.008,.012,brushed)
    sign('Paper & card',x,.575,-20.898,.38,.079,null,'#e0eee8')
    sign('Recycling', x, 0.74, -20.898, 0.434, 0.146, '#187052')
    solid(x, -21.14, 0.47, 0.47)
    const u = s * 5.98
    box(u, 1.94, -23.42, 1.7, 1.93, 0.17, charcoal)
    box(u, 1.94, -23.317, 1.6, 1.81, 0.05, s < 0 ? 0x42216d : orange)
    sign(s < 0 ? 'Nectar' : 'Reusable', u, 2.35, -23.282, 1.45, 0.46, null)
    sign(s < 0 ? 'Prices' : 'bags', u, 1.88, -23.282, 1.44, 0.51, null)
    sign(s < 0 ? 'Scan & save' : 'Use it again', u, 1.43, -23.282, 1.42, 0.23, null)
  }
}
