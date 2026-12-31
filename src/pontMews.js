import { shopWindows } from './shopWindows.js'

// A pedestrian court beyond the old boundary wall on Pont Street.
export function pontMews({ scene, plant, box, cyl, orb, sign, form, plane, windows, light, contact, solid, furniture }) {
  const iron = 0x222b2c, cream = 0xebe5d7, brass = 0xb38b53, slate = 0x37404a
  const glow = light(0xffe3a2)
  box(-7, 0.043, 122.75, 19, 0.11, 15.6, 0xb8ae9f)
  for (const s of [-1, 1]) {
    // Low planters keep the gate and the walking loop clear.
    const treeX = -7 + s * 4.25, treeZ = s > 0 ? 124.8 : 123.5
    contact(treeX, 0.105, treeZ, 2.3, 3.3)
    solid(treeX, treeZ, 1.4, 2.48, 0.53)
    box(treeX, 0.31, treeZ, 1.32, 0.42, 2.4, iron)
    box(treeX, 0.53, treeZ, 1.4, 0.08, 2.48, cream)
    box(treeX, 0.58, treeZ, 1.24, 0.04, 2.32, 0x493627)
    plant(scene, treeX, treeZ, 1, 0.63, 0.58)
    furniture.bed(treeX, 0.6, treeZ, 1.14, 2.21, 18)
    const post = -7 + s * 2.74
    box(post, 1.47, 114.85, 0.62, 2.94, 0.65, 0x945336)
    box(post, 2.97, 114.85, 0.79, 0.16, 0.8, cream)
    orb(post, 3.24, 114.85, 0.4, 0.4, 0.4, cream)
    solid(post, 114.85, 0.62, 0.65, 3)
    solid(-7 + s * 6.5, 114.85, 7, 0.41, 2.25)
    box(-7 + s * 2.4, 0.098, 122.75, 0.22, 0.01, 15.52, 0x99654e)

    const x = -7 + s * 6
    box(x, 0.25, 116.34, 4.5, 0.32, 1.84, iron)
    box(x, 0.42, 116.34, 4.58, 0.07, 1.92, cream)
    box(x, 0.46, 116.34, 4.34, 0.03, 1.68, 0x503c2d)
    furniture.bed(x, 0.47, 116.34, 4, 1.45, 22)
    solid(x, 116.34, 4.58, 1.92, 0.5)
    furniture.bench(x, 0.1, 117.74, 1, 2.08)
    solid(x, 117.74, 2.1, 0.7, 1.05)
  }
  box(-7, 2.86, 114.85, 5.3, 0.17, 0.18, iron)
  box(-7, 3.02, 114.85, 3.17, 0.63, 0.22, iron)
  sign('PONT MEWS', -7, 3.02, 114.73, 3, 0.51, '#173e39', '#ffe7b7', Math.PI)
  sign('PONT STREET', -7, 3.02, 114.97, 3, 0.51, '#173e39', '#ffe7b7')

  // Use the same sash and cornice details on all three sides.
  function facade(x, z, angle, width, height, paint) {
    const c = Math.cos(angle), s = Math.sin(angle)
    function part(u, y, v, w, h, d, m) {
      box(x + c*u + s*v, y, z - s*u + c*v, w, h, d, m, angle)
    }
    part(0, height/2, -1.6, width, height, 3.2, paint)
    part(0, height, -1.6, width, 0.24, 3.65, slate)
    part(0, height-0.19, 0, width, 0.16, 0.35, cream)
    part(0, 3.36, 0, width, 0.12, 0.27, cream)
    part(width/2-0.13, 3, 0.09, 0.09, 6, 0.09, iron)
    for (const u of [-width*0.31, 0, width*0.31]) {
      part(u, 4.68, 0.04, 1.34, 1.79, 0.13, cream)
      part(u, 4.68, 0.12, 1.15, 1.62, 0.05, u === 0 ? glow : 0x41515c)
      part(u, 4.68, 0.16, 0.045, 1.63, 0.05, cream)
      part(u, 4.68, 0.16, 1.19, 0.066, 0.05, cream)
      part(u, 3.78, 0.1, 1.56, 0.13, 0.37, cream)
    }
    return part
  }
  solid(-7, 131.4, 19, 2, 6.5)
  for (let i = 0; i < 3; i++) {
    const x = -13 + 6*i, h = [6.15, 6.85, 6.4][i]
    const part = facade(x, 130.4, Math.PI, 6, h, [0x945336, 0xe2c792, 0xb7c7c8][i])
    for (const dx of [-1.86, 1.86]) {
      box(x+dx, 3.89, 130.06, 1.34, 0.2, 0.26, iron)
      furniture.bed(x+dx, 4, 130.06, 1.18, 0.17, 6)
    }
    const door = [0x264e49, 0x6a2d36, 0x244064][i]
    part(-1.85, h+0.46, -1, 0.8, 1, 0.58, 0x945336)
    for (const dx of [-0.2, 0.2]) cyl(x+1.85+dx, h+1.08, 131.4, 0.23, 0.35, 0xa6603c)
    part(-0.7, 1.49, 0.045, 3.7, 2.85, 0.13, cream)
    part(-0.7, 1.44, 0.12, 3.46, 2.68, 0.05, iron)
    for (let j=0; j<12; j++) {
      const u = -0.7 + (j-5.5)*0.285
      part(u, 1.44, 0.15, 0.275, 2.67, 0.04, door)
      part(u, 2.23, 0.18, 0.215, 0.45, 0.04, 0x485b61)
    }
    for (const side of [-1, 1]) {
      for (const y of [0.44, 1.77]) part(-0.7+side*1.36, y, 0.19, 0.73, 0.07, 0.05, iron)
      part(-0.7+side*0.1, 1.25, 0.21, 0.04, 0.28, 0.06, brass)
    }
    part(1.9, 1.38, 0.05, 1.33, 2.58, 0.15, cream)
    part(1.9, 1.33, 0.14, 1.1, 2.46, 0.06, door)
    part(1.9, 1.06, 0.2, 0.39, 0.08, 0.06, brass)
    sign(String(i+1), x-1.9, 1.8, 130.2, 0.25, 0.28, '#222b2c', '#ffda90', Math.PI)
  }

  // The opposite unit is deliberately left empty for a future tenant.
  const dress = shopWindows({ box, orb, cyl, form, plane, windows, light, sign })
  for (const side of [-1, 1]) {
    const x = -7 + side*9.45, angle = -side*Math.PI/2
    solid(x + side, 122.65, 2, 15.5, 6.5)
    for (const z of [118.78, 126.53]) {
      const part = facade(x, z, angle, 7.75, z < 120 ? 6.55 : 6.1, side < 0 ? 0xbb8466 : 0xd9cfb6)
      if (z < 120) {
        for (const u of [-2, 0, 2]) {
          part(u, 1.75, 0.05, 1.42, 1.94, 0.14, cream)
          part(u, 1.75, 0.13, 1.24, 1.76, 0.07, slate)
          part(u, 1.75, 0.18, 1.25, 0.05, 0.06, cream)
          part(u, 1.75, 0.18, 0.06, 1.77, 0.06, cream)
        }
        continue
      }
      const coffee = side < 0, trim = coffee ? 0x244940 : 0x343d50
      part(0, 1.5, 0.04, 5.67, 2.86, 0.1, trim)
      if (coffee) {
        form(plane, x+0.11, 1.45, z, 5.38, 2.42, 1, windows.windowFor(6), angle)
        dress(x, z, angle, 1.5, 6, trim)
        for (let i=-7; i<=7; i++) {
          const color = i%2 ? cream : trim
          part(i*0.38, 2.63, 0.65, 0.38, 0.08, 1.2, color)
          part(i*0.38, 2.52, 1.22, 0.38, 0.19, 0.05, color)
        }
      } else {
        part(0, 1.6, 0.11, 5.38, 1.97, 0.05, 0x64727a)
        form(plane, x-0.15, 1.6, z, 5.38, 1.97, 1, windows.displayGlass, angle)
        sign('TO LET', x-0.24, 1.61, z, 1.45, 0.52, '#912939', 'white', angle)
      }
      for (const u of [-2.7, -1, 1, 2, 2.7]) part(u, 1.4, 0.18, 0.08, 2.52, 0.09, trim)
      part(1.81, 1.16, 0.25, 0.05, 0.47, 0.07, brass)
      part(0, 3, 0.14, 5.7, 0.61, 0.32, trim)
      sign(coffee ? 'MEWS COFFEE' : '4   PONT MEWS', x-side*0.31, 3, z, 5.55, 0.54, coffee ? '#244940' : '#343d50', '#fff0d3', angle)
    }
  }
  for (const z of [125, 128.15]) {
    const x = -13.65
    contact(x, 0.104, z, 2.15, 2.8)
    solid(x, z, 1, 2.04, 1)
    cyl(x, 0.84, z, 0.95, 0.06, 0xb97a49)
    cyl(x, 0.46, z, 0.08, 0.71, iron)
    cyl(x, 0.13, z, 0.51, 0.06, iron)
    for (const s of [-1, 1]) {
      cyl(x, 0.9, z+s*0.29, 0.09, 0.09, cream)
      cyl(x, 0.948, z+s*0.29, 0.074, 0.006, 0x43251e)
      cyl(x, 0.55, z+s*0.77, 0.47, 0.06, 0x244940)
      for (const dx of [-0.13, 0.13]) {
        cyl(x+dx, 0.31, z+s*0.64, 0.04, 0.44, iron)
        cyl(x+dx, 0.55, z+s*0.93, 0.04, 0.9, iron)
      }
      box(x, 0.92, z+s*0.93, 0.48, 0.15, 0.04, 0x244940)
    }
  }
  for (const z of [120, 126]) {
    const height = u => 3.52 + 0.012*u*u
    for (let i=-9; i<=9; i++) {
      box(-7+i, height(i), z, 1.03, 0.021, 0.021, iron, 0, Math.atan(0.024*i))
      cyl(-7+i, height(i)-0.06, z, 0.042, 0.12, iron)
      orb(-7+i, height(i)-0.16, z, 0.115, 0.15, 0.115, glow)
    }
  }
}
