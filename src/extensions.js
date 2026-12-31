import { frenchCourt } from './frenchCourt.js'
import { carParkSite } from './carParkSite.js'
import { landmarks } from './landmarks.js'
import { MeshLambertMaterial, TorusGeometry } from 'three'
import { westPark } from './westPark.js'
import { civic } from './civic.js'
import { highStreet } from './highStreet.js'
import { stations } from './walks.js'

export function extensions(kit) {
  const { scene, plant, box, cyl, sign, form, plane, solid, light, furniture, contact, panes } = kit
  const stone = 0xebe5d7, iron = 0x222b2c, brass = 0xb38b53, pi = Math.PI
  westPark(kit)
  box(-42.15, .047, 84, .36, .105, 60, stone)
  box(60.7,.045,84,66.78,.11,60,0xb8ae9f)
  // Keep both cross streets open. The existing row now has two public faces.
  for (const z of [63,90,111]) {
    const depth = z === 63 ? 18 : z === 90 ? 12 : 6
    solid(30.6,z,6.5,depth,8)
    for (let u=z-depth/2+3;u<z+depth/2;u+=6) {
      box(34,2,u,.13,4,5.98,0x945336)
      box(34,4,u,.33,.19,6,stone)
      for (const v of [-1.72,0,1.72]) {
        box(34.06,2,u+v,.2,2.12,1.45,stone)
        form(plane,34.17,2,u+v,1.22,1.92,1,panes,pi/2)
      }
    }
  }
  for (const z of [78.2,85.8]) {
    box(60.6,.104,z,66.6,.008,.22,0x87604b)
    for (const x of [37,54,69,86]) {
      furniture.lamp(x,z,z<82?1:-1)
      solid(x,z,.25,.25,5)
      const tx=x+(x<60?-1.5:1.5)
      plant(scene,tx,z,1,.78,.1)
      contact(tx,.112,z,2.7,2.7)
    }
  }
  for (const x of [58.4,64.6]) {
    box(x,.104,84,.2,.008,59,0x87604b)
    for (const z of [64,73,94,103]) {
      plant(scene,x,z,1,.73,.1)
      box(x,.106,z,1.4,.006,1.4,iron)
    }
  }
  for (const z of [78,102]) for (const x of [20,-35]) {
    for (let i=-4;i<=4;i++) box(x+i,.016,z,.51,.009,2.1,0xfff9e8)
  }
  for (const [x,z,name] of [[28,73,'BROMPTON WALK'],[28,97,'CADOGAN COURT'],[62.8,79,'HOOPER’S COURT']]) {
    cyl(x,1.42,z,.09,2.84,iron)
    solid(x,z,.12,.12,3)
    box(x,2.57,z,2.5,.43,.108,iron)
    for (const a of [0,pi]) sign(name,x,2.57,z+.06*Math.cos(a),2.46,.39,'#fcf6e9','#2b3034',a)
  }
  civic(kit)
  highStreet(kit)
  landmarks(kit)
  frenchCourt(kit)
  carParkSite(kit)

  // Recessed entrances, separate gates and a projecting illuminated roundel.
  const ring = new TorusGeometry(.5,.11,8,40)
  const red = light(0xce1934), blue = '#102b69', glow = light(0xfff3d2)
  const passage = kit.texture(768,360,ctx=>{
    const fade=ctx.createLinearGradient(0,0,0,360)
    fade.addColorStop(0,'#fff5dc')
    fade.addColorStop(.6,'#7a8794')
    fade.addColorStop(1,'#252e39')
    ctx.fillStyle=fade
    ctx.fillRect(0,0,768,360)
    for(let i=0;i<11;i++){
      const d=1-Math.pow(.84,i),left=310*d,y=165*d
      ctx.strokeStyle='#43566b'
      ctx.lineWidth=2
      ctx.strokeRect(left,y,768-2*left,360-2*y)
      ctx.fillStyle='#fffcee'
      ctx.fillRect(180+170*d,y+4,408-340*d,8-7*d)
      for(const x of [left,768-left-40*(1-d)]){
        ctx.fillStyle='#183778'
        ctx.fillRect(x,123+30*d,40*(1-d),28*(1-d))
      }
    }
    ctx.fillStyle='#20334a'
    ctx.fillRect(270,143,228,79)
    ctx.fillStyle='white'
    ctx.textAlign='center'
    ctx.font='700 20px Inter'
    ctx.fillText('Piccadilly line ↓',384,175)
  })
  const tiles = kit.texture(512,432,(c,w,h)=>{
    c.fillStyle='#b9b4a6'
    c.fillRect(0,0,w,h)
    for(let j=0;j<18;j++) for(let i=-1;i<11;i++){
      const u=i*51.2+(j%2)*25.6, v=j*24
      c.fillStyle=j===10||j===11?(i%2?'#1c2f77':'#24398a'):['#f3efe2','#ece7d8','#f7f4ea'][(i*7+j*3+21)%3]
      c.fillRect(u+1,v+1,49,22)
      c.fillStyle='#ffffff55'
      c.fillRect(u+2,v+2,46,4)
    }
  })
  const gate = new MeshLambertMaterial({color:0xaed2d4,transparent:true,opacity:.42,depthWrite:false})
  for (const {x,name} of stations) {
    const paint = x>0 ? stone : 0x772939
    // A real booking hall behind the opening: tiled walls, a lit ceiling and the way down beyond.
    box(x,5.09,51.3,7,3.5,4.1,paint)
    for (const s of [-1,1]) {
      box(x+s*3.3,1.7,51.3,.4,3.4,4.1,paint)
      form(plane,x+s*3.09,1.66,51.35,3.9,3.32,1,tiles,-s*pi/2)
      box(x+s*3.07,1.18,51.35,.04,.07,3.9,0x1b2c6b)
      box(x+s*3.07,.12,51.35,.05,.24,3.9,iron)
    }
    box(x,.075,51.7,6.2,.06,4.7,0xcac4b9)
    box(x,3.31,51.4,6.2,.06,4,0xe8dfca)
    for (let i=0;i<4;i++) box(x,3.26,49.9+i*.95,4.6,.04,.13,glow)
    box(x,1.65,49.28,6.4,3.3,.1,0x19222a)
    form(plane,x,1.66,49.36,6.2,3.24,1,passage,0)
    // Escalator heads: comb plates, skirting and handrails that turn down out of sight.
    for (const u of [-1.55,-.52,.52,1.55]) {
      box(x+u,.5,49.95,.16,.86,1.15,0x92999b)
      box(x+u,.96,49.98,.09,.07,1.25,iron)
      cyl(x+u,.93,50.59,.1,.09,iron)
    }
    for (const u of [-1.03,0,1.03]) {
      box(x+u,.055,50.05,.86,.03,1,0x80868a)
      box(x+u,.075,50.52,.86,.012,.09,0xffbd24)
    }
    for (const s of [-1,1]) {
      box(x+s*2.5,1.02,50.1,.92,1.72,.42,iron)
      box(x+s*2.5,1.32,50.325,.6,.42,.03,glow)
      box(x+s*2.5,.84,50.325,.6,.2,.03,0x1b2c6b)
    }
    // Canopy with a soffit light, glazed frieze and bronze edge.
    box(x,3.58,53.96,7.14,.3,1.67,iron)
    box(x,3.42,54,6.3,.04,1.3,glow)
    box(x,3.45,54.8,7.16,.035,.05,brass)
    for (const s of [-1,1]) {
      for(let y=0;y<9;y++) box(x+s*3.26,.21+y*.385,53.97,.5,.365,1.47,paint)
      box(x+s*3.26,.12,53.97,.56,.26,1.55,iron)
      sign(s<0?'Way in ↓':'Way out ↑',x+s*1.52,2.9,54.25,2.87,.38,blue,s<0?'white':'#ffe26c')
      for (const u of [-1,0,1]) {
        const a=x+s*(1.47+u*.89)
        box(a,.6,53.6,.2,1.04,1.24,0x92999b)
        box(a,1.14,53.6,.215,.05,1.26,iron)
        box(a,.08,53.6,.23,.1,1.28,iron)
        cyl(a,1.172,53.98,.13,.018,0xffbd24)
        sign(s<0?'↓':'↑',a,.86,54.235,.15,.2,'#13262b','#51f1a3')
        if (u<1||s<0) for (const k of [-1,1]) box(a+s*.445+k*.17,.74,53.6,.27,.86,.022,gate)
      }
      for(const u of [1.6,2.66]) form(plane,x+s*u,5.28,53.37,.92,2.16,1,panes,0)
    }
    // Backing disc, rim and bar give the roundel real depth.
    form(ring,x,5.25,53.5,1.98,1.98,1.1,0xd9d4c8)
    form(ring,x,5.25,53.56,1.88,1.88,1,red)
    sign('UNDERGROUND',x,5.25,53.84,2.65,.43,blue)
    sign(name,x,3.83,54.86,6.72,.56,blue)
    box(x,6.86,51.68,7.24,.21,5,brass)
    solid(x,53.66,7,2.22,7)
  }
  // A corner house turns the terrace where the two rows meet.
  box(95,6.9,52,4,13.8,4,0x945336)
  box(95,13.9,52,4.3,.32,4.3,stone)
  // Layered residential edges beyond the walking area.
  for (const [x,z,angle,count] of [[30,54,0,4],[65,54,0,4],[30,114,pi,9],[94,55,-pi/2,8]]) {
    for(let i=0;i<count;i++){
      if (count === 8 && i >= 3 && i <= 5) continue // The Lumière cinema and the way into Cour des Lilas
      const h=8+((i+count)%3)*2.8, u=x+(angle===-pi/2?0:3.5+i*7), v=z+(angle===-pi/2?3.5+i*7:0)
      const wall=(a,y,offset,w,b,d,m)=>box(u+Math.cos(angle)*a+Math.sin(angle)*offset,y,v-Math.sin(angle)*a+Math.cos(angle)*offset,w,b,d,m,angle)
      if (angle === pi && i >= 3 && i <= 5) {
        // Glazed offices and a recessed lobby on the rear service lane.
        wall(0,6,-2,7,12,4,iron)
        wall(0,12,0,7,.23,.64,stone)
        for (let floor=0;floor<4;floor++) {
          for(let n=-2;n<=2;n++) {
            const dx=n*1.37, y=1.54+floor*3
            form(plane,u-dx,y,v-.1,1.32,2.63,1,panes,pi)
            wall(dx-.67,y,.13,.065,2.85,.11,brass)
          }
          wall(0,floor*3+.1,.12,7,.27,.25,stone)
        }
        if(i===4){
          wall(0,3.05,.53,6.08,.42,1.12,iron)
          sign('CADOGAN  •  OFFICES',u,3.05,v-1.11,5.88,.39,'#222b2c','#fff0c9',pi)
          for(const s of [-1,1]) {
            wall(s*.75,1.39,.14,1.47,2.64,.1,0x32474e)
            wall(s*.13,1.32,.23,.05,.81,.08,brass)
          }
        }
        continue
      }
      wall(0,h/2,-2,7,h,4,[0x945336,0xb08570,stone,0xa96b55][i%4])
      wall(0,h,0,7,.32,.67,stone)
      wall(-2,h+.61,-.8,.7,1.22,.7,0x945336)
      wall(0,1.4,.06,1.34,2.8,.15,[iron,0x224e44,0x472331][i%3])
      wall(0,2.9,.1,1.78,.19,.48,stone)
      wall(0,1,.16,.49,.08,.06,brass)
      for(let y=1.8;y<h-1;y+=2.8) for(const a of [-2.23,0,2.23]){
        if(!a&&y<2)continue
        wall(a,y,.04,1.51,2.16,.15,stone)
        form(plane,u+Math.cos(angle)*a+Math.sin(angle)*.14,y,v-Math.sin(angle)*a+Math.cos(angle)*.14,1.32,1.99,1,panes,angle)
      }
    }
  }
}
