import { espresso, groupHead } from './espresso.js'
import * as T from 'three'
import { cafeBakes } from './cafeBakes.js'
import { person } from './people.js'
import { fx, foley } from './sound.js'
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
  { name: 'Pain au chocolat', cost: 175 },
  { name: 'Cinnamon whirl', cost: 185 },
  { name: 'Vanilla crown', cost: 190 },
]
const dark = 0x302721, bronze = 0xbb7740, oak = 0xb97a49, cream = 0xfff2d7, pine = 0x153d36

// The bar, case and cakes share the store's instanced geometry.
function fittings({ box, orb, cyl, form, plane, sign, solid, light, contact, texture }, bakes) {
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
      ctx.font = '800 44px Inter, sans-serif'
      ctx.fillText(i ? 'Freshly baked' : 'Barista coffee', x, 63)
      ctx.fillRect(x,87,444,2)
      ctx.fillStyle = '#fff8e8'
      ctx.font = '700 32px Inter, sans-serif'
      list.forEach(({ name,cost }, j) => {
        const y=i?131+j*45:158+j*79
        ctx.fillText(name,x,y,322)
        ctx.fillText(money(cost),x+342,y)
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
  // Three tiers behind glass. Paper-lined trays and shared pastry meshes.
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
    for (const tray of [0,1]) {
      const item=pastries[i+3*tray]
      sign(item.name+'   '+money(item.cost),-9.925+.75*tray,y+.019,-21.577,.61,.079,'#fffae9','#302721',0,'bold',.57)
    }
    box(-9.55,y+.027,-21.93,.011,.033,.543,bronze)
    box(-9.55,y+.012,-21.93,1.464,.002,.543,cream)
    for(let k=0;k<12;k++) {
      const x=-10.16+(k%6)*.246, z=-21.781-Math.floor(k/6)*.254
      const scale=.971+.066*Math.sin(1.16*k+i)
      form(bakes.shapes[i+(k%6>=3?3:0)],x,y+.013,z,scale,scale,scale,bakes.material,Math.cos(k*1.63)*.19)
    }
  }
  // Polished group heads, slotted drain, pressure dial and cup warmer.
  const steel = new T.MeshStandardMaterial({color:0xc8c7c3,metalness:.39,roughness:.24})
  espresso({box, cyl, form, plane, texture, light, sign}, steel, warm)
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
  // Open bin inside the existing seating collision footprint.
  const binBody = new T.CylinderGeometry(.162,.155,.763,32,1,true)
  const binRim = new T.RingGeometry(.107,.164,36)
  const binLiner = new T.CylinderGeometry(.108,.108,.16,28,1,true)
  form(binBody,-5.277,.392,-21.937,1,1,1,pine)
  form(binRim,-5.277,.776,-21.937,1,1,1,steel,0,0,-pi/2)
  form(binLiner,-5.277,.695,-21.937,1,1,1,new T.MeshBasicMaterial({color:0x16181b,side:T.BackSide}))
  cyl(-5.277,.618,-21.937,.225,.014,0x16181b)
  cyl(-5.277,.043,-21.937,.315,.073,dark)
  cyl(-5.277,.531,-21.937,.333,.008,bronze)
  for (const a of [0,-1.31]) sign('Cups only',-5.277+.162*Math.sin(a),.593,-21.937+.162*Math.cos(a),.187,.077,'#153d36','#fffae9',a,'bold',.41)
  contact(-5.277,.008,-21.937,.55,.55)
  contact(-5.91,.005,-22.203,2.38,2.45)
  form(cup,-6.12,.87,-22.416,.124,.16,.124,cream)
  for(let i=0;i<9;i++) {
    orb(-6.12+.046*Math.sin(i*2.4),1.016,-22.416+.046*Math.cos(i*2.4),.058,.216,.044,i%2?0x75943f:0x47643e,i*2.4,.37)
  }
  cyl(-5.91,3.144,-22.36,.015,1.7,dark)
  form(cup,-5.91,2.246,-22.36,.405,.252,.405,bronze,0,0,pi)
  cyl(-5.91,2.117,-22.36,.399,.016,warm)
}

function serving(scene, bakes, texture) {
  const cup = new T.Group(), pastry = new T.Group()
  scene.add(cup,pastry)
  function mesh(parent, shape, shade, x=0,y=0,z=0) {
    const item = new T.Mesh(shape, new T.MeshStandardMaterial({color:shade}))
    parent.add(item)
    item.position.set(x,y,z)
    return item
  }
  const ring = new T.TorusGeometry(.046,.003,8,36)
  const paper = mesh(cup,new T.CylinderGeometry(.046,.032,.105,40,1,true),cream)
  paper.material.side=T.DoubleSide
  mesh(cup,ring,cream,0,.0525).rotation.x=pi/2
  mesh(cup,new T.CylinderGeometry(.032,.032,.003,32),cream,0,-.051)
  const sleeve=mesh(cup,new T.CylinderGeometry(.0445,.036,.063,48,1,true),0xffffff)
  sleeve.material.map=texture(512,128,c=>{
    c.fillStyle='#164137'
    c.fillRect(0,0,512,128)
    c.fillStyle='#ffb869'
    c.fillRect(0,5,512,3)
    c.fillRect(0,120,512,3)
    c.textAlign='center'
    c.font='800 35px Inter, sans-serif'
    c.fillStyle='#fff9e9'
    for(const x of [128,384]) {
      c.fillText('Café',x,66)
      c.font='700 16px Inter, sans-serif'
      c.fillText('KNIGHTSBRIDGE',x,92)
      c.font='800 35px Inter, sans-serif'
    }
  }).map
  sleeve.rotation.y=pi/2
  const coffee = mesh(cup,new T.CylinderGeometry(.044,.032,.04,36),0x87451c,0,.026)
  coffee.material.roughness=.23
  const milk = new T.Group()
  cup.add(milk)
  const dot = new T.SphereGeometry(1,14,10)
  for (let j=0;j<4;j++) for(const side of [-1,1]) {
    const leaf=mesh(milk,dot,cream,side*(.011-j*.002),.046,j*.012-.019)
    leaf.scale.set(.013-j*.001,.0014,.006)
    leaf.rotation.y=side*.4
  }
  mesh(pastry,new T.CylinderGeometry(.122,.089,.014,44),cream)
  mesh(pastry,new T.TorusGeometry(.117,.003,8,48),pine,0,.007).rotation.x=pi/2
  const choices=bakes.shapes.map(shape=>{
    const food=new T.Mesh(shape,bakes.material)
    food.position.y=.007
    pastry.add(food)
    return food
  })
  pastry.position.set(-6.028,.795,-22.108)
  const stream=mesh(scene,new T.CylinderGeometry(.003,.002,.1,8),0x64320f,groupHead.x,1.156,groupHead.z)
  const card=mesh(scene,new T.BoxGeometry(.086,.054,.002),0x135985)
  mesh(card,new T.BoxGeometry(.013,.009,.001),0xe7be6d,-.025,.005,.001)
  mesh(card,new T.BoxGeometry(.083,.006,.001),0x51c1c8,0,-.016,.001)
  const clear=()=>{ cup.visible=pastry.visible=stream.visible=card.visible=false }
  clear()
  return {
    cup,coffee,milk,pastry,choices,stream,card,clear,
    select(drink,food){
      coffee.visible=true
      coffee.material.color.setHex(drink.coffee)
      milk.visible=!!drink.milk
      choices.forEach((g,i)=>{g.visible=i===food;g.position.set(0,.007,0);g.rotation.x=0})
    },
  }
}

export function cafe(api) {
  const { scene, avatar } = api
  const bakes = cafeBakes()
  fittings(api, bakes)
  const barista = person(scene,avatar,'Black_F_1_Casual',{dye:pine,hem:.9})
  barista.root.position.set(-8.16,0,-22.693)
  barista.root.rotation.y=pi
  const order=serving(scene, bakes, api.texture)
  const dialog=document.createElement('dialog')
  dialog.id='cafe'
  dialog.setAttribute('aria-label','Café and bakery')
  const options=(type,list)=>list.map(({name,cost},i)=>
    `<label><input type="radio" name="${type}" value="${i}" ${type==='coffee'&&i===0?'checked':''}>
      ${name}<b>${money(cost)}</b></label>`).join('')
  dialog.innerHTML=`<header><h2>Café &amp; Bakery</h2><button aria-label="Close café" id="leaveCafe"></button></header>
    <div class="menu">
      <fieldset id="drink"><legend>Barista coffee</legend>${options('coffee',drinks)}</fieldset>
      <fieldset id="pastry"><legend>From the bakery</legend>
        <label><input name="bake" type="radio" value="-1" checked>Just coffee</label>
        ${options('bake',pastries)}
      </fieldset>
      <small>Eat in · Pay separately from your shopping</small>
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
    if (label && dialog.open && next!=='order') action.focus({preventScroll:true})
  }
  function choose(){
    menuDrink=drinks[drink.querySelector(':checked').value]
    side=Number(pastry.querySelector(':checked').value)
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
    } else if(state==='snack'){
      change('eat',null,pastries[side].name)
      fx('lift')
    } else if (state==='empty') {
      change('recycle',null,'Recycling your cup…')
      fx('lift')
    } else if (state==='done') dialog.close()
  }
  drink.onchange=pastry.onchange=choose
  action.onclick=step
  dialog.querySelector('#leaveCafe').onclick=()=>dialog.close()
  dialog.onkeydown=e=>{
    if(e.code==='KeyE'&&!e.repeat) {
      e.preventDefault()
      step()
    }
  }
  dialog.onclose=()=>{
    if(dialog.open)return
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
    const serving = state==='brew' ? smooth(t,.72,1.27) : 0
    const follow = state==='brew' ? smooth(t,2.77,3.37) : 0
    barista.root.position.x=-8.16+.24*serving-.09*follow
    barista.root.rotation.y=pi+.14*serving-.27*follow
    barista.pose(dt,0,0,open ? .04 : .22*wave)
    barista.bones.head.rotateX(.24*serving)
    const stretch=state==='brew' ? smooth(t,.95,1.32)-smooth(t,1.46,1.83) : 0
    const press=barista.world(-.204,1.098+.015*wave,-.375).lerp(v(groupHead.x-.094,1.398,-22.445),stretch)
    barista.arm(-1,press,barista.dir(0,-1,0),v(0,0,1))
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
      // Once payment finishes the customer steps aside. Show the staff side
      // from over the counter rather than trying to look through the machine.
      if(t>=1.26){
        view.position.set(-7.046,1.542,-22.941)
        view.lookAt(-7.79,1.273,-22.322)
        view.fov=view.aspect<1?81:48
        view.updateProjectionMatrix()
      }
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
      const pickup=smooth(t,2.79,3.29), draw=smooth(t,1.26,1.46)
      cup.position.set(groupHead.x-.14*(1-draw)-.296*pickup,
        1.122+.02*(1-draw)+.039*Math.sin(pi*pickup)-.096*smooth(pickup,.86,1),
        groupHead.z-.113*(1-draw)-.177*Math.sin(pi*pickup))
      if(t>=1.26){
        const grip=1-smooth(t,1.49,1.67)+smooth(t,2.58,2.78)
        const hand=barista.world(.159,1.14,-.26).lerp(cup.position.clone().add(v(-.065,.012,-.073)),grip)
        barista.arm(1,hand,v(1,0,0),v(.25,0,1))
      }
      cup.rotation.x=0
      stream.visible=t>1.46&&t<2.77
      const fill=smooth(t,1.46,2.77)
      coffee.position.y=-.026+.051*fill
      coffee.scale.set(.8+.2*fill,1,.8+.2*fill)
      milk.scale.setScalar(smooth(t,2.35,2.77))
      milk.position.y=.046*(1-milk.scale.y)
      stream.scale.y=.774-.51*fill
      stream.position.y=1.191-.05*stream.scale.y
      if(t>3.37) {
        fx('place')
        order.pastry.visible=side>=0
        change('ready','Drink coffee',menuDrink.name+(side<0?'':' & '+pastries[side].name)+' · Paid '+total)
      }
    }
    if(state==='ready'||state==='sip'||state==='empty'){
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
        coffee.position.y=.025-.052*consumed
        coffee.scale.set(1-.2*consumed,1,1-.2*consumed)
        milk.position.y=-.052*consumed
        if(consumed===1) coffee.visible=milk.visible=false
        if(t>=3.55) {
          hands.hide()
          if(side>=0) change('snack','Eat '+pastries[side].name.toLowerCase(),'Your pastry is ready')
          else change('empty','Recycle cup','Finished your '+menuDrink.name.toLowerCase()+'?')
        }
      }
    }
    if(state==='eat'){
      const food=order.choices[side]
      const lift=smooth(t,.35,1.44), grip=smooth(t,0,.35)-smooth(t,1.52,2.22)
      food.position.set(.075*lift,.007+.424*lift,.518*lift)
      food.rotation.x=.58*lift
      const at=order.pastry.position.clone().add(food.position)
      hands.brace(view.position)
      hands.set('left',null,{at,axis:v(0,1,0),palm:v(1,0,0),radius:.038,seat:.035},grip)
      if(t>=1.44) food.visible=false
      if(t>=2.25){
        hands.hide()
        change('empty','Recycle cup','Coffee and pastry finished')
      }
    }
    if(state==='recycle') {
      const reach=smooth(t,.36,1.45), lift=smooth(t,.25,.77)
      const fall=Math.max(0,t-1.59)
      view.position.set(-5.91+.174*reach,1.226+.041*reach,-21.556)
      view.lookAt(-5.91+.633*reach,.799+.031*reach,-22.15+.213*reach)
      cup.position.set(-5.833+.556*reach,.841+.145*lift-4.9*fall*fall,-22.094+.157*reach)
      cup.rotation.x=.133*reach+.55*fall
      if (t<1.64) {
        hands.brace(view.position)
        hands.set('right',null,{at:cup.position,axis:v(0,1,0).applyQuaternion(cup.quaternion),palm:v(-1,0,0),radius:.041,seat:.074},
          smooth(t,0,.29)-smooth(t,1.46,1.64))
      } else hands.hide()
      if(t>=1.84 && prev<1.84) foley('drop')
      if(t>=1.89) cup.visible=false
      if(t>=2.24) change('done','Back to shopping','Cup recycled · Thank you')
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
