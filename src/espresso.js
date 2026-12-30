// The working face points into the staff aisle (-Z), with a ventilated
// back panel and spare cups on the side visible to the customer.
import * as T from 'three'

export const groupHead = { x: -7.695, z: -22.238 }
export function espresso({ box, cyl, form, plane, texture, light, sign }, steel, warm) {
  const cream = 0xfff8ea,
    brass = 0xc28850,
    pine = 0x164137,
    charcoal = 0x252527
  const x = -7.5,
    z = -22.055
  box(x, 1.019, z, 0.821, 0.088, 0.604, charcoal)
  box(x, 1.41, z, 0.817, 0.221, 0.538, pine)
  box(x, 1.516, z, 0.843, 0.023, 0.559, brass)
  box(x, 1.544, z, 0.816, 0.036, 0.542, steel)
  box(x, 1.266, z + 0.181, 0.812, 0.453, 0.204, pine)
  box(x, 1.189, z + 0.072, 0.79, 0.243, 0.015, steel)
  box(x, 1.404, z - 0.274, 0.81, 0.172, 0.017, steel)
  for (let side of [-1, 1]) {
    box(x + side * 0.397, 1.19, z, 0.024, 0.24, 0.535, charcoal)
    for (const v of [-0.24, 0.24]) cyl(x + side * 0.354, 0.984, z + v, 0.056, 0.023, steel)
    for (let k = 0; k < 8; k++)
      box(x + side * (0.227 + k * 0.019), 1.244, z + 0.284, 0.008, 0.19, 0.008, charcoal)
  }
  sign('Café', x, 1.318, z + 0.286, 0.341, 0.127, '#164137', '#fff5d1', 0, 'bold', 0.78)
  sign('KNIGHTSBRIDGE', x, 1.208, z + 0.286, 0.334, 0.058, '#164137', '#edbe7a', 0, 'bold', 0.61)
  for (let k = 0; k < 39; k++) box(x - 0.38 + k * 0.02, 1.066, z - 0.108, 0.011, 0.007, 0.352, steel)
  for (const head of [groupHead.x, x + 0.195]) {
    cyl(head, 1.275, groupHead.z, 0.15, 0.051, steel)
    cyl(head, 1.244, groupHead.z, 0.137, 0.014, charcoal)
    cyl(head, 1.228, groupHead.z, 0.102, 0.023, brass)
    cyl(head, 1.205, groupHead.z, 0.034, 0.027, steel)
    box(head + 0.09, 1.235, groupHead.z - 0.071, 0.03, 0.033, 0.18, charcoal, -0.925)
    for (let i = 0; i < 4; i++) {
      const a = head - 0.094 + i * 0.062
      box(a, 1.398, z - 0.29, 0.043, 0.037, 0.012, charcoal)
      box(a, 1.398, z - 0.297, 0.025, 0.007, 0.004, i === 0 ? warm : 0xe7f0ed)
    }
  }
  const dial = texture(160, 160, (c) => {
    c.fillStyle = '#fff9ea'
    c.beginPath()
    c.arc(80, 80, 79, 0, 2 * Math.PI)
    c.fill()
    c.translate(80, 80)
    c.fillStyle = '#30312f'
    c.rotate(-2)
    for (let i = 0; i < 17; i++) {
      c.fillRect(-2, -70, 4, i % 4 ? 9 : 16)
      c.rotate(0.25)
    }
    c.rotate(-1.9)
    c.fillStyle = '#bd2904'
    c.fillRect(-3, -49, 6, 63)
  })
  form(plane, x, 1.4, z - 0.296, 0.105, 0.105, 1, dial, Math.PI)
  cyl(x + 0.356, 1.2, z - 0.269, 0.012, 0.217, steel, -0.095)
  cyl(x + 0.323, 1.125, z - 0.186, 0.111, 0.119, steel)
  cyl(x + 0.323, 1.186, z - 0.186, 0.104, 0.002, cream)
  const paper = new T.CylinderGeometry(0.046, 0.032, 0.106, 24, 1, true)
  const band = new T.CylinderGeometry(0.044, 0.0355, 0.062, 24, 1, true)
  const curl = new T.TorusGeometry(0.046, 0.0022, 5, 24)
  const dark = light(0x5d4c36)
  for (let k = 0; k < 5; k++) {
    const a = x - 0.288 + k * 0.144,
      b = z + 0.1,
      n = [7, 4, 8, 6, 5][k]
    const top = 1.669 + n * 0.013
    form(paper, a, 1.615, b, 1, 1, 1, cream)
    form(band, a, 1.615, b, 1, 1, 1, pine)
    sign('Café', a, 1.615, b + 0.043, 0.053, 0.025, '#164137', '#fff8e4', 0, 'bold', 0.77)
    cyl(a, 1.663 + n * 0.0065, b, 0.09, n * 0.013, cream)
    for (let j = 0; j <= n; j++) form(curl, a, 1.668 + j * 0.013, b, 1, 1, 1, cream, 0, 0, Math.PI / 2)
    cyl(a, top - 0.004, b, 0.087, 0.005, dark)
    cyl(a, top - 0.006, b, 0.069, 0.009, 0xbaa58b)
  }
  for (let k = 0; k < 3; k++) {
    const a = -8.62 + k * 0.126
    cyl(a, 1.039, z, 0.1, 0.134, k === 2 ? steel : pine)
    cyl(a, 1.106, z, 0.103, 0.006, brass)
    cyl(a, 1.11, z, 0.094, 0.003, dark)
    for (let j = 0; j < 6; j++)
      box(
        a - 0.028 + j * 0.013,
        1.147,
        z + 0.019 * Math.sin(3 * j),
        0.011,
        0.135,
        0.003,
        cream,
        0,
        (j - 2.5) * 0.089,
      )
  }
}
