import * as T from 'three'
import { person } from './people.js'
import { fx } from './sound.js'
import { money } from './ShoppingCart.js'

const pi = Math.PI
const drinks = [
  { name: 'Flat white', cost: 280, coffee: 0xae6a39, milk: true },
  { name: 'Americano', cost: 240, coffee: 0x502711 },
  { name: 'Cappuccino', cost: 295, coffee: 0xc48b5c, milk: true },
]
const pastries = [
  { name: 'Butter croissant', cost: 155 },
  { name: 'Blueberry muffin', cost: 195 },
  { name: 'Chocolate cookie', cost: 145 },
]
const dark = 0x302721, bronze = 0xbb7740, oak = 0xb97a49, cream = 0xfff2d7, pine = 0x153d36

// The bar, case and cakes share the store's instanced geometry.
function fittings({ box, orb, cyl, form, plane, sign, solid, light, contact, texture }) {
  const warm = light(0xffe1a3)
  const glass = new T.MeshBasicMaterial({ color: 0xbce6e5, transparent: true, opacity: .12, depthWrite: false })
  const cup = new T.CylinderGeometry(.5, .38, 1, 18)
  box(-8.69, 1.9, -23.51, 3.47, 3.8, .18, pine)
  for (let i = 0; i < 27; i++) {
    box(-10.36 + i * .129, 1.54, -23.4, .113, 3.01, .046, [0xaa754e,oak,0x995e39][i%3])
  }
  const menu = texture(1024, 384, ctx => {
    ctx.fillStyle = '#173d37'
    ctx.fillRect(0,0,1024,384)
    for (const [i, list] of [drinks,pastries].entries()) {
      const x = 32 + i*512
      ctx.fillStyle = '#ffc47b'
      ctx.font = '800 44px Nunito, Arial'
      ctx.fillText(i ? 'Freshly baked' : 'Barista coffee', x, 63)
      ctx.fillRect(x,87,444,2)
      ctx.fillStyle = '#fff8e8'
      ctx.font = '700 34px Nunito, Arial'
      list.forEach(({ name,cost }, j) => {
        ctx.fillText(name,x,158+j*79,322)
        ctx.fillText(money(cost),x+342,158+j*79)
      })
    }
  })
  box(-8.7,2.25,-23.32,3.24,1.22,.08,dark)
  form(plane,-8.7,2.25,-23.27,3.18,1.17,1,menu)
  box(-8.68,3.23,-22.06,3.45,.59,.74,pine)
  sign('Café & Bakery',-8.68,3.23,-21.678,3.35,.54,'#153d36','#fff3d7',0,'bold',.78)
  box(-8.68,2.944,-22.06,3.45,.03,.76,bronze)
  for (const x of [-10.05,-9.11,-8.17,-7.26]) {
    cyl(x,3.76,-22.06,.021,.5,dark)
    cyl(x,2.92,-22.06,.15,.031,warm)
  }
  // Travertine worktop, timber battens, charcoal skirting.
  solid(-8.68,-22.66,3.42,2.15,1.5)
  contact(-8.68,.009,-21.93,4.2,1.9)
  box(-8.68,.46,-21.97,3.37,.91,.74,dark)
  for(let i=0;i<41;i++) box(-10.32+i*.082,.515,-21.588,.062,.79,.042,i%2?oak:bronze)
  box(-8.68,.936,-21.96,3.45,.072,.85,cream)
  box(-8.68,.889,-21.555,3.4,.016,.027,warm)
  // Three tiers behind glass. Staggered crescent segments give the croissants a curved profile.
  box(-9.55,1.316,-21.59,1.53,.68,.012,glass)
  for(const s of [-1,1]) {
    box(-9.55+s*.764,1.316,-21.925,.012,.68,.67,glass)
    for(const z of [-22.25,-21.585]) box(-9.55+s*.764,1.315,z,.02,.68,.02,dark)
  }
  box(-9.55,1.66,-21.925,1.58,.028,.72,dark)
  for(let i=0;i<3;i++) {
    const y=1.005+.217*i
    box(-9.55,y,-21.93,1.51,.022,.611,0x56422e)
    box(-9.55,y+.009,-21.622,1.51,.05,.01,bronze)
    box(-9.55,y+.19,-21.655,1.5,.01,.018,warm)
    sign(pastries[i].name+'   '+money(pastries[i].cost),-9.55,y+.019,-21.577,.61,.079,'#fffae9','#302721',0,'bold',.57)
    for(let k=0;k<12;k++) {
      const x=-10.16+(k%6)*.246, z=-21.781-Math.floor(k/6)*.254
      if (i===0) {
        for(let f=-3; f<=3; f++) {
          const a=Math.abs(f)
          orb(x+f*.025,y+.056-a*.006,z+.007*f*f,.066-a*.006,.084-a*.015,.132-a*.023,a%2?0xca711d:0xe7973f,-f*.195)
        }
      } else if (i===1) {
        form(cup,x,y+.055,z,.127,.082,.127,0x663722)
        orb(x,y+.102,z,.156,.08,.145,0xd39750)
        for(let f=0;f<5;f++)orb(x+.049*Math.cos(f*2.5),y+.131,z+.044*Math.sin(f*2.5),.023,.018,.026,0x503444)
      } else {
        cyl(x,y+.027,z,.161,.028,0xcb8442)
        for(let f=0;f<8;f++) orb(x+.055*Math.cos(f*2.5),y+.042,z+.047*Math.sin(f*3.37),.021,.009,.024,0x522d1a)
      }
    }
  }
  // Two-group espresso machine, steam wand, stacked takeaway cups, payment reader.
  box(-7.46,1.37,-22.17,.78,.36,.305,0x2b2b2c)
  box(-7.46,1.292,-22.02,.81,.119,.235,0x86847f)
  for(let i=0;i<2;i++){
    const x=-7.65+i*.37
    cyl(x,1.186,-21.99,.124,.091,0x6b6862)
    cyl(x,1.127,-21.99,.032,.029,dark)
    box(x,1.015,-21.992,.347,.074,.37,0x232222)
    for(let j=0;j<4;j++) cyl(x-.094+j*.063,1.298,-21.889,.032,.022,j===0?warm:0x222222,pi/2)
    for(let j=0;j<6;j++)form(cup,x,1.608+j*.022,-22.136,.1,.104,.1,cream)
  }
  cyl(-7.881,1.159,-22.017,.014,.201,0x909698,-.18)
  for(let j=0;j<3;j++) {
    const x=-8.63+j*.124
    form(cup,x,1.046,-22.125,.108,.139,.108,pine)
    for(let k=0;k<4;k++)cyl(x-.029+k*.018,1.156,-22.125,.009,.112,cream,(k-1.5)*.14)
  }
  box(-8.038,1.006,-21.715,.182,.073,.154,dark)
  box(-8.038,1.086,-21.715,.165,.17,.053,dark,0,0,-.25)
  sign('Tap to pay',-8.038,1.093,-21.667,.139,.083,'#0e5340','#ffffff',0,'bold',.28)
  // Booth and a table with a second seat, leaving the aisle by checkout open.
  solid(-5.91,-22.396,1.69,2.12,1.12)
  box(-5.91,.357,-23.002,1.65,.7,.56,pine)
  box(-5.91,.785,-23.217,1.65,.64,.16,pine)
  for(let j=0;j<12;j++)box(-6.652+j*.135,.78,-23.135,.119,.62,.044,0x255249)
  box(-5.91,.49,-22.925,1.65,.147,.522,0x416957)
  cyl(-5.91,.76,-22.203,.842,.053,oak)
  cyl(-5.91,.376,-22.203,.085,.735,dark)
  cyl(-5.91,.035,-22.203,.517,.054,dark)
  cyl(-5.91,.459,-21.533,.391,.079,pine)
  for(const s of [-1,1])for(const q of [-1,1])cyl(-5.91+s*.133,.213,-21.533+q*.128,.03,.445,dark,s*.12)
  contact(-5.91,.005,-22.203,2.38,2.45)
  form(cup,-6.12,.87,-22.416,.124,.16,.124,cream)
  for(let i=0;i<9;i++) {
    orb(-6.12+.046*Math.sin(i*2.4),1.016,-22.416+.046*Math.cos(i*2.4),.058,.216,.044,i%2?0x75943f:0x47643e,i*2.4,.37)
  }
  cyl(-5.91,3.144,-22.36,.015,1.7,dark)
  form(cup,-5.91,2.246,-22.36,.405,.252,.405,bronze,0,0,pi)
  cyl(-5.91,2.117,-22.36,.399,.016,warm)
}

function serving(scene) {
  const cup = new T.Group(), pastry = new T.Group()
  scene.add(cup,pastry)
  function mesh(parent, shape, shade, x=0,y=0,z=0) {
    const item = new T.Mesh(shape, new T.MeshStandardMaterial({color:shade}))
    parent.add(item)
    item.position.set(x,y,z)
    return item
  }
  const ring = new T.TorusGeometry(.046,.003,8,36)
  mesh(cup,new T.CylinderGeometry(.046,.032,.105,36),pine).material.side=T.DoubleSide
  mesh(cup,ring,cream,0,.0525).rotation.x=pi/2
  mesh(cup,new T.CylinderGeometry(.044,.039,.049,36),bronze)
  const coffee = mesh(cup,new T.CylinderGeometry(.043,.032,.04,36),0x87451c,0,.026)
  const milk = new T.Group()
  cup.add(milk)
  const dot = new T.SphereGeometry(1,14,10)
  for (let j=0;j<4;j++) for(const side of [-1,1]) {
    const leaf=mesh(milk,dot,cream,side*(.011-j*.002),.046,j*.012-.019)
    leaf.scale.set(.013-j*.001,.0014,.006)
    leaf.rotation.y=side*.4
  }
  const plate=mesh(pastry,new T.CylinderGeometry(.122,.089,.014,30),cream)
  const choices=pastries.map(()=>{
    const g=new T.Group()
    plate.parent.add(g)
    return g
  })
  for(let i=-4;i<=4;i++){
    const j=Math.abs(i)
    const flake=mesh(choices[0],dot,j%2?0xcb731f:0xe79944,i*.019,.043-j*.004,i*i*.004-.022)
    flake.scale.set(.027-j*.002,.037-j*.005,.059-j*.009)
    flake.rotation.y=-i*.225
  }
  mesh(choices[1],new T.CylinderGeometry(.057,.041,.062,20),0x6b3820,0,.039)
  mesh(choices[1],dot,0xda9a53,0,.074).scale.set(.069,.036,.068)
  mesh(choices[2],new T.CylinderGeometry(.079,.073,.021,26),0xce863a,0,.0175)
  for(let j=0;j<11;j++){
    const x=.048*Math.cos(j*2.54),z=.05*Math.sin(j*3.34)
    mesh(choices[1],dot,0x503444,x,.104-(x*x+z*z)*4,z).scale.set(.009,.007,.009)
    mesh(choices[2],dot,0x532413,x,.028,z).scale.set(.008,.006,.008)
  }
  pastry.position.set(-6.028,.795,-22.108)
  const stream=mesh(scene,new T.CylinderGeometry(.003,.002,.052,8),0x64320f,-7.65,1.092,-21.99)
  const card=mesh(scene,new T.BoxGeometry(.086,.054,.002),0x135985)
  mesh(card,new T.BoxGeometry(.013,.009,.001),0xe7be6d,-.025,.005,.001)
  mesh(card,new T.BoxGeometry(.083,.006,.001),0x51c1c8,0,-.016,.001)
  const clear=()=>{ cup.visible=pastry.visible=stream.visible=card.visible=false }
  clear()
  return {
    cup,coffee,milk,pastry,stream,card,clear,
    select(drink,food){
      coffee.material.color.setHex(drink.coffee)
      milk.visible=!!drink.milk
      choices.forEach((g,i)=>{g.visible=i===food})
    },
  }
}

export function cafe(api) {
  const { scene, avatar } = api
  fittings(api)
  const barista = person(scene,avatar,'Female_Adult_14',{dye:pine,hem:.9})
  barista.root.position.set(-8.16,0,-22.693)
  barista.root.rotation.y=pi
  const order=serving(scene)
  const dialog=document.createElement('dialog')
  dialog.id='cafe'
  dialog.setAttribute('aria-label','Café and bakery')
  const options=list=>list.map(({name,cost},i)=>'<option value="'+i+'">'+name+' · '+money(cost)+'</option>').join('')
  dialog.innerHTML=`<header><h2>Café &amp; Bakery</h2><button aria-label="Close café" id="leaveCafe"></button></header>
    <div class="menu">
      <label>Barista coffee<select id="drink">${options(drinks)}</select></label>
      <label>From the bakery<select id="pastry"><option value="-1">Just coffee</option>${options(pastries)}</select></label>
      <small>Eat in · Paid separately from your shopping</small>
    </div>
    <output aria-live="polite"></output><button id="cafeAction"></button>`
  document.body.append(dialog)
  const action=dialog.querySelector('#cafeAction'), status=dialog.querySelector('output')
  const drink=dialog.querySelector('#drink'), pastry=dialog.querySelector('#pastry')
  const view=new T.PerspectiveCamera(61,1,.012,80)
  const bounds=new T.Box3(new T.Vector3(-10.36,0,-22.66),new T.Vector3(-6.95,3.53,-21.55))
  const v=(...a)=>new T.Vector3(...a)
  const smooth=T.MathUtils.smoothstep
  let state, t=0, number=0, hands, total, menuDrink, side, bin, binVisible
  function change(next, label, message='') {
    state=next
    t=0
    dialog.dataset.state=state
    status.textContent=message
    action.hidden=!label
    action.textContent=label || ''
  }
  function choose(){
    menuDrink=drinks[drink.value]
    side=Number(pastry.value)
    total=money(menuDrink.cost+(pastries[side]?.cost||0))
    change('order','Tap card · '+total)
  }
  function step(){
    if(state==='order'){
      order.select(menuDrink,side)
      change('brew',null,'Paying by card…')
    } else if(state==='ready') {
      change('sip',null,menuDrink.name+' · '+total+' paid')
      fx('lift')
    } else if (state==='done') dialog.close()
  }
  drink.onchange=pastry.onchange=choose
  action.onclick=step
  dialog.querySelector('#leaveCafe').onclick=()=>dialog.close()
  dialog.onkeydown=e=>{
    if(e.code==='KeyE'&&!e.repeat&&e.target.tagName!=='SELECT') {
      e.preventDefault()
      step()
    }
  }
  dialog.onclose=()=>{
    order.clear()
    hands.brace(null)
    hands.hide()
    hands.home()
    bin.visible=binVisible
    state=null
  }
  function animate(dt,p){
    const open=dialog.open
    barista.root.visible=open || (p.z < -6 && p.x < 7)
    if(!barista.root.visible)return
    number+=dt
    const wave=Math.sin(number*1.5)
    barista.pose(dt,0,0,open ? .04 : .22*wave)
    const stretch=state==='brew' ? smooth(t,.9,1.55)-smooth(t,3.05,3.56) : 0
    barista.arm(-1,barista.world(-.233-.211*stretch,1.098+.063*stretch+.015*wave,-.375-.118*stretch))
    barista.arm(1,barista.world(.243,1.093+.024*wave,-.392))
    if (!open) return
    view.aspect=innerWidth/innerHeight
    view.fov=view.aspect<1 ? 78 : 60
    view.updateProjectionMatrix()
    const prev=t
    t+=dt
    const cue=(at,sound)=>{ if(prev<at&&t>=at) fx(sound) }
    const { cup,card,coffee,milk,stream } = order
    if (state==='order') {
      view.position.set(-8.16,1.57,-20.69)
      view.lookAt(view.aspect<1?-8.15:-7.67,view.aspect<1?1.03:1.42,-22.69)
    }
    if (state==='brew') {
      const move=smooth(t,0,.39)
      view.position.set(-8.16,1.57,-20.69-.607*move)
      view.lookAt(-8+.251*smooth(t,1.15,1.95),1.42-.265*move,-22.02)
      cue(.67,'tap')
      cue(1.41,'espresso')
      if(t>=.67&&prev<.67)status.textContent=total+' paid · Preparing your '+menuDrink.name.toLowerCase()+'…'
      card.visible=t<1.26
      if(card.visible){
        const push=smooth(t,.13,.6)-smooth(t,.86,1.255)
        card.position.set(-7.935-.08*push,.948+.189*push,-21.409-.184*push)
        card.rotation.x=-.36-.39*push
        const corner=card.localToWorld(v(.035,-.009,.002))
        hands.brace(view.position)
        hands.set('right',null,hands.pinch('right',corner),smooth(t,.04,.32)-smooth(t,.95,1.25))
      } else hands.hide()
      cup.visible=t>=1.26
      cup.position.set(-7.65,1.108,-21.99)
      cup.rotation.x=0
      stream.visible=t>1.44&&t<3.1
      const fill=smooth(t,1.42,3.1)
      coffee.position.y=-.026+.051*fill
      milk.position.y=-.052+.052*fill
      if(t>3.37) {
        fx('place')
        order.pastry.visible=side>=0
        change('ready','Drink coffee',menuDrink.name+(side<0?'':' & '+pastries[side].name)+' · Paid '+total)
      }
    }
    if(state==='ready'||state==='sip'||state==='done'){
      const sip=state==='sip'
      const up=sip?smooth(t,.42,1.41)-smooth(t,2.06,2.98):0
      const tilt=sip?smooth(t,1.28,1.87)-smooth(t,1.98,2.5):0
      view.position.set(-5.91,1.226-.03*up,-21.556)
      view.lookAt(-5.91,.799+.197*up,-22.15)
      cup.position.set(-5.833-.071*up,.841+.236*up,-22.094+.408*up)
      cup.rotation.x=tilt*.68
      if(sip){
        cue(1.54,'sip')
        cue(2.95,'place')
        const grip=smooth(t,0,.405)-smooth(t,3.04,3.54)
        hands.brace(view.position)
        hands.set('right',null,{at:cup.position,axis:v(0,1,0).applyQuaternion(cup.quaternion),palm:v(-1,0,0),radius:.041,seat:.074},grip)
        const consumed=smooth(t,1.42,2.19)
        coffee.position.y=.025-.036*consumed
        milk.position.y=-.036*consumed
        if(t>=3.55) {
          hands.hide()
          change('done','Back to shopping',menuDrink.name+' · Paid '+total)
        }
      }
    }
  }
  return {
    animate,view,
    get open(){return dialog.open},
    hit:ray=>ray.intersectsBox(bounds),
    nearby:p=>p.x>=-9.82&&p.x< -6.82&&p.z<=-19.63&&p.z>=-21.49,
    show(rig){
      bin=rig.bin
      binVisible=bin.visible
      bin.visible=false
      hands=rig.hands
      hands.hide()
      scene.add(hands.arms)
      choose()
      dialog.showModal()
      action.focus({preventScroll:true})
    },
  }
}
