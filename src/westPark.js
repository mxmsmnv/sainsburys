// A pocket garden square. The two gravel walks continue through the street gates.
export function westPark({ scene, plant, box, cyl, orb, sign, light, contact, solid, furniture }) {
  const iron = 0x213337, gold = 0xcf9d50, stone = 0xe2d6bf, gravel = 0xcdb995
  const glow = light(0xffe5ac), green = 0x145447, timber = 0xb97a49
  box(-63, 0.05, 84, 42, 0.1, 60, 0x75924d)
  for (const x of [-76, -46]) {
    box(x, 0.102, 85, 3, 0.008, 53, gravel)
    for (const s of [-1, 1]) box(x+s*1.5, 0.106, 85, 0.1, 0.01, 53, stone)
  }
  for (const z of [60, 78, 102, 110]) {
    const gate = z === 78 || z === 102
    box(gate ? -59.8 : -61, 0.109, z, gate ? 35.6 : 33, 0.01, 3, gravel)
    for (const s of [-1, 1]) box(-61, 0.113, z+s*1.5, 27, 0.012, 0.1, stone)
    if (!gate) continue
    for (const s of [-1, 1]) {
      const v = z+s*2.2
      solid(-42.5, v, 0.68, 0.68, 3)
      box(-42.5, 1.5, v, 0.63, 3, 0.63, 0x945336)
      for (const y of [0.28, 2.7, 3]) box(-42.5, y, v, 0.76, 0.16, 0.76, stone)
      orb(-42.5, 3.27, v, 0.44, 0.45, 0.44, stone)
    }
    box(-42.5, 2.98, z, 0.14, 0.64, 4, green)
    sign('LENNOX GARDENS', -42.42, 2.98, z, 3.8, 0.55, '#145447', '#ffe7ae', Math.PI/2)
    sign('KNIGHTSBRIDGE', -42.58, 2.98, z, 3.8, 0.55, '#145447', '#ffe7ae', -Math.PI/2)
  }
  for (const [a,b] of [[54,75.8],[80.2,99.8],[104.2,114]]) {
    const z = (a+b)/2
    solid(-42.5, z, 0.34, b-a, 1.7)
    box(-42.5, 0.27, z, 0.34, 0.34, b-a, stone)
    for (const y of [0.55,1.52]) box(-42.5, y, z, 0.08, 0.07, b-a, iron)
    for (let v=a; v<b; v+=0.23) {
      cyl(-42.5, 1.05, v, 0.037, 1.32, iron)
      orb(-42.5, 1.73, v, 0.076, 0.14, 0.076, iron)
    }
  }

  // Red brick mansion blocks with pale stone lintels and projecting courses.
  function terrace(x, z, dx, dz, count) {
    for (let i=0; i<count; i++) {
      const a = x+dx*6*i, b = z+dz*6*i, h = 12.6+(i%3)*0.47
      function part(u, y, v, w, height, d, color) {
        box(a+dx*u+dz*v, y, b+dz*u-dx*v, w, height, d, color, dz*Math.PI/2)
      }
      part(0, h/2, -0.38, 6, h, 0.76, i%2 ? 0x945336 : 0xae6849)
      for (const y of [3.1, 9.45, h]) part(0, y, 0, 6, 0.19, 0.46, stone)
      part(0, h+0.37, -0.33, 6, 0.61, 0.55, iron)
      part(-2, h+0.72, -0.3, 0.85, 1.64, 0.6, 0x945336)
      for (let j=0; j<4; j++) for (const u of [-1.42,1.42]) {
        const y = 1.79+j*3.07
        part(u, y, 0.05, 1.56, 2.02, 0.11, (i+j)%4 ? 0x364c58 : glow)
        part(u, y, 0.12, 0.08, 2.02, 0.06, stone)
        part(u, y+0.19, 0.12, 1.56, 0.08, 0.06, stone)
        part(u, y+1.04, 0.09, 1.86, 0.18, 0.21, stone)
      }
    }
  }
  terrace(-83.2, 57, 0, 1, 10)
  terrace(-51, 54.8, -1, 0, 6)
  box(-46, 0.102, 56.25, 3, 0.008, 4.5, gravel)
  terrace(-81, 113.2, 1, 0, 7)
  solid(-83.55, 84, 1.28, 60, 13)
  solid(-66, 54.45, 36, 1.28, 13)
  solid(-63, 113.55, 42, 1.28, 13)

  const trees = [[-80,64],[-80,75],[-80,90],[-80,105],[-70,65],[-51,69],
    [-72,84],[-53,85],[-52,96],[-69,106],[-56,106],[-60,65]]
  trees.forEach(([x,z],i) => {
    contact(x, 0.105, z, 4, 4)
    plant(scene, x, z, i%3, 0.84+(i%4)*0.09, 0.1)
  })
  for (const x of [-71,-56]) {
    for (const z of [75.8, 96.3, 104.2]) {
      furniture.bench(x, 0.1, z, z === 75.8 ? 1 : -1, 2.08)
      solid(x, z, 2.1, 0.74, 1.05)
      contact(x, 0.105, z, 3, 1.7)
    }
    for (const z of [80.7,99.3]) {
      solid(x, z, 4.3, 1.3, 0.43)
      box(x, 0.25, z, 4.3, 0.3, 1.3, stone)
      box(x, 0.405, z, 4.12, 0.04, 1.12, 0x523829)
      furniture.bed(x, 0.43, z, 3.97, 1, 32)
    }
  }
  for (const x of [-73.7,-48.3]) for (const z of [63,75,81,99,105]) {
    solid(x, z, 0.34, 0.34, 3.9)
    cyl(x, 1.67, z, 0.105, 3.2, iron)
    cyl(x, 0.48, z, 0.25, 0.76, iron)
    cyl(x, 3.22, z, 0.43, 0.09, gold)
    orb(x, 3.5, z, 0.47, 0.58, 0.47, glow)
    cyl(x, 3.78, z, 0.46, 0.09, iron)
    orb(x, 3.9, z, 0.17, 0.22, 0.17, gold)
  }

  // Dodecagonal coping follows the water mesh. Narrow collision strips
  // leave the four corners beside the pool open to walkers.
  cyl(-64, 0.16, 87, 13.6, 0.12, 0x458685)
  for (let i=-6; i<=6; i++)
    solid(-64, 87+i, Math.sqrt(6.86**2-i*i)*2, 1, 0.38)
  for (let i=0; i<12; i++) {
    const a = (i+0.5)*Math.PI/6
    box(-64+6.55*Math.sin(a), 0.24, 87+6.55*Math.cos(a), 3.54, 0.28, 0.39, stone, a)
  }
  for (let i=1; i<=90; i++) {
    const a = i*2.4, r = Math.sqrt(i)*0.62
    orb(-64+r*Math.sin(a), 0.223, 87+r*Math.cos(a), 0.22+i%5*0.081, 0.009, 0.063,
      [0x68a7a3,0x376f71,0x92c7bf][i%3])
  }
  for (const [y,w,h,c] of [[0.32,2,0.24,stone],[0.86,0.51,1,green],[1.38,1.84,0.19,stone],
    [1.49,1.68,0.04,0x77b6b5],[1.8,0.25,0.64,green],[2.14,0.92,0.14,stone]])
    cyl(-64, y, 87, w, h, c)
  orb(-64, 2.34, 87, 0.28, 0.32, 0.28, gold)
  for (let i=0; i<16; i++) {
    const a = i*Math.PI/8
    cyl(-64+0.93*Math.cos(a), 0.85, 87+0.93*Math.sin(a), 0.043, 1.25, 0x99cdcf)
  }
  function duck(x, z, s, k, head, body) {
    orb(x, 0.227, z, k*0.76, 0.01, k*0.44, 0x376f71)
    orb(x, 0.22+k*0.115, z, 0.61*k, 0.32*k, 0.34*k, body)
    orb(x+s*0.21*k, 0.22+k*0.32, z, 0.24*k, 0.24*k, 0.24*k, head)
    orb(x+s*0.35*k, 0.22+k*0.3, z, 0.17*k, 0.065*k, 0.13*k, 0xffb32a)
    for (const d of [-1,1]) {
      orb(x+s*0.26*k, 0.22+k*0.35, z+d*0.093*k, 0.036*k, 0.036*k, 0.036*k, iron)
      orb(x-s*0.052*k, 0.22+k*0.15, z+d*0.115*k, 0.41*k, 0.165*k, 0.111*k, head)
    }
  }
  duck(-65, 81.79, 1, 1, green, 0xb8afa6)
  duck(-62, 82.43, -1, 1, 0x754932, 0xbd8556)
  for (let i=0; i<4; i++) duck(-61.4+i*0.45, 82.3+i*0.33+i%2*0.33, -1, 0.48, 0xdfac48, 0xffdf84)

  // Timber playground with a double swing and a climbing tower.
  const red = 0xb84334, blue = 0x377581
  box(-62, 0.104, 70, 16, 0.008, 7, 0xd6b978)
  solid(-66, 70, 4.45, 2.35, 2.8)
  box(-66, 2.8, 70, 4.64, 0.18, 0.19, red)
  for (const s of [-1,1]) {
    const x = -66+s*0.98
    box(x, 0.61, 70, 0.59, 0.085, 0.28, blue)
    for (const d of [-1,1]) {
      box(-66+s*2.05, 1.45, 70+d*0.55, 0.16, 2.91, 0.16, timber, 0, 0, -d*0.38)
      cyl(x+d*0.25, 1.7, 70, 0.025, 2.18, iron)
    }
  }
  solid(-58, 70, 5.4, 1.94, 3.6)
  for (const s of [-1,1]) {
    for (const d of [-1,1]) cyl(-59+s*0.82, 1.66, 70+d*0.82, 0.15, 3.12, timber)
    box(-59, 3.37, 70+s*0.52, 2.1, 0.13, 1.24, red, 0, 0, s*0.49)
    for (let j=0; j<6; j++) cyl(-59.66+j*0.26, 2.1, 70+s*0.82, 0.065, 0.97, gold)
    box(-59, 2.57, 70+s*0.82, 1.74, 0.105, 0.13, blue)
    box(-56.8, 1.03, 70+s*0.42, 3.04, 0.24, 0.1, red, 0, -0.47)
  }
  for (let j=0; j<5; j++) box(-59.85, 0.34+j*0.27, 70, 0.14, 0.09, 1.62, blue)
  box(-59, 1.55, 70, 1.8, 0.16, 1.8, timber)
  box(-56.8, 0.89, 70, 3.04, 0.085, 0.84, 0xb4c3c5, 0, -0.47)
}
