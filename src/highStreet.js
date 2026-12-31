import { shopWindows } from './shopWindows.js'

// A compressed Brompton Road. Both long shop windows face the promenade.
export function highStreet({ box, cyl, orb, sign, form, plane, windows, light, contact, solid, furniture, texture, panes }) {
  const pi = Math.PI, cream = 0xebe5d7, sandstone = 0xd3a974, iron = 0x222b2c
  const slate = 0x39434b, brass = 0xb38b53, copper = 0x517d71, red = 0x945336
  const lamp = light(0xffe4ad), green = 0x164336, claret = 0x712734
  const dress = shopWindows({ box, orb, cyl, sign, form, plane, windows, light })
  const front = 90.8, rear = 107.5, mid = (front + rear)/2, depth = rear-front
  const bay = 5.55

  function sash(x,y,z,angle,i) {
    const s = Math.sin(angle), c = Math.cos(angle)
    if (panes) form(plane,x,y,z,1.24,1.93,1,panes,angle)
    else {
      box(x,y,z,1.23,1.87,.06,i%5 ? 0x455662 : lamp,angle)
      box(x+.04*s,y,z+.04*c,.055,1.9,.05,cream,angle)
      box(x+.04*s,y,z+.04*c,1.26,.07,.05,cream,angle)
    }
    box(x,y-.98,z,1.47,.115,.32,cream,angle)
  }

  // Each slab shares its party walls. Keep the end elevations and service lane furnished.
  function building(x,n,floors,paint,side,style) {
    const width = bay*n, h = 3.6+2.8*floors, end = x+side*width/2
    box(x,h/2,mid,width,h,depth,paint)
    solid(x,mid-.18,width,depth+.6,h)
    box(x,h+.08,mid,width,.18,depth+.38,slate)
    box(x,h-.2,mid,width,.2,depth+.45,cream)
    box(x,3.4,mid,width,.15,depth+.4,cream)
    if(side) box(end,h-.18,mid,.31,.19,depth,cream)
    if(side) box(end,3.4,mid,.31,.15,depth,cream)
    for (let j=0;j<floors;j++) {
      const y = 4.85+2.8*j
      for (let k=0;k<2*n;k++) {
        const X = x+(k+.5-n)*bay/2
        sash(X,y,rear+.06,0,j+3*k)
        sash(X,y,front-.08,pi,2*j+k)
        box(X,y+1.06,front-.12,1.51,.14,.28,style==='arcade' ? sandstone : cream)
        if (style==='hotel' || j===0) {
          box(X,y-.89,front-.27,1.85,.13,.56,cream)
          box(X,y-.23,front-.52,1.82,.063,.07,iron)
          for(let q=-4;q<=4;q++) box(X+.215*q,y-.56,front-.52,.035,.65,.035,iron)
        }
      }
      if(side) for(let k=-3;k<=3;k++) sash(end+.06*side,y,mid+2.26*k,side*pi/2,3*j+k+3)
    }
    if(side) for(let k=-3;k<=3;k++) {
      sash(end+.06*side,1.78,mid+2.26*k,side*pi/2,k+3)
      box(end+.08*side,2.84,mid+2.26*k,.22,.17,1.55,cream)
    }
    for(let j=0;j<n;j++) {
      const X=x+(j-(n-1)/2)*bay
      sash(X-1.09,1.72,rear+.06,0,j+2)
      box(X+1.15,1.41,rear+.04,1.44,2.65,.16,cream)
      box(X+1.15,1.36,rear+.14,1.23,2.52,.08,green)
      box(X+1.53,1.19,rear+.2,.06,.36,.07,brass)
      box(X+1.15,2.19,rear+.19,.92,.56,.035,slate)
      box(X,h+.54,rear-2,1.09,1.2,.66,red)
      for(const a of [-.31,0,.31]) cyl(X+a,h+1.34,rear-2,.255,.49,0xaf633c)
    }
    return h
  }

  function fascia(x,w,title,trim,y=2.99) {
    box(x,y,front-.27,w,.74,.52,trim)
    for(const s of [-1,1]) box(x,y+.32*s,front-.55,w,.043,.057,brass)
    const label=texture(1024,128,(c,W,H)=>{
      c.fillStyle='#ffe7b0'
      c.font='bold 79px Georgia, serif'
      c.textAlign='center'
      c.textBaseline='middle'
      c.fillText(title,W/2,H*.54,W*.94)
    })
    form(plane,x,y,front-.566,w-.22,.57,1,label,pi)
  }

  function shop(x,kind,trim) {
    box(x,1.51,front-.025,bay,2.85,.09,trim)
    dress(x,front-.08,pi,1.5,kind,trim)
    box(x-1.82,1.23,front-.5,.045,.43,.054,brass)
    for(const a of [-1,1]) box(x+a*2.696,1.41,front-.23,.15,2.64,.46,trim)
  }

  function awning(x,trim,stripes) {
    for(let k=-7;k<=7;k++) {
      const color = stripes && k%2 ? cream : trim
      box(x+k*.35,2.62,front-1.08,.35,.059,1.37,color,0,0,-.22)
      box(x+k*.35,2.38,front-1.74,.35,.19,.06,color)
    }
  }

  const west=39.95, hotel=83.05
  const roof=building(west,2,4,0xc59162,-1,'arcade')
  for(const s of [-1,1]) {
    shop(west+s*bay/2,s<0 ? 5 : 3,green)
    awning(west+s*bay/2,green,false)
  }
  fascia(west,11.1,'B R O M P T O N    A R C A D E',green)
  // Lanterns and terracotta ribs around the tall arched bays.
  for(let k=-2;k<=2;k++) {
    const x=west+k*bay/2
    box(x,8.91,front-.19,.32,11.1,.43,sandstone)
    for(const y of [3.55,6.32,9.12,11.92,14.42]) box(x,y,front-.23,.57,.25,.49,cream)
    for(let j=0;j<27;j++) orb(x,3.76+.396*j,front-.438,.078,.078,.078,lamp)
    if(k%2===0) {
      cyl(x-k*.56,roof+.52,front+1.27,2.26,1.12,sandstone)
      cyl(x-k*.56,roof+1.07,front+1.27,2.51,.17,cream)
      orb(x-k*.56,roof+1.15,front+1.27,2.5,2.65,2.5,copper)
      cyl(x-k*.56,roof+2.61,front+1.27,.42,.71,brass)
      orb(x-k*.56,roof+3,front+1.27,.29,.39,.29,brass)
    }
    if(k===2) continue
    for(let i=-6;i<=6;i++) {
      const a=i*pi/13
      box(x+bay/4+1.12*Math.sin(a),5.17+1.12*Math.cos(a),front-.22,.286,.24,.32,i===0 ? cream : sandstone,0,-a)
    }
  }
  for(const y of [6.45,11.93,14.76]) {
    box(west,y,front-.31,11.19,.13,.42,sandstone)
    for(let i=-22;i<=22;i++) orb(west+i*.247,y,front-.54,.087,.087,.087,lamp)
  }

  const chemist=48.275, florist=53.825
  building(chemist,1,2,cream,0,'shop')
  building(florist,1,3,red,1,'shop')
  shop(florist,0,0x334257)
  awning(florist,0x334257,true)
  fascia(florist,bay,'LILY   &   MOSS',0x334257)
  for(const d of [-1,1]) {
    const x=florist+d*1.67
    box(x,.36,89.83,1.43,.52,.69,iron)
    solid(x,89.83,1.43,.69,.77)
    furniture.bed(x,.63,89.83,1.34,.6,12)
  }

  // Medicine cabinets and a projecting illuminated cross.
  const mint=0x236458, cross=light(0x62f992)
  fascia(chemist,bay,'HANS   PHARMACY',mint)
  // The dispensary behind the glass is furnished in shopRooms.js.
  windows.room('pharmacy',{X:chemist,Z:front-.08,angle:pi,w:5.2,glass:[[0,1.5,5.2,2.4]]})
  box(chemist,.3,front-.24,5.4,.34,.16,mint)
  for(const x of [-2.66,-2.35,-1.15,.75,2.66]) box(chemist+x,1.42,front-.24,.09,2.56,.16,mint)
  for(const y of [2.2,2.66]) box(chemist,y,front-.24,5.4,.07,.14,mint)
  box(chemist-1.35,1.23,front-.35,.045,.43,.06,brass)
  for(const y of [.62,1.06]) {
    box(chemist+.8,y,front-.36,3.43,.03,.2,brass)
    for(let k=0;k<14;k++) {
      if((k*5+Math.round(y*9))%7===0) continue
      const x=chemist-.72+.225*k, h=.17+.06*((k*3)%4)
      box(x,y+.015+h/2,front-.35,.13,h,.1,[0xf4eee2,mint,claret,0x49648a,0xe8b93e][(k>>1)%5])
      box(x,y+.015+h*.55,front-.402,.1,h*.3,.008,0xffffff)
    }
  }
  form(plane,chemist+.8,1.5,front-.47,3.43,1.87,1,windows.displayGlass,pi)
  box(chemist+2.22,3.56,front-.89,.065,.066,1.79,iron)
  for(const [w,h] of [[.91,.3],[.3,.91]]) box(chemist+2.22,3.14,front-1.38,.19,h,w,cross)

  const eaves=building(hotel,2,5,red,1,'hotel')
  for (let j=0;j<5;j++) box(hotel,3.7+j*2.8,front-.13,11.1,.19,.29,cream)
  for (const s of [-1,1]) {
    const x=hotel+s*4.19
    for (let j=0;j<5;j++) {
      const y=4.85+2.8*j
      for(const u of [-1,1]) box(x+u*.86,y,front-.17,.21,2.81,.33,cream)
      box(x,y+1.18,front-.18,2.17,.19,.38,cream)
    }
    // Stepped mansard caps above the two projecting bays.
    for(let j=0;j<10;j++) box(x,eaves+.18+.31*j,front+1.3,2.62-.234*j,.33,2.62-.234*j,slate)
    cyl(x,eaves+3.48,front+1.3,.062,1.3,brass)
    orb(x,eaves+4.16,front+1.3,.24,.31,.24,brass)
    box(x,1.63,front-.12,2.61,3.04,.24,cream)
    form(plane,x,1.61,front-.3,2.24,2.55,1,windows.displayGlass,pi)
    for (const d of [-1,1]) box(x+d*.37,1.61,front-.31,.06,2.55,.1,iron)
    const post=hotel+2.42*s
    cyl(post,1.55,88.48,.22,2.9,iron)
    solid(post,88.48,.46,.46,3)
    for (const y of [.29,2.76]) cyl(post,y,88.48,.36,.33,brass)
    box(hotel+.71*s,1.44,front-.12,1.39,2.68,.3,brass)
    form(plane,hotel+.71*s,1.46,front-.26,1.21,2.46,1,windows.displayGlass,pi)
    box(hotel+.18*s,1.31,front-.4,.063,.66,.08,brass)
    box(hotel+1.92*s,2.24,front-.31,.38,.61,.41,iron)
    box(hotel+1.92*s,2.24,front-.33,.28,.49,.42,lamp)
  }
  windows.room('lobby',{X:hotel,Z:front-.16,angle:pi,w:10.8,depth:3.2,height:3,openings:[[-4.19,2.24,.34,2.88],[4.19,2.24,.34,2.88],[-.71,1.21,.23,2.69],[.71,1.21,.23,2.69]]})
  box(hotel,.114,89.03,3.14,.026,3.47,claret)
  box(hotel,3,89.43,5.68,.35,2.74,iron)
  box(hotel,3.2,89.43,5.76,.075,2.81,brass)
  sign('THE CADOGAN COURT',hotel,3,88.04,5.27,.34,'#222b2c','#ffe5aa',pi)
  for(let k=-5;k<=5;k++) cyl(hotel+k*.43,2.81,88.44,.114,.04,lamp)

  for(const [x,title,trim,paint,kind] of [
    [69.175,'C A F É    R O S A',claret,0xc58a71,6],
    [74.725,'MAISON   DU   PAIN',0x26465b,cream,2],
  ]) {
    building(x,1,kind===6 ? 3 : 2,paint,kind===6 ? -1 : 0,'shop')
    shop(x,kind,trim)
    fascia(x,bay,title,trim)
    awning(x,trim,true)
    for(const u of [-1.3,1.3]) {
      const X=x+u, z=88.24
      contact(X,.105,z,2.45,1.39)
      solid(X,z,1.99,.78,1.03)
      cyl(X,.16,z,.47,.1,iron)
      cyl(X,.51,z,.09,.69,iron)
      cyl(X,.852,z,.76,.065,brass)
      cyl(X,.89,z,.74,.024,cream)
      cyl(X,.976,z,.094,.16,trim)
      for(const s of [-1,1]) {
        const seat=X+s*.683
        cyl(X+s*.22,.922,z,.19,.028,0xffffff)
        cyl(X+s*.22,.989,z,.12,.108,0xffffff)
        cyl(X+s*.22,1.046,z,.098,.01,0x472c20)
        cyl(seat,.561,z,.51,.078,trim)
        for(const d of [-1,1]) {
          box(seat+s*.206,.55,z+d*.154,.045,.9,.05,iron)
          box(seat-s*.175,.34,z+d*.154,.045,.48,.05,iron)
        }
        box(seat+s*.207,.939,z,.047,.18,.43,trim)
      }
    }
  }
}
