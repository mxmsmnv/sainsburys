import { CylinderGeometry, ExtrudeGeometry, Shape } from 'three'

// Two compressed London frontages, both approached from the south.
export function civic({ scene, plant, box, cyl, orb, sign, form, plane, contact, solid, furniture, texture }) {
  const stone = 0xe8dfca, brick = 0x945336, slate = 0x39434e, iron = 0x232f34
  const octagon = new CylinderGeometry(0.5, 0.5, 1, 8, 1, false, Math.PI / 8)
  const spire = new CylinderGeometry(0, 0.5, 1, 8, 1, false, Math.PI / 8)
  const triangle = new Shape()
  triangle.moveTo(-0.5, 0)
  triangle.lineTo(0, 1)
  triangle.lineTo(0.5, 0)
  triangle.closePath()
  const ridge = new ExtrudeGeometry(triangle, { bevelEnabled: false, depth: 1 })
  function gable(x, y, z, w, h, d, colour) {
    form(ridge, x, y, z - d, w, h, d, colour)
    const angle = Math.atan2(h, w / 2)
    for (const s of [-1, 1]) {
      const length = Math.hypot(h, w / 2) + 0.25
      box(x+s*w/4, y+h/2, z-d/2, length, 0.21, d+0.28, slate, 0, -s*angle)
      box(x+s*w/4, y+h/2, z+0.18, length, 0.24, 0.12, stone, 0, -s*angle)
    }
  }

  // Pointed lights share one leaded-glass pattern. Scale down for the side aisles.
  const glass = texture(512, 640, p => {
    p.beginPath()
    p.moveTo(18, 622)
    p.lineTo(18, 285)
    p.quadraticCurveTo(18, 115, 256, 20)
    p.quadraticCurveTo(494, 115, 494, 285)
    p.lineTo(494, 622)
    p.closePath()
    p.fillStyle = '#253445'
    p.fill()
    p.strokeStyle = '#dfcfaa'
    p.lineWidth = 31
    p.stroke()
    p.clip()
    const colours = ['#366399','#aa4e44','#7eafb8','#efbb64','#407b84','#475585','#e6d09a']
    for (let i=0; i<7; i++) {
      const x = 64+i*64
      p.beginPath()
      p.moveTo(x-32, 630)
      p.lineTo(x-32, 312)
      p.quadraticCurveTo(x-32, 266, x, 244)
      p.quadraticCurveTo(x+32, 266, x+32, 312)
      p.lineTo(x+32, 630)
      p.lineWidth = 9
      p.stroke()
      for (let j=0; j<13; j++) {
        p.fillStyle = colours[(i*2+j*j)%7]
        p.fillRect(x-21, 286+j*25, 42, 20)
      }
    }
    for (const [x,y,r] of [[256,150,89],[110,198,45],[402,198,45]]) {
      p.beginPath()
      p.arc(x,y,r,0,Math.PI*2)
      p.stroke()
      for (let j=0; j<8; j++) {
        const a = j*Math.PI/4
        p.beginPath()
        p.arc(x+Math.sin(a)*r*0.61,y+Math.cos(a)*r*0.61,r*0.22,0,Math.PI*2)
        p.fillStyle = colours[j%7]
        p.fill()
        p.lineWidth = 4
        p.stroke()
      }
    }
  })
  const nave = 45.5
  box(nave, 5.3, 64.5, 16, 10.6, 12, brick)
  solid(nave, 64.65, 16.5, 12.7, 11)
  gable(nave, 10.6, 70.56, 16, 4.5, 12, brick)
  box(nave,15.54,70.57,0.17,1.3,0.2,stone)
  box(nave,15.74,70.57,0.91,0.17,0.2,stone)
  for (const y of [0.45,3.8,10.52]) box(nave,y,64.5,16.3,0.24,12.35,stone)
  form(plane,nave,7.82,70.75,6.04,7.55,1,glass)
  for (const s of [-1,1]) {
    const x = nave+s*5.55
    solid(x,69.85,3.45,3.45,15)
    function drum(y,w,h,c) {
      form(octagon,x,y,69.85,w,h,w,c)
    }
    drum(7.7,3.45,15.4,brick)
    for (let j=0; j<12; j++) drum(0.65+j*1.03,3.56,0.24,stone)
    for (const y of [0.36,12.4,15.3]) drum(y,3.73,0.38,stone)
    for (let i=0; i<8; i++) {
      const a=i*Math.PI/4
      box(x+1.61*Math.sin(a),13.85,69.85+1.61*Math.cos(a),0.71,1.95,0.07,iron,a)
      box(x+1.69*Math.sin(a),13.85,69.85+1.69*Math.cos(a),0.1,2,0.09,stone,a)
    }
    form(spire,x,16.72,69.85,3.74,2.55,3.74,slate)
    cyl(x,18.38,69.85,0.1,1.1,iron)
    orb(x,18.05,69.85,0.32,0.32,0.32,0xc59449)
    for (let j=0; j<4; j++) {
      const z=59.9+j*2.7
      form(plane,nave+s*8.04,6.83,z,2.12,4.86,1,glass,s*Math.PI/2)
      box(nave+s*8,4.8,z+1.29,0.47,9.6,0.4,brick)
    }
    const door = nave+s*1.32
    box(door,1.6,70.66,2.37,3,0.21,stone)
    box(door,1.47,70.79,1.97,2.75,0.12,0x87462a)
    for (const dx of [-0.48,0.48]) {
      box(door+dx,1.47,70.87,0.86,2.49,0.09,0x653822)
      orb(door+dx*0.36,1.24,70.97,0.12,0.12,0.11,0xc79948)
    }
    const garden = nave+s*7.1
    solid(garden,74.22,6.8,2.6,0.48)
    box(garden,0.26,74.22,6.8,0.32,2.6,stone)
    box(garden,0.42,74.22,6.56,0.09,2.38,0x536a3e)
    furniture.bed(garden,0.47,74.22,6.36,2.1,36)
    plant(scene,garden+s*1.44,74.22,1,0.74,0.48)
    furniture.bench(garden-s*1.44,0.1,76.02,1,2.08)
    solid(garden-s*1.44,76.02,2.1,0.74,1.1)
    contact(garden,0.105,74.22,8,4.4)
  }
  sign('HOLY TRINITY',nave,3.39,70.78,4.57,0.55,'#27393c','#f3dfb8')

  // Park Walk inspired school with projecting gabled wings and sash windows.
  const school = 77.5
  box(school,4.96,62.8,21,9.92,8.6,0xae6849)
  solid(school,62.85,21.4,9,10)
  box(school,10.05,62.8,21.4,0.37,8.95,slate)
  for (const s of [-1,1]) {
    const x=school+s*7.65
    box(x,5.23,63.42,5.7,10.46,9.8,brick)
    solid(x,67.93,5.75,1.28,11)
    gable(x,10.46,68.34,5.72,2.24,9.8,brick)
    box(x,11.01,68.41,2.02,0.71,0.15,stone)
    sign(s===1?'1894':'A.D.',x,11.01,68.51,1.81,0.53,'#e7d8bf','#764534')
    box(x,11.68,60,1,2.83,0.74,brick)
    box(x,13.12,60,1.19,0.18,0.91,stone)
    for (const dx of [-0.29,0.29]) cyl(x+dx,13.5,60,0.29,0.62,0xa85937)
  }
  for (let i=-6; i<=6; i++) {
    const wing = Math.abs(i)>3
    const x=school+(wing?Math.sign(i)*7.65+(i-Math.sign(i)*5)*1.59:i*1.34)
    const z=wing?68.32:67.1
    for (let j=0; j<3; j++) {
      if (!j && Math.abs(i)<=1) continue
      const y=1.81+j*3.16
      box(x,y,z+0.04,1.21,2.45,0.12,stone)
      box(x,y,z+0.11,1.01,2.23,0.05,(i+j)%4?0x455666:0x79929e)
      box(x,y,z+0.15,0.055,2.23,0.04,stone)
      for (const dy of [-0.34,0.41]) box(x,y+dy,z+0.15,1.07,0.064,0.04,stone)
      box(x,y-1.21,z+0.09,1.3,0.14,0.29,stone)
    }
  }
  for (const s of [-1,1]) {
    box(school+s*0.77,1.4,67.18,1.51,2.67,0.17,0x194658)
    box(school+s*0.77,1.86,67.28,1.16,1.23,0.04,0x77949c)
    const x=school+s*6.5
    solid(x,76.43,9,0.44,1.6)
    for (let j=-21; j<=21; j++) box(x+j*0.21,0.87,76.43,0.044,1.54,0.044,iron)
    for (const y of [0.28,1.43]) box(x,y,76.43,9,0.07,0.09,iron)
    for (const dx of [-4.28,4.28]) {
      box(x+dx,1,76.43,0.43,1.82,0.43,brick)
      box(x+dx,1.96,76.43,0.52,0.15,0.52,stone)
    }
  }
  box(school,2.88,67.51,4.34,0.17,1.11,slate)
  sign('KNIGHTSBRIDGE PRIMARY',school,3.29,67.23,5.2,0.57,'#194658','#fff6da')

  // Painted hopscotch and a slide with ladder, deck and safety rails.
  box(school,0.105,72.55,21.6,0.01,7.66,0x777976)
  const paint = texture(192,672,p=>{
    let n=0
    for (let row=0; row<7; row++) {
      for (const x of (row%2?[48,144]:[96])) {
        const y=624-row*96
        p.fillStyle=['#ebac37','#2a8393','#cf5034'][n%3]
        p.fillRect(x-45,y-45,90,90)
        p.font='bold 56px sans-serif'
        p.textAlign='center'
        p.fillStyle='#fff'
        p.fillText(String(++n),x,y+20)
      }
    }
  })
  form(plane,83.5,0.124,72.57,1.62,5.67,1,paint,0,0,-Math.PI/2)
  solid(71.62,72.6,4.54,1.55,2.6)
  box(71.62,0.127,72.6,5.6,0.03,3.3,0x437972)
  box(70.13,1.65,72.6,1.42,0.14,1.4,0xb97a49)
  for (const s of [-1,1]) {
    for (const dx of [-0.63,0.63]) cyl(70.13+dx,1.54,72.6+s*0.62,0.12,2.85,0xebac37)
    box(70.13,2.35,72.6+s*0.62,1.36,0.12,0.12,0xcf5034)
    box(72.28,1.08,72.6+s*0.56,3.3,0.24,0.1,0xebac37,0,-0.46)
  }
  for (let i=1; i<6; i++) box(69.5,0.12+i*0.29,72.6,0.09,0.08,1.2,iron)
  box(72.28,0.91,72.6,3.31,0.12,1.13,0xcf5034,0,-0.46)
  form(spire,70.13,3.31,72.6,2.37,0.83,2.37,0x2a8393)
}
