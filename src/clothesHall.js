import * as T from 'three'
import { argosBadge } from './argosBadge.js'
import { garments, palettes } from './garments.js'
import { mobile } from './mobile.js'

const pi = Math.PI

// Clothing, homeware and the collection desk along the west side of the market hall.
export function clothesHall(api, place, pane) {
  const { box, orb, cyl, form, plane, texture, sign, solid, light, contact } = api
  const steel = 0xb8bcbd,
    black = 0x17181a,
    oak = 0xad794d
  const glow = light(0xfff3dc)
  const cube = new T.BoxGeometry()
  const { rail, figure } = garments(api)
  const tag = (text, x, y, z, rot, w = 0.34, bg = '#ffffff', fg = '#25262a') => sign(text, x, y, z, w, 0.12, bg, fg, rot, 'bold', 0.6)

  // Tu: a low wall of rails, two free-standing rails, a folding table and dressed figures.
  const west = -11.74
  box(west - 0.18, 1.5, -28.9, 0.04, 3, 7.1, 0xf4f1ea)
  box(west - 0.12, 2.75, -28.9, 0.1, 0.62, 7.1, 0x23262b)
  sign('Tu', west - 0.06, 2.75, -28.9, 1.1, 0.56, '#23262b', 'white', pi / 2, 'bold', 0.86)
  const wall = [['coat', 'jumper'], ['dress'], ['tee', 'jumper'], ['jeans']]
  wall.forEach((kinds, i) => {
    const z = -26.3 - i * 1.72
    rail(west + 0.22, 2.05, z, 1.55, pi / 2, kinds, i * 3 + 1)
    if (kinds[0] !== 'coat' && kinds[0] !== 'dress') rail(west + 0.22, 1.02, z, 1.55, pi / 2, [...kinds].reverse(), i * 5 + 2)
    else
      for (let k = 0; k < 4; k++) {
        box(west + 0.2, 0.32, z + (k - 1.5) * 0.37, 0.4, 0.03, 0.36, oak)
        for (const s of [-1, 1]) box(west + 0.22, 0.385, z + (k - 1.5) * 0.37 + s * 0.055, 0.27, 0.1, 0.09, [0x2b2320, 0x8a5a36, 0xe9e4da, 0x3b4252][k])
      }
    box(west + 0.2, 2.42, z, 0.36, 0.02, 1.62, 0xf4f1ea)
    box(west + 0.33, 2.4, z, 0.02, 0.012, 1.5, glow)
    for (const e of [-1, 1]) box(west + 0.06, 1.25, z + e * 0.83, 0.05, 2.4, 0.03, steel)
    tag(['Coats £45', 'Dresses £28', 'Tops from £8', 'Denim £22'][i], west + 0.46, 2.2, z, pi / 2, 0.5, '#ed6500', '#ffffff')
  })
  solid(west + 0.15, -28.9, 0.75, 7, 2.4)
  for (const [z, kinds, seed] of [[-27.1, ['tee', 'dress'], 3], [-30.4, ['jumper', 'jeans'], 8]]) {
    const x = -9.15
    rail(x, 1.46, z, 1.7, 0, kinds, seed)
    for (const e of [-1, 1]) {
      box(x + e * 0.88, 0.74, z, 0.03, 1.46, 0.03, steel)
      box(x + e * 0.88, 0.03, z, 0.04, 0.04, 0.56, steel)
    }
    tag(z > -29 ? '£12' : '£18', x, 1.6, z + 0.03, 0, 0.3, '#472079', '#ffdb36')
    box(x, 1.6, z, 0.31, 0.13, 0.03, 0x472079)
    solid(x, z, 1.85, 0.6, 1.5)
    contact(x, 0.006, z, 2.4, 1.2)
  }
  // Folded knitwear, in piles that customers have been through.
  {
    const x = -6.35,
      z = -27.1
    box(x, 0.77, z, 1.7, 0.05, 1, oak)
    box(x, 0.36, z, 1.5, 0.04, 0.84, oak)
    for (const a of [-1, 1]) for (const b of [-1, 1]) box(x + a * 0.78, 0.38, z + b * 0.44, 0.06, 0.76, 0.06, 0x7d5535)
    for (let i = 0; i < 5; i++)
      for (let r = 0; r < 2; r++) {
        const n = 3 + ((i * 3 + r * 2) % 5)
        for (let k = 0; k < n; k++) box(x + (i - 2) * 0.32 + 0.008 * Math.sin(k * 5 + i), 0.812 + k * 0.034, z + (r - 0.5) * 0.44, 0.27, 0.031, 0.33, palettes.jumper[(i + r) % 5], 0.05 * Math.sin(k * 3 + i + r))
        if (i % 2) for (let k = 0; k < 4; k++) box(x + (i - 2) * 0.32, 0.4 + k * 0.034, z + (r - 0.5) * 0.4, 0.27, 0.031, 0.32, palettes.jeans[(i + r) % 3])
      }
    box(x + 0.1, 0.99, z + 0.05, 0.3, 0.03, 0.24, 0xc8654a, 0.7)
    tag('Knitwear £20', x, 1.12, z, 0, 0.5, '#23262b', '#ffffff')
    tag('Knitwear £20', x, 1.12, z - 0.012, pi, 0.5, '#23262b', '#ffffff')
    solid(x, z, 1.75, 1.05, 0.9)
    contact(x, 0.006, z, 2.4, 1.6)
  }
  // Dressed forms on a plinth.
  box(-6.35, 0.09, -30.2, 2.3, 0.18, 0.95, 0xf4f1ea)
  box(-6.35, 0.17, -30.2, 2.32, 0.02, 0.97, oak)
  for (const [i, [top, tone, low]] of [['coat', 0x8b6b46, 0x1f2a3a], ['dress', 0x2f5a68, null], ['jumper', 0xe5dccb, 0x31455f]].entries()) {
    figure(top, -7.1 + i * 0.75, 0.18, -30.2, (i - 1) * 0.22, tone, low)
  }
  solid(-6.35, -30.2, 2.35, 1, 1.9)
  contact(-6.35, 0.006, -30.2, 3, 1.6)
  // Fitting rooms by the partition.
  for (let i = 0; i < 3; i++) {
    const x = -11 + i * 1.02,
      z = -24.75
    for (const e of [-1, 1]) box(x + e * 0.5, 1.1, z, 0.04, 2.2, 0.9, 0xece5d8)
    cyl(x, 2.12, z - 0.43, 0.02, 1, steel, pi / 2)
    const open = i === 1
    for (let k = 0; k < (open ? 5 : 15); k++) cyl(x - 0.45 + k * (open ? 0.045 : 0.064), 1.12, z - 0.43 + 0.02 * Math.sin(k * 2.1), 0.072, 1.95, 0x5a3340)
    box(x, 1.2, z + 0.4, 0.6, 1.7, 0.02, new T.MeshStandardMaterial({ color: 0xdfe8ea, metalness: 0.9, roughness: 0.08 }))
  }
  box(-9.98, 2.42, -25.2, 3.1, 0.38, 0.06, 0x23262b)
  sign('Fitting rooms', -9.98, 2.42, -25.235, 2.6, 0.32, '#23262b', 'white', pi, 'bold', 0.7)
  solid(-9.98, -24.72, 3.1, 1, 2.2)

  // Timber slats warm the bare walls between departments.
  for (let i = 0; i < (mobile ? 0 : 46); i++) box(-11.95, 3.95, -24.6 - i * 0.375, 0.05, 1.3, 0.1, i % 3 ? 0xb48154 : 0xbb8c63)
  // Habitat table, laid for supper.
  {
    const x = -6.2,
      z = -33.2,
      leaf = 0x4d7544
    box(x, 0.74, z, 2, 0.05, 0.95, 0xc49a6c)
    for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(x + a * 0.9, 0.36, z + b * 0.38, 0.05, 0.72, 0xc49a6c)
    for (const a of [-1, 0, 1])
      for (const b of [-1, 1]) {
        const u = x + a * 0.6,
          v = z + b * 0.27
        for (let k = 0; k < (a ? 4 : 1); k++) cyl(u, 0.772 + k * 0.012, v, 0.25 - (k > 2 ? 0.06 : 0), 0.01, a ? [0xe9e2d2, 0x6f8f8c][(k + b + 1) % 2] : 0xe9e2d2)
        cyl(u + 0.19, 0.82, v, 0.07, 0.1, pane)
      }
    cyl(x, 0.87, z, 0.13, 0.22, 0x2f5a68)
    for (let k = 0; k < 9; k++) cyl(x + 0.05 * Math.cos(k * 2.4), 1.04, z + 0.05 * Math.sin(k * 2.4), 0.006, 0.2, leaf, 0.3 * Math.cos(k * 2.4)), orb(x + 0.1 * Math.cos(k * 2.4), 1.08 + 0.035 * (k % 4), z + 0.1 * Math.sin(k * 2.4), 0.13, 0.055, 0.1, leaf)
    for (const e of [-1, 1]) {
      cyl(x + e * 0.86, 0.9, z, 0.1, 0.26, 0xb9a88d)
      form(new T.CylinderGeometry(0.32, 0.5, 1, 20, 1, true), x + e * 0.86, 1.14, z, 0.32, 0.22, 0.32, light(0xffe7bd))
      for (let k = 0; k < 3; k++) form(new T.SphereGeometry(0.5, 14, 10), x + e * 0.5, 0.12 + k * 0.13, z, 0.46, 0.17, 0.44, [0xc8654a, 0xe2b94f, 0x3f5b4a][k], k * 0.4)
    }
    sign('Habitat', x, 0.6, z + 0.482, 0.7, 0.16, '#23262b', 'white', 0, 'bold', 0.74)
    solid(x, z, 2.05, 1, 1)
    contact(x, 0.006, z, 2.8, 1.7)
  }

  // Argos: order at a screen, collect at the desk.
  const x = -10.35,
    z = -35.6
  box(x, 0.5, z, 0.62, 1, 3.6, 0xdb1f26)
  box(x, 1.02, z, 0.74, 0.05, 3.7, 0xf6f4ef)
  box(x + 0.33, 0.08, z, 0.02, 0.16, 3.6, black)
  solid(x, z, 0.76, 3.72, 1.1)
  // Staff gates at both ends of the desk.
  for (const e of [-1, 1]) {
    box(-11.2, 0.52, z + e * 1.9, 1, 0.96, 0.05, 0xf6f4ef)
    box(-11.2, 1.02, z + e * 1.9, 1.02, 0.04, 0.08, 0xdb1f26)
    solid(-11.2, z + e * 1.9, 1.1, 0.1, 1)
  }
  box(-11.93, 1.5, z, 0.05, 3, 4.5, 0xf6f4ef)
  for (let r = 0; r < 5; r++) {
    const y = 0.25 + r * 0.46
    box(-11.68, y, z, 0.44, 0.03, 4.3, 0x6d7276)
    for (let u = -2.05, i = r * 3; u < 1.95; i++) {
      const w = 0.24 + 0.17 * ((i * 5) % 4) * 0.5,
        h = 0.16 + 0.07 * ((i * 3) % 4)
      if (i % 9 !== 4) {
        const y0 = y + 0.015 + h / 2
        box(-11.66, y0, z + u + w / 2, 0.36, h, w, [0xb98f60, 0xc9a273, 0xf1ede4, 0xb0834f][i % 4], 0.04 * Math.sin(i * 3))
        box(-11.47, y0 + h * 0.1, z + u + w * 0.6, 0.006, 0.07, 0.1, 0xfffcf3)
        if (i % 4 === 2) box(-11.473, y0 - h * 0.2, z + u + w / 2, 0.006, 0.05, w * 0.8, 0xdb1f26)
      }
      u += w + 0.025
    }
  }
  for (const e of [-1, 0, 1]) box(-11.68, 1.25, z + e * 2.15, 0.44, 2.5, 0.03, 0x6d7276)
  box(x + 0.1, 2.85, z, 0.12, 0.86, 3.9, 0xffffff)
  form(plane, x + 0.165, 2.85, z, 1.08, 0.74, 1, argosBadge(texture), pi / 2)
  for (const e of [-1, 1]) {
    cyl(x + 0.1, 4, z + e * 1.7, 0.02, 1.5, black)
    sign(e > 0 ? 'Collect here' : 'Returns', x + 0.165, 2.85, z + e * 1.3, 1.1, 0.24, '#ffffff', '#db1f26', pi / 2, 'bold', 0.72)
    box(x - 0.05, 1.32, z + e, 0.04, 0.3, 0.44, black, 0)
    box(x - 0.05, 1.12, z + e, 0.05, 0.2, 0.05, black)
    box(x + 0.2, 1.1, z + e * 0.6, 0.1, 0.1, 0.08, black)
  }
  box(x - 0.02, 1.14, z + 0.1, 0.34, 0.2, 0.42, 0xb98f60, 0.12)
  for (const v of [-34.7, -36.5]) {
    const u = -8.3
    box(u, 0.02, v, 0.5, 0.04, 0.5, 0x3c4043)
    box(u, 0.6, v, 0.12, 1.2, 0.36, 0xf6f4ef)
    form(cube, u + 0.03, 1.42, v, 0.07, 0.68, 0.5, 0xdb1f26)
    const page = texture(360, 500, (c, w, h) => {
      c.fillStyle = '#fff'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#db1f26'
      c.fillRect(0, 0, w, 84)
      c.fillStyle = '#fff'
      c.font = '800 38px Inter, sans-serif'
      c.fillText('Shop & collect', 24, 56)
      ;['Toys', 'Home', 'Garden', 'Technology'].forEach((t, i) => {
        const a = 20 + (i % 2) * 165,
          b = 108 + (i >> 1) * 150
        c.fillStyle = ['#ffd24a', '#cfe3ea', '#cfe5c5', '#e3d9ee'][i]
        c.fillRect(a, b, 154, 134)
        c.fillStyle = '#25262a'
        c.font = '700 24px Inter, sans-serif'
        c.fillText(t, a + 12, b + 116)
      })
      c.fillStyle = '#1b7f4d'
      c.fillRect(20, 420, 320, 58)
      c.fillStyle = '#fff'
      c.font = '800 30px Inter, sans-serif'
      c.fillText('Search', 126, 460)
    })
    page.transparent = false
    form(plane, u + 0.07, 1.43, v, 0.4, 0.55, 1, page, pi / 2)
    solid(u, v, 0.5, 0.5, 1.7)
    contact(u, 0.006, v, 0.9, 0.9)
  }
}
