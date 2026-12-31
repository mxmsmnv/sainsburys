import { terraces, pavements } from './terraces.js'
import * as T from 'three'
import { climate } from './seasons.js'

// A short, walkable composite of Brompton Road and the terraces off Hans Place.
const stone = 0xebe5d7, sandstone = 0xcac4b9, iron = 0x222b2c, brass = 0xb38b53
const red = 0x945336, slate = 0x39434b, green = 0x23534a
const pi = Math.PI

// Reuse the project's licensed London panorama for reflections. Each sash has
// its own crop, curtains, plaster reveal and reflected sky above the meeting rail.
function sashMaterial(street, variant, lit) {
  const canvas = document.createElement('canvas')
  canvas.width = 192
  canvas.height = 320
  const c = canvas.getContext('2d')
  const rect = (x,y,w,h,ink) => { c.fillStyle = ink; c.fillRect(x,y,w,h) }
  rect(0,0,192,320,'#4c4946')
  rect(4,5,184,314,'#b9b0a3')
  rect(10,12,172,305,'#e2ded4')
  rect(16,19,160,290,'#15212c')
  c.save()
  c.beginPath()
  c.rect(18,21,156,283)
  c.clip()
  const gradient = c.createLinearGradient(0,20,0,308)
  gradient.addColorStop(0, lit ? '#b38551' : '#667580')
  gradient.addColorStop(.55,lit ? '#f0ba73' : '#30424a')
  gradient.addColorStop(1,lit ? '#79573b' : '#1a2228')
  rect(0,0,192,320,gradient)
  if (lit) {
    rect(94,0,3,88,'#796040')
    rect(71,85,50,24,'#fff1bb')
    rect(62,107,68,4,'#fffadd')
  }
  for (let i=0; i<5+variant; i++) {
    for (const x of [18+i*5,169-i*5]) {
      rect(x,0,5,310,i%2 ? '#ded6bc72' : '#968b7360')
      rect(x,0,1,310,'#473a3340')
    }
  }
  c.globalAlpha=lit ? .21 : .46
  c.drawImage(street,street.width*(.05+variant*.185),street.height*.32,street.width*.114,street.height*.4,0,0,192,320)
  c.globalAlpha=1
  rect(12,18,168,18+variant*13,'#c0b8a7be')
  for (let y=22; y<36+variant*13; y+=4) rect(14,y,162,1,'#75675994')
  for (const x of [69,121]) rect(x,0,3,320,'#dddacf')
  for (const y of [87,228]) rect(14,y,164,3,'#e1ded5')
  rect(10,151,170,14,'#14181b98')
  rect(10,150,170,9,'#e4e1db')
  c.restore()
  const shadow=c.createLinearGradient(0,0,0,65)
  shadow.addColorStop(0,'#1e1914aa')
  shadow.addColorStop(1,'#1e191400')
  rect(0,0,192,66,shadow)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const mat=new T.MeshLambertMaterial({map})
  if (lit) {
    mat.emissiveMap=map
    mat.emissive.setHex(0xffe1ae)
    mat.onBeforeCompile = shader => {
      shader.uniforms.districtClimate = climate
      shader.fragmentShader='uniform vec4 districtClimate;\n'+shader.fragmentShader.replace(
        '#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= 1.12 - districtClimate.x;')
    }
  }
  return mat
}

export function knightsbridge({ scene, box, cyl, form, plane, orb, solid, sign, contact, light, windows, furniture }) {
  pavements({box,cyl})
  const street=windows.windowFor(0).uniforms.london.value.image
  const panes=Array.from({length:6},(_,i)=>sashMaterial(street,i%4,i>3))
  const lamp=light(0xffebba)
  const arch=new T.TorusGeometry(.5,.055,5,24,pi)
  const dome=new T.SphereGeometry(.5,24,10,0,2*pi,0,pi/2)
  const cap=new T.ConeGeometry(.5,1,4)
  const ring=new T.TorusGeometry(.5,.112,8,36)
  function bay(x,y,z,w,h,s,seed,arched=false) {
    const front=z+s*.075
    box(x,y,z,w+.17,h+.17,.12,0x554b44)
    form(plane,x,y,front,w,h,1,panes[Math.abs(seed)%6],s>0?0:pi)
    box(x,y-h/2-.045,z+s*.09,w+.35,.13,.38,stone)
    box(x,y+h/2+.07,z+s*.055,w+.28,.15,.28,sandstone)
    if (arched) {
      form(arch,x,y+h/2+.11,z+s*.15,w+.1,.74,.92,stone)
      box(x,y+h/2+.43,z+s*.14,.21,.27,.19,stone)
    }
  }
  function rail(x,y,z,w,s) {
    box(x,y,z,w,.13,.73,stone)
    for (const dy of [.17,.81]) box(x,y+dy,z+s*.31,w,.048,.045,iron)
    const n=Math.ceil(w/.18)
    for(let i=0;i<=n;i++) box(x-w/2+i*w/n,y+.45,z+s*.31,.026,.74,.029,iron)
  }
  function crown(x,y,z,w,d) {
    box(x,y,z,w+.26,.13,d+.25,sandstone)
    box(x,y+.17,z,w+.52,.19,d+.52,stone)
    box(x,y+.29,z,w+.56,.07,d+.56,iron)
  }
  function chimney(x,y,z) {
    box(x,y+.78,z,.86,1.55,.74,red)
    box(x,y+1.54,z,1,.16,.86,sandstone)
    for(const a of [-.24,.24]) {
      cyl(x+a,y+1.88,z,.3,.58,0xad5738)
      cyl(x+a,y+2.15,z,.35,.09,0xc8744b)
    }
  }
  function gable(x,y,z,s,w) {
    // Stepped Dutch parapet over a slate mansard.
    for(let n=0;n<5;n++) {
      const width=w*(1-.17*n)
      box(x,y+.22+n*.41,z,width,.42,.46,red)
      box(x,y+.44+n*.41,z,width+.1,.073,.52,0xbd7859)
    }
    for (const k of [-1,1]) bay(x+k*.48,y+.76,z+s*.26,.67,1.04,s,k+3)
    orb(x,y+2.24,z,.27,.34,.27,sandstone)
  }

  // The main commercial building sits on the existing retail podium.
  box(0,10.48,-3.84,24.32,8.12,8.08,0xe8dfca)
  for(const y of [6.84,10.47,13.91]) {
    box(0,y,.4,24.72,.22,.72,sandstone)
    box(0,y+.15,.48,24.82,.079,.82,stone)
    box(0,y-.17,.56,24.72,.052,.35,iron)
  }
  for(let k=-5;k<=5;k++) {
    const x=k*2.12
    bay(x,8.49,.28,1.39,2.08,1,k+11,true)
    bay(x,12.18,.28,1.28,2.14,1,k+7)
    if (k%2===0) rail(x,7.32,.61,1.88,1)
    for(const a of [-1,1]) {
      box(x+a*.91,10.44,.31,.16,6.85,.32,stone)
      for(const y of [7.12,10.15,13.68]) box(x+a*.91,y,.38,.29,.23,.46,stone)
    }
  }
  crown(0,14.43,-3.8,24.41,8.35)
  box(0,15.45,-3.8,23.32,1.52,7.45,slate)
  for(const s of [-1,1]){
    const x=s*10.63
    box(x,15.29,-1.2,3.07,2.4,3.19,stone)
    for(let i=-1;i<=1;i++) bay(x+i*.81,15.41,.46,.55,1.35,1,i+4)
    crown(x,16.44,-1.2,3.19,3.22)
    form(dome,x,16.77,-1.2,3.46,4.22,3.46,green)
    cyl(x,18.93,-1.2,.44,.57,brass)
    cyl(x,19.92,-1.2,.061,1.96,iron)
    orb(x,20.94,-1.2,.21,.25,.21,brass)
    for(let n=0;n<3;n++) chimney(s*(2.03+n*2.52),15.33,-4.72)
    for(let j=-1;j<=1;j++) {
      const u=x+j*.92
      box(u,4.86,.38,.49,.82,.11,iron)
      box(u,4.86,.45,.39,.72,.04,brass)
      box(u,4.86,.485,.32,.63,.04,green)
    }
  }
  // Warm strings of bulbs follow the cornice, as on Brompton Road.
  for (let i=-44;i<=44;i++) for (const y of [6.86,14.62]) {
    orb(i*.276,y,.88,.088,.088,.088,lamp)
  }

  // The rear retail arcade and taller red-brick mansion blocks.
  for(const j of [0,1,2,3,5,6]) {
    const x=-25.5+6*j, h=13.32+(j%3)*.28
    box(x,(7.23+h)/2,35.34,5.99,h-7.23,8.38,j%3===1 ? 0xb7977a : red)
    crown(x,h,35.34,6,8.48)
    box(x,h+.81,35.34,5.93,1.12,7.91,slate)
    chimney(x+2.17,h+.69,35.5)
    for (const s of [-1,1]) {
      const z=35.34+4.28*s
      for (let k=-1;k<=1;k++) for(let f=0;f<3;f++) {
        bay(x+k*1.81,5.18+f*3.23,z,1.19,1.97,s,j*13+k+f*4+3,f===0)
      }
      rail(x,4.04,z+s*.43,5.51,s)
      if (j%2===0) gable(x,h+.19,z,s,4.95)
      for(const dir of [-1,1]){
        box(x+dir*2.81,(h+3.52)/2,z,.22,h-3.52,.34,0xa96b55)
        cyl(x+dir*2.67,8.1,z+s*.19,.075,9.2,iron)
      }
      box(x,3.58,z,5.98,.23,.83,stone)
      // Brass-edged pilasters, kick plates and lamps on the shop arcade.
      for (const edge of [-1,1]) {
        const u=x+edge*2.764
        solid(u,z+s*.24,.36,.31,2.52)
        box(u,1.36,z+s*.187,.227,2.51,.259,iron)
        box(u,1.36,z+s*.331,.042,2.41,.044,brass)
        for (const y of [.266,2.47])box(u,y,z+s*.202,.352,.174,.3,stone)
        box(u,2.082,z+s*.394,.16,.35,.159,lamp)
        for(const y of [1.885,2.274])box(u,y,z+s*.394,.209,.044,.212,iron)
        box(x+edge*1.618, .354,z+s*.144,1.832,.182,.084,iron)
        box(x+edge*1.618, .457,z+s*.157,1.832,.025,.097,brass)
      }
      box(x,2.66,z+s*.37,5.77,.047,.09,brass)
    }
  }
  // Projecting bays, stone window surrounds and roofline of Hans Place.
  for(let i=0;i<7;i++) {
    const x=-25+6*i
    const h=14.62+(i%2)*.41
    box(x,(6.26+h)/2,58.05,5.99,h-6.26,6.72,red)
    box(x,(6.34+h)/2,66,5.98,h-6.34,7.18,red)
    crown(x,h,62,6,15.55)
    box(x,h+1,62,5.9,1.57,14.98,slate)
    chimney(x+2.4,h+1.12,61)
    for(const s of [-1,1]){
      const z=s<0?54.43:69.83
      bay(x-1.12,1.74,z+s*.04,1.93,1.98,s,i)
      terraces({box,orb,cyl,sign,contact,light:lamp},x,i,s)
      box(x-1.12,8.84,z,2.73,11.28,.83,red)
      for(let level=0;level<3;level++) {
        const y=5.03+level*3.38
        for(const k of [-1,1]) bay(x-1.12+k*.591,y,z+s*.46,.92,2.21,s,i+level*2+k,level===2)
        bay(x+1.4,y,z,1.34,2.21,s,i+level)
        box(x-1.12,y-1.37,z+s*.17,2.92,.18,.88,0xbb8466)
      }
      rail(x-1.12,3.74,z+s*.79,2.87,s)
      gable(x,h+.2,z,s,4.68)
    }
  }
  function sideWindows(x,z,s,levels,count,spacing){
    for(const y of levels){
      for(let i=0;i<count;i++){
        const u=z+(i-(count-1)/2)*spacing
        form(plane,x+s*.035,y,u,1.18,1.92,1,panes[(i+Math.floor(y))%6],s*pi/2)
        box(x,y-1,u,.32,.12,1.47,stone)
      }
    }
  }
  for (const [x,s] of [[-28.5,-1],[-4.5,1],[1.5,-1],[13.5,1]])
    sideWindows(x,35.34,s,[5.18,8.41,11.64],3,2.41)
  for(const s of [-1,1]) {
    const x=-7+s*21
    for(const z of [58,66]) sideWindows(x,z,s,[1.77,5.03,8.41,11.79],3,2.03)
    sideWindows(-20.5+s*7,6.8,s,[2.18,5.93],5,2.42)
    sideWindows(-20.5+s*6.73,7,s,[9.68,12.21],5,2.42)
    box(-20.5+s*7,3.88,6.8,.41,.25,12.92,stone)
    for(let i=s>0?-3:-5;i<=3;i++) {
      const wall=s>0?27:-42, z=31+i*6
      for(const y of [1.8,4.4,6.9]) for(const k of [-1,0,1])
        form(plane,wall-s*.08,y,z+1.5*k,1.06,1.61,1,panes[(i+6+k+Math.floor(y))%6],-s*pi/2)
      box(wall,8.2,z,.35,.24,5.99,stone)
    }
  }
  // Finish the long return walls along both side streets.
  for(const s of [-1,1]) for(let j=0;j<10;j++) {
    if (s < 0 || [3, 4, 7, 8].includes(j)) continue
    const x=s<0?-42.17:27.17, z=57+j*6
    const h=6.6+3*((j+(s>0?1:0))%3)
    for(let f=4.69;f<h;f+=3) for(const k of [-1,0,1]){
      form(plane,x-s*.08,f,z+k*1.71,1.15,1.66,1,panes[(j+k+Math.floor(f))%6],-s*pi/2)
    }
    box(x,3.61,z,.69,.15,5.96,stone)
    if(j%2) chimney(x+s*1.32,h,z+2.14)
  }

  // Screen the garage with a colonnaded Portland-stone frontage, leaving the
  // stair tower and parking sign visible from the pedestrian crossing.
  for (const x of [21.8,24.58,27.36,30.14]) {
    box(x,5.67,12.33,2.79,11.34,.36,0xe8dfca)
    for (let f=0;f<3;f++) bay(x,2.05+f*3.48,12.59,1.75,2.25,1,f+Math.floor(x),true)
    box(x+1.32,5.64,12.59,.24,11.18,.5,stone)
  }
  crown(24,11.43,1,16.15,23.6)
  for(let i=0;i<6;i++){
    const z=10-i*4
    box(15.8,5.65,z,.32,11.3,4,0xe8dfca)
    for(const y of [1.98,5.47,8.96]){
      for(const a of [-1,1]) {
        form(plane,15.61,y,z+a*.78,1.28,2.24,1,panes[(i+Math.floor(y)+a)%6],-pi/2)
      }
      box(15.58,y-1.2,z,.49,.16,4,stone)
    }
    box(15.55,5.57,z+1.85,.54,11.1,.32,stone)
  }
  for(let i=-2;i<=2;i++) {
    const x=-20.5+i*2.69
    box(x,10.89,7,2.69,5.38,12.4,red)
    for (const y of [9.68,12.21]) bay(x,y,13.25,1.42,1.75,1,3+i)
    if(i%2===0) chimney(x,13.67,8)
  }
  crown(-20.5,13.61,7,13.82,12.5)

  // Knightsbridge station totem beside the passage and enamel street plates.
  const tx=-5.27, tz=29.93
  solid(tx,tz,.36,.36,3.8)
  cyl(tx,1.7,tz,.12,3.4,iron)
  cyl(tx,.49,tz,.24,.98,iron)
  form(ring,tx,3.43,tz,1.24,1.24,.84,0xcc1d29)
  box(tx,3.43,tz,1.84,.32,.27,0x112769)
  for(const s of [-1,1]) sign('UNDERGROUND',tx,3.43,tz+s*.14,1.72,.3,null,'white',s<0?pi:0,'bold',.69)
  sign('Knightsbridge  →',tx,2.55,tz-.14,1.91,.31,'#112769','white',pi)
  sign('BROMPTON ROAD   SW1X',-11.22,3.91,.38,2.16,.43,'#fff','#151d23')
  sign('HANS PLACE   SW1X',-26.31,2.89,54.38,2.18,.44,'#fff','#151d23',pi)
  // Cast iron pillar boxes with a moulded lip, hinged access door and
  // one public aperture facing the street.
  const pillar = new T.CylinderGeometry(.5,.5,1,36)
  const shutter = new T.CylinderGeometry(.5,.5,1,18,1,true,-.78,1.56)
  const enamel = new T.MeshStandardMaterial({color:0xc81727,roughness:.35,metalness:.21})
  const lettering = document.createElement('canvas')
  lettering.width=256
  lettering.height=320
  const ink = lettering.getContext('2d')
  ink.fillStyle='#f7f3e8'
  ink.fillRect(0,0,256,320)
  ink.fillStyle='#c20e26'
  ink.fillRect(0,0,256,71)
  ink.textAlign='center'
  ink.fillStyle='white'
  ink.font='bold 40px Georgia'
  ink.fillText('Royal Mail',128,49)
  ink.fillStyle='#292526'
  ink.font='bold 26px Arial'
  ink.fillText('Last collection',128,112)
  ink.font='20px Arial'
  ink.fillText('Monday to Friday',128,150)
  ink.fillText('Saturday',128,230)
  ink.font='bold 29px Arial'
  ink.fillText('5.30 pm',128,185)
  ink.fillText('12 noon',128,264)
  ink.font='bold 15px Arial'
  ink.fillText('KNIGHTSBRIDGE   SW1X',128,302)
  const card = new T.CanvasTexture(lettering)
  card.colorSpace=T.SRGBColorSpace
  const notice = new T.MeshLambertMaterial({map:card})
  for (const [x,z,s] of [[-13.95,14.7,1],[10.96,29.71,-1],[-26.39,53.68,-1]]) {
    const angle = s===1?0:pi
    const band = (y,w,h,material) => form(pillar,x,y,z,w,h,w,material)
    band(.76,.596,1.29,enamel)
    band(.196,.607,.35,iron)
    band(.139,.654,.078,iron)
    band(.353,.633,.038,iron)
    band(.393,.609,.021,enamel)
    band(1.366,.632,.048,enamel)
    band(1.412,.685,.052,enamel)
    band(1.46,.718,.048,enamel)
    form(dome,x,1.48,z,.684,.219,.684,enamel)
    form(shutter,x,.857,z,.607,.896,.607,iron,angle)
    form(shutter,x,.857,z,.615,.884,.615,enamel,angle)
    for (const y of [.545,1.134]) {
      cyl(x-s*.22,y,z+s*.217,.046,.124,enamel)
      cyl(x-s*.22,y,z+s*.217,.032,.14,iron)
    }
    box(x,1.178,z+s*.303,.344,.079,.052,iron)
    box(x,1.247,z+s*.307,.378,.049,.137,enamel,0,0,.153*s)
    box(x,1.117,z+s*.29,.356,.019,.092,enamel)
    box(x,.946,z+s*.302,.217,.281,.022,iron)
    form(plane,x,.946,z+s*.315,.194,.254,1,notice,angle)
    box(x+s*.175,.891,z+s*.267,.04,.085,.038,iron)
    orb(x+s*.175,.898,z+s*.287,.023,.023,.012,brass)
    sign('POST',x,1.308,z+s*.313,.233,.064,null,'#ffeac0',angle)
    sign('EⅡR',x,.643,z+s*.316,.266,.144,null,'#e5c488',angle)
    solid(x,z,.61,.61,1.59)
    contact(x,.108,z,1.5,1.32)
  }
  // Garden gateways, traditional lanterns and ironwork.
  for(const z of [83.98,100.02]) for(const x of [-8.95,-6.05]){
    box(x,1.04,z,.58,2.05,.58,sandstone)
    box(x,2.06,z,.78,.21,.78,stone)
    cyl(x,2.37,z,.18,.42,iron)
    box(x,2.87,z,.4,.66,.4,lamp)
    for (const s of [-1,1]) for(const t of [-1,1]) box(x+s*.205,2.88,z+t*.205,.046,.73,.046,iron)
    box(x,2.53,z,.54,.085,.54,iron)
    form(cap,x,3.39,z,.95,.37,.95,iron,pi/4)
    orb(x,3.62,z,.12,.16,.12,brass)
    solid(x,z,.59,.59,3.6)
  }
  for(const z of [85.1,98.9]) for(const x of [-22,-14,-1,7]){
    furniture.bed(x,.175,z,4.4,.88,54)
  }
  for(const s of [-1,1]) sign('HANS PLACE GARDENS',-7.5,2.03,(s<0?84:100)+s*.32,3.4,.43,'#183a30','#ffe3ad',s<0?pi:0)
  return panes
}
