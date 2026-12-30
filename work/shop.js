import { mouseLook } from './mouseLook.js'
import { DoorDrive, buildEntrance } from './entrance.js'
import {streetDetails,roadFace} from './streetDetails.js'
import {greetings} from './locals.js'
import {loadCars} from './motors.js'
import {walkingSpace} from './collision.js'
import {neighbours as crowdSystem} from './people.js'
import {seasons,weather} from './seasons.js'
import {displays} from './displays.js'
import {panoramas} from './windows.js'
import {shelfLabels} from './signage.js'
import {team,helpDesk} from './service.js'
import {loadWalker} from './avatar.js'
import {checkoutZone} from './tillDecor.js'
import {controls,controlGuide} from './ui.js'
import {roll,rainfall} from './sound.js'
import {wordmark,shopFonts} from './branding.js'
import {basket} from './hands.js'
import {equipmentBay,pushCart} from './equipment.js'
import {findPath,shopMap} from './storemap.js'
import {woodland} from './trees.js'
import {daylight,loadSky} from './sky.js'
import {frontage} from './outside.js'
import {district,streetView,navigatorUI} from './district.js'
import {parking,trip} from './parking.js'
import {removeBags} from './carriers.js'
import {foley} from './sound.js'
import {makeTill,checkout,purchaseLines} from './till.js'
import {mute,fx} from './sound.js'
import {shopper} from './hands.js'
import {loadPrints} from './stock.js'
import {buildHall} from './hall.js'
import floorShader from './floor.glsl'
import * as T from 'three'
import {surfaces,ambientPass} from './materials.js'
const intro=document.getElementById('opening')
document.querySelector('.initial').append(intro.querySelector('.wordmark svg').cloneNode(true))
intro.oncancel=e=>e.preventDefault()
intro.prepare([loadPrints,surfaces,woodland,loadWalker,panoramas,shopFonts,loadSky,loadCars]).then(buildStore).catch(error=>{
 console.error(error)
 intro.failed()
})
function buildStore([images,finish,{plant:addTree,clock},avatar,windows]){
const $=s=>document.getElementById(s), scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.035,110),r=new T.WebGLRenderer({antialias:true})
document.body.append(r.domElement)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
scene.background=new T.Color(0xa2c6df);scene.fog=new T.FogExp2(0xe1e7e9,.009)
daylight(scene)
scene.add(new T.HemisphereLight(0xe2efff,0xd6cabb,1.24))
let sun=new T.DirectionalLight(0xffedd0,3.38);sun.position.set(-15,18,11);scene.add(sun);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-23,right:23,top:22,bottom:-23,near:.5,far:60});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018;sun.shadow.bias=-.00015
let fill=new T.DirectionalLight(0xecf4ff,.74);fill.position.set(3,8,-4);scene.add(fill)
const aisleLight=new T.DirectionalLight(0xfffcf7,1.19)
aisleLight.position.set(-3,6,5);scene.add(aisleLight)
const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(.5,1),tube=new T.CylinderGeometry(.5,.5,1,12),plane=new T.PlaneGeometry(),groups=new Map(),dummy=new T.Object3D(),mats=new Map(),walls=[],goods=[],doorDrive = new DoorDrive()
const dark=0x343535,orange=0xf36b06,white=0xfffcf1,metal=0x909698,wood=0xb97a49
let owner=null,seed=72
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
function mat(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)}
const light=c=>new T.MeshBasicMaterial({color:c}),lit=light(0xfffdf0),glass=new T.MeshBasicMaterial({color:0x91bfce,transparent:true,opacity:.082,depthWrite:false})
function form(g,x,y,z,w,h,d,c,ry=0,rz=0,rx=0){
    if (z>8 && y>=0 && y<.036 && h<.03 && [0xfff9e8,0xf9f2df,0xebe5d7,0xfffcf1,0xe8b747].includes(c)) c=c===0xe8b747?0xe5b335:0xe6e3d8
const surface=!owner&&finish.lookup.get(c)
let m=mat(c),key=g.id+'-'+(c.isMaterial?m.id:surface?.id||'color')+'-'+!!owner
if(!groups.has(key))groups.set(key,{g,m:c.isMaterial?m:surface||mat(0xffffff),a:[]})
dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz)
dummy.updateMatrix()
let o={matrix:dummy.matrix.clone(),color:c.isMaterial?null:m.color}
groups.get(key).a.push(o);if(owner)owner.parts.push(o);return o}
const box=(...v)=>form(cube,...v),orb=(...v)=>form(ball,...v),cyl=(x,y,z,w,h,c,a=0)=>form(tube,x,y,z,w,h,w,c,0,a)
const space=walkingSpace(walls, doorDrive.blocks),ok=space.open
function plant(scene,x,z,variant,scale,y,wallClearance){
 const tree=addTree(scene,x,z,variant,scale,y,wallClearance)
 // Include the lower trunk and root flare, ignoring the canopy.
 space.post(x,z,[.61,.36,.64][variant]*Math.max(tree.scale.x,tree.scale.z))
}
function solid(x,z,w,d,h=2){walls.push({x,z,w,d,h})}
function texture(w,h,draw){let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h);let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return new T.MeshBasicMaterial({map,transparent:true,alphaTest:.25})}
let signs=new Map()
function sign(t,x,y,z,w,h,bg='#343535',fg='white',rot=0,font='bold',size=.65){
let k=[t,w,h,bg,fg,font,size].join('|')
if(!signs.has(k))signs.set(k,texture(Math.min(2048,Math.ceil(180*w/h)),180,(p,W,H)=>{ if(roadFace(p,W,H,t,bg))return;if(bg){p.fillStyle=bg;p.fillRect(0,0,W,H)}p.fillStyle=fg;if(t==='Sainsbury’s'){wordmark(p,.075*W,(H-.85*W*58/306)/2,.85*W,fg);return}
p.font=(font==='bold'?800:600)+' '+H*size+'px MaryAnn,"Mary Ann",Nunito,Arial';p.textAlign='center';p.textBaseline='middle';p.fillText(t,W/2,H*.53,W*.94)}))
form(plane,x,y,z,w,h,1,signs.get(k),rot)}
const furniture=streetDetails({scene,box,orb,cyl,form,contact,texture,solid,finish})
  // Street
box(0,-.13,0,120,.19,110,0x777976)
for(let i=-19;i<=19;i++)for(let j=0;j<7;j++)box(i*1.5+(j%2)*.75,-.048,.65+j*1.3,1.5,.096,1.3,0xb8ae9f)
box(0,-.07,16,75,.135,13.8,0x55565a)
for(let i=-4;i<=4;i++)box(0,0,9.55+i*.99+4,4.4,.012,.54,0xf7f4df)
for(let s of [-1,1])for(let i=0;i<7;i++)box(s*(4+i*2.8),0,16,.11,.012,5,white)
for(let i=-7;i<=7;i++){let h=5+rand()*9
for(let z of [-32,121]){box(i*6,h/2,z,5.95,h,6,[0xb08570,0xc59071,0xe1c49d][Math.floor(rand()*3)])
for(let a=-1;a<=1;a++)for(let y=2;y<h-1;y+=3)box(i*6+a*1.6,y,z-Math.sign(z)*3,1,1.6,.12,0x516875)}}
for(let s of [-1,1]){
for(let i=0;i<4;i++){let x=s*(2.9+i*1.82);cyl(x,.49,8.65,.19,.98,dark);cyl(x,.88,8.65,.195,.084,orange);cyl(x,.99,8.65,.19,.025,metal);solid(x,8.65,.22,.22,1)}}
// Shell and entrance
box(0,2.5,-24,24,5,.25,0xebe5d7);box(0,5.1,-12,24,.28,24.3,0xbbb9b2)
for(let s of [-1,1]){
box(s*12,2.5,-12,.22,5,24,0xe8dfca)
box(s*6.85,2,0,10.3,4,.05,glass);solid(s*6.85,0,10.3,.24,4)
for(let j=0;j<5;j++)box(s*(1.72+j*1.84),1.95,.08,.103,3.9,.17,0x303939)
for(let y of [.15,1.04,3.14,3.86])box(s*5.42,y,.09,7.45,.089,.16,0x333d42)

for(let z of [.55,2.72])box(s*3.18,1.89,z,.2,3.78,.21,dark),solid(s*3.18,z,.2,.21)
}
box(0,5.02,.07,18.25,2.34,.54,0xebe7e3)
const reflection=windows.reflection
for(let s of [-1,1])for(let i=0;i<4;i++)form(plane,s*(2.64+1.84*i),1.99,.064,1.75,3.6,1,reflection)
box(0,3.8,1.45,18.5,.23,3.3,white);box(0,3.85,3.11,18.55,.17,.06,0x464c55)
for(let j=-5;j<=5;j++)box(j*1.445-.26,3.659,1.5,.047,.018,2.61,lit)
const doors = buildEntrance({scene,box,form,plane,texture,wordmark,reflection,light,drive:doorDrive})
  displays({box,form,plane,texture,sign,light,images})
// Outdoor plants
for(let j=0;j<3;j++){let x=-8+j*1.62;box(x,.34,1.23,1.55,.68,1.36,0x49463e);solid(x,1.23,1.55,1.36)
for(let a=0;a<5;a++)box(x,.085+a*.132,1.93,1.54,.108,.055,wood)
for(let a=0;a<4;a++)for(let b=0;b<3;b++){let X=x-.57+a*.38,Z=.8+b*.42;cyl(X,.82,Z,.32,.31,0x9f5234)
for(let k=0;k<7;k++){let u=X+rand()*.3-.15,v=Z+rand()*.3-.15;orb(u,1.08,v,.17,.39,.19,0x416e37);orb(u,1.23+rand()*.17,v,.15,.15,.15,[0xffbd0c,0xe95068,0xfff0d9][j])}}}
const shade=texture(128,128,(p,w,h)=>{let g=p.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#180f05af');g.addColorStop(.64,'#24180665');g.addColorStop(1,'#21160800');p.fillStyle=g;p.fillRect(0,0,w,h)})
shade.alphaTest=.001;shade.depthWrite=false
function contact(x,y,z,w,d){return form(plane,x,y,z,w,d,1,shade,0,0,-Math.PI/2)}
for(let s of [-1,1]){
 for(let i=0;i<4;i++)contact(s*(2.9+i*1.82),.005,8.65,.62,.43)
 contact(s*10,.006,7,5.7,3.8);contact(s*6.1,.008,1.36,7,2.67)
}
let targets=[],hitGeo=new T.BoxGeometry(),hitMat=new T.MeshBasicMaterial()
const money=n=>'£'+(n/100).toFixed(2)
const floorMaterial=new T.ShaderMaterial({
 vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
 uniforms:finish.uniforms,fragmentShader:floorShader})
const floor=new T.Mesh(new T.PlaneGeometry(24,24),floorMaterial)
floor.rotation.x=-Math.PI/2;floor.position.set(0,0,-12);scene.add(floor)
const labels=shelfLabels({scene,box,texture})
const animateCases=buildHall({windows,ticket:labels.ticket,box,orb,cyl,form,plane,texture,sign,solid,light,contact,scene,
 begin(o){owner=o},
 end(o,w,h,d,tilt){
 if(tilt){
 const a=o.pos,rot=new T.Matrix4().makeTranslation(a.x,a.y,a.z)
 .multiply(new T.Matrix4().makeRotationY(o.angle)).multiply(new T.Matrix4().makeRotationX(tilt))
 .multiply(new T.Matrix4().makeRotationY(-o.angle)).multiply(new T.Matrix4().makeTranslation(-a.x,-a.y,-a.z))
 for(let part of o.parts)part.matrix.premultiply(rot)
 }

 const hit=new T.Mesh(hitGeo,hitMat)
 hit.position.copy(o.pos);hit.rotation.set(tilt||0,o.angle,0,'YXZ');hit.scale.set(w+.009,h+.016,d+.013);hit.updateMatrixWorld()
 hit.userData.item=o;targets.push(hit);goods.push(o);owner=null
 }
},images)
labels.finish()
checkoutZone({box,sign,cyl,solid,light,contact})
// Checkout
const tills=[-3,0,3].map((x,i)=>{
 solid(x,-21.85,1.84,1.02,1.75)
 const till=makeTill(x,i+1);scene.add(till.root);return till
})
box(0,3.21,-20.98,6.02,.62,.14,0x333438)
for(let x of [-2.66,2.66])cyl(x,3.76,-20.98,.021,.49,metal)
sign('Self checkout',0,3.21,-20.901,5.94,.56,'#f06c00','white',0,'bold',.8)
for(let x of [-2,2])cyl(x,4,-22.18,.022,1.45,dark)
const bay=equipmentBay({scene,box,sign,solid,contact,basket})

  frontage({furniture,scene,box,sign,cyl,solid,light,orb,contact,plant})
parking({furniture,scene,plant,box,orb,cyl,solid,sign,contact,light})
const goal=district({furniture,contact,windows,plane,form,plant,box,orb,cyl,solid,sign,light,scene})
furniture.glow()
const crowd=crowdSystem(scene,avatar,space.moving)
const street=streetView(scene,walls,avatar),nav=navigatorUI()
let third=true,insideView=false,streetCam=null,orbit=0,zoom=3.46,zoomGoal=3.46

for(let {g,m,a} of groups.values()){
let mesh=new T.InstancedMesh(g,m,a.length);a.forEach((o,i)=>{mesh.setMatrixAt(i,o.matrix);if(o.color)mesh.setColorAt(i,o.color);o.mesh=mesh;o.i=i})
mesh.receiveShadow=true;mesh.castShadow=!m.transparent&&!m.isMeshBasicMaterial&&a.length<13000;scene.add(mesh)}
windows.capture(r,scene)
let p=cam.position,yaw=.14,pitch=.064,keys={},drag,joy=[0,0],target,focus,last=0,toastTimer,bag=[],ray=new T.Raycaster(),zero=new T.Matrix4().makeScale(0,0,0)
p.set(2.2,1.61,15)
const renderShop=ambientPass(r,cam)
let revision=0,previous=""
const floorMap=shopMap(walkTo)
const staff=team(scene,avatar,texture,space.post)
function putBack(o){
 const index=bag.indexOf(o)
 if(index<0)return
 show(o,true);bag.splice(index,1);update()
 if(!desk.open)note(o.name+' returned · −'+money(o.price))
}
const desk=helpDesk({goods,bag:()=>bag,remove:putBack,walkTo,money})
function atDesk(){
 return !carried.length&&!rig.busy&&p.x> -9.98&&p.x< -4.02&&p.z<-.45&&p.z> -2.21
}
function speak(){
 if(!atDesk())return
 keys={};joy=[0,0];target=null;endDrag();floorMap.close();roll()
 streetCam=null;street(0,p,yaw,pitch,0,0,0,null)
 $('toast').hidden=true;revision++;desk.show()
}
controls()
function walkTo(dest){
 if(rig.busy||register.active||journey.active)return
 stopAuto();keys={};joy=[0,0];target=null;revision++
 if(!dest)return
 if(p.z>1.25){target=dest;return}
 const path=findPath(p,dest,ok)
 if(!path.length){note('Choose a clear spot in the aisle');return}
 target={...dest,path,name:dest.name||'Destination'}
 // Centre the view on a stocked facing, avoiding gaps between shelf bays.
 if(dest.face!==undefined&&!['Exit','Checkout','Services'].includes(dest.name)){
 const here=path.at(-1),sin=Math.sin(dest.face),cos=Math.cos(dest.face)
 let score=Infinity
 for(const item of goods){
 if(item.taken||item.normal.x*sin+item.normal.z*cos<.94)continue
 const dx=here.x-item.pos.x,dz=here.z-item.pos.z,along=dx*sin+dz*cos,across=dx*cos-dz*sin
 if(along<.35||along>1.9||Math.abs(across)>.58)continue
 const rank=(item===dest.product?-10:0)+Math.abs(across)+.76*Math.abs(item.pos.y-1.34)+.35*along
 if(rank>=score)continue
 score=rank;target.face=Math.atan2(dx,dz)
 target.pitch=Math.atan2(item.pos.y-p.y,Math.hypot(dx,dz))
 }
 }
}
function faceDirection(angle,dt){
 const diff=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw))
 yaw+=diff*(1-Math.exp(-dt*8))
 return Math.abs(diff)<.02
}
function resize(){revision++;cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?81:60;cam.updateProjectionMatrix();r.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(3600000/(innerWidth*innerHeight))));r.setSize(innerWidth,innerHeight)
 if(labels.dialog.open){
 const view=streetCam||cam
 view.aspect=cam.aspect;view.updateProjectionMatrix();renderShop(scene,view)
 }
}
resize();onresize=resize
function note(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2200)}
function show(o,vis){revision++;r.shadowMap.needsUpdate=true;o.taken=!vis;for(let a of o.shadow?[...o.parts,o.shadow]:o.parts){a.mesh.setMatrixAt(a.i,vis?a.matrix:zero);a.mesh.instanceMatrix.needsUpdate=true}}
function update(){rig.sync(bag);revision++;
let total=bag.reduce((a,b)=>a+b.price,0);$('sum').textContent=money(total);$('count').textContent=bag.length
$('list').innerHTML=bag.length?'':'Walk up to a shelf and click a product.'
for(const {name,units,amount} of purchaseLines(bag)){
 const row=document.createElement('div')
 row.className='row'
 row.innerHTML='<span>'+name+' × '+units.length+'</span>'+money(amount)+'<button></button>'
 const remove=row.lastChild
 remove.title='Return one '+name+' to shelf'
 remove.setAttribute('aria-label',remove.title)
 remove.onclick=()=>putBack(units.at(-1))
 $('list').append(row)
}
$('bagSummary').hidden=!bag.length
$('bagSummary').textContent=bag.length+(bag.length===1?' item':' items')+' · '+money(total)
$('pay').hidden=!bag.length;$('pay').textContent='Find self checkout →'}
function toggle(){if(waiting)return;if(carried.length)return toggleBill();if(register.active||rig.busy)return;revision++;target=null;endDrag();keys={};joy=[0,0]
 $('panel').hidden=!$('panel').hidden
 if(!$('panel').hidden)floorMap.update(false,p,yaw,null)
 update()}
$('bag').onclick=$('closeBag').onclick=toggle
$('pay').onclick=()=>{toggle();if(near())enter();else{if(p.z<=1.25)walkTo({x:0,z:-20.42,face:0,name:'Checkout'});else{note('Follow the centre aisle to Self checkout');guide=true;revision++}}}
const rig=shopper(r,cam,show,o=>{
 fx('place');bag.push(o);update();note(o.name+' added · '+money(o.price));document.body.classList.remove('taking');revision++
})
const rolling=pushCart(scene,rig.bin,space.available)
let cartView=false
let waiting=null
const picker=$('equipment')
function station(){
 return p.z>=-1.88&&p.z<=4.35&&p.x>=-3.35&&p.x<=9.45
}
function setEquipment(kind,point=p,animate=true){
 document.body.classList.toggle('equipped',!!kind)
 roll();rolling.clear();cartView=false;orbit=0
 if(kind==='trolley')pitch=-.38
 else if(rig.kind==='trolley'&&pitch===-.38)pitch=.064
 rig.equip(kind,animate);bay.set(kind,point);revision++;r.shadowMap.needsUpdate=true
 const name=kind==='trolley'?'Trolley':kind?'Basket':'Shopping'
 $('bagTitle').textContent=name
 $('bag').setAttribute('aria-label',name)
 $('bagKey').textContent=name
 document.body.classList.toggle('cart',kind==='trolley')
}
function choose(kind,point=p){
 if(carried.length||rig.busy||bag.length||register.active||journey.active)return
 const item=waiting
 waiting=null
 if(rig.kind===kind)kind=null
 const before=pitch;setEquipment(kind,point);if(item)pitch=before;fx(kind==='trolley'?'cart':'place')
 if(item&&kind){take(item);return}
 $('toast').hidden=true
}
$('smallBin').onclick=()=>choose('basket')
$('bigBin').onclick=()=>choose('trolley')
$('cancelBin').onclick=()=>{waiting=null;revision++}
function offer(){
 const visible=!carried.length&&!bag.length&&!rig.busy&&$('panel').hidden&&(station()||!!waiting)
 picker.hidden=!visible
 if(!visible)return
 $('smallBin').lastChild.textContent=rig.kind==='basket'?'Return basket':'Take basket'
 $('bigBin').lastChild.textContent=rig.kind==='trolley'?'Return trolley':'Take trolley'
 $('cancelBin').hidden=!waiting
}
let guide=false
let carried=[],outside=false,walkPhase=Math.PI*.5,run=0,effort=0,stride=0,lastStep=0,auto=false
function toggleBill(){
 const receipt=$('receipt')
 if(receipt.hidden){
  keys={};joy=[0,0];target=null;endDrag();stopAuto()
  journey.pauseForReceipt()
  receipt.hidden=false;receipt.scrollTop=0;receipt.querySelector('.receiptLines').scrollTop=0
  $('closeReceipt').focus({preventScroll:true})
 }else receipt.hidden=true
 revision++
}
$('receipt').onclick=e=>{if(e.target.closest('#closeReceipt'))toggleBill()}
$('bill').onclick=toggleBill
$('route').onclick=()=>{
 if(!outside){
 auto=!auto;keys={};target=null;$('receipt').hidden=true;revision++
 $('route').textContent=auto?'Stop walking':'Walk to exit'
 }else{
 journey.action();revision++
 }
}
// Practice driving temporarily borrows the shopping camera and hands.
let practiceReturn=null
const journey=trip(scene,cam,rig,()=>carried,ok,nav,goal,()=>{
 removeBags(carried);bag.forEach(o=>show(o,true));bag=[];update()
 document.body.classList.remove('paid');$('journey').hidden=true;$('receipt').hidden=true
 $('route').textContent='Walk to exit';outside=false;auto=false;keys={};target=null
 $('toast').hidden=true;yaw=.14;pitch=.064;revision++
 if(practiceReturn){
  const saved=practiceReturn
  practiceReturn=null
  p.copy(saved.position)
  setEquipment(saved.kind,p,false)
  yaw=saved.yaw;pitch=saved.pitch;cartView=saved.cartView;orbit=saved.orbit
  zoom=saved.zoom;zoomGoal=saved.zoomGoal
  stride=run=effort=turnFollow=0
 }
})
function freeDrive(){
 if(!bag.length&&!journey.active&&!register.active&&!carried.length&&p.z>2.32&&$('panel').hidden){
 practiceReturn={position:p.clone(),kind:rig.kind,yaw,pitch,cartView,orbit,zoom,zoomGoal}
 waiting=null;picker.hidden=true;setEquipment(null);keys={};target=null;endDrag();joy=[0,0];$('roam').hidden=true;journey.roam()
 }
}
$('roam').onclick=freeDrive
function stopAuto(){journey.cancel();if(auto){auto=false;$('route').textContent='Walk to exit';revision++}}
function onFoot(distance,dt){
 const speed=distance/Math.max(.001,dt)
 stride=T.MathUtils.damp(stride,Math.min(1,speed/1.55),16,dt)
 if(stride<.001)stride=0
 if(distance>.00001)effort=T.MathUtils.clamp((speed-1.8)/2.6,0,1)
 if(distance>.00001){
  // One half-cycle per footfall, driven by actual ground travel after collisions.
  const previous=Math.floor(walkPhase/Math.PI)
  walkPhase+=Math.PI*distance/(.755+.615*effort)
  if(Math.floor(walkPhase/Math.PI)!==previous){
   foley('shoe'+(lastStep++%4),effort,p.z>.3)
   if(carried.length&&lastStep%3===0)foley('brush')
  }
 }
 if(!carried.length)return
 if(!outside&&p.z>1.25){
 outside=true;auto=false;target=null;keys={};$('route').textContent='Shop again'
 note('Your black BMW X5 is in bay 04');foley('liftBag')
 }
}
const register=checkout(rig,cam,()=>bag,(paid,bags)=>{
 if(paid){
 setEquipment(null);carried=bags;guide=false;outside=false;auto=false;walkPhase=Math.PI*.5;run=effort=stride=0;yaw=Math.PI;pitch=-.06
 document.body.classList.add('paid');$('journey').hidden=false
 note('Receipt collected · Follow the aisle to the exit')
 }else update()
 revision++;keys={};target=null;joy=[0,0]
})

$('audio').onclick=()=>{$('audio').textContent=mute()?'Sound on':'Sound off'}
function near(){if(carried.length)return null;return tills.find(t=>Math.abs(p.x-t.root.position.x)<1.35&&p.z< -19.52&&p.z> -21.5)}
function enter(){
 floorMap.close()
 if(!bag.length){note('Pick up a product first');return}
 keys={};joy=[0,0];target=null;drag=null;focus=null;guide=false;revision++
 if(rig.kind==='trolley'){roll();rolling.clear();rig.arms.add(rig.bin)}
 streetCam=null;street(0,p,yaw,pitch,0,0,0,null);$('toast').hidden=true;register.begin(near())
}
function take(o){
 if(rig.busy||!o||o.taken)return
 if(p.distanceTo(o.pos)>2.15){note('Move closer to the shelf');return}
 keys={};joy=[0,0];target=null;drag=null;focus=null;revision++
 if(!rig.kind){waiting=o;offer();return}
 streetCam=null;street(0,p,yaw,pitch,0,0,0,null);picker.hidden=true;document.body.classList.add('taking');$('toast').hidden=true;rig.start(o)
}
function pick(x=0,y=0,camera=cam){
 ray.setFromCamera({x,y},camera)
 const nearby=targets.filter(h=>{
 const o=h.userData.item
 return !o.taken&&p.distanceToSquared(o.pos)<36&&o.normal.dot(p)>o.normal.dot(o.pos)
 })
 const item=ray.intersectObjects(nearby,false)[0]?.object.userData.item
 return item?.above&&!item.above.taken?item.above:item
}
$('hint').onclick=()=>atDesk()?speak():near()?enter():take(focus)
$('aboutLink').onclick=()=>{
 keys={};drag=null;target=null;joy=[0,0];roll();journey.blur();$('about').showModal()
}
const timePanel=$('timePanel')
let previewTime=false
const advanceTime=seasons(scene,sun,r,()=>{
 keys={};endDrag();joy=[0,0];roll();journey.blur()
},()=>{previewTime=true;revision++})
const hello=greetings(crowd.people,ok,()=>{
 keys={};endDrag();joy=[0,0];target=null;roll();revision++
 streetCam=null;street(0,p,yaw,pitch,0,0,0,null)
})
const guidePanel=controlGuide()
$('helpButton').onclick=()=>{
 keys={};endDrag();joy=[0,0];roll();journey.blur();guidePanel()
}
$('mapShortcut').onclick=()=>floorMap.toggle()
$('bagShortcut').onclick=()=>toggle()
function readPrice(id){
 keys={};endDrag();target=null;joy=[0,0];roll();floorMap.close()
 labels.inspect(id)
}
window.onkeydown = (e) => {
    if (e.code === 'KeyQ' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && canLook()) {
      e.preventDefault()
      look.toggle()
      return
    }
 if(hello.dialog.open){if(e.code==='KeyG'&&!e.repeat)hello.dialog.close();return}
 if(timePanel.open){if(e.code==='KeyT'&&!e.repeat)timePanel.close();return}
 if(carried.length&&!$('receipt').hidden&&!document.querySelector('dialog[open]')){
  if(!e.repeat&&(e.code==='Escape'||e.code==='KeyB')){e.preventDefault();toggleBill()}
  return
 }
 if(e.code==='KeyT'&&!e.repeat&&!intro.open&&!desk.open&&!register.active&&!rig.busy&&!document.querySelector('dialog[open]')&&$('panel').hidden){
  $('timeButton').click();return
 }
 if(labels.dialog.open){
  if(e.code==='KeyL'&&!e.repeat)labels.dialog.close()
  return
 }
 if(desk.open)return
 if($('help').open){
  if(e.code==='KeyH'&&!e.repeat)$('help').close()
  return
 }
 if(!intro.open&&!$('about').open&&!e.repeat&&(e.code==='KeyH'||e.key==='?')){
  e.preventDefault();$('helpButton').click();return
 }
 if($('about').open||((e.key==='Enter'||e.code==='Space')&&(intro.contains(e.target) && e.target.closest('button')||e.target===$('aboutLink'))))return
 if(intro.open){
 if(e.key==='Enter'&&e.target!==$('startDrive')){e.preventDefault();$('startShop').click()}
 return
}
if(rig.busy||e.repeat)return;let k=e.code;if(journey.active){if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(k))e.preventDefault();if(k==='KeyB'&&carried.length)toggleBill();else journey.key(k,true);return}if(register.active){if(k==='KeyE'||k==='Enter'||k==='Space'){e.preventDefault();register.step()}if(k==='Escape')register.leave();return}
if(!picker.hidden&&(k==='Digit1'||k==='Digit2'))return choose(k==='Digit1'?'basket':'trolley')
if(waiting){if(k==='Escape'){waiting=null;revision++}return}
if(k==='KeyG')return hello.open()
if(k==='KeyM'){floorMap.toggle();return}
if(k==='Escape'){floorMap.close();target=null;revision++}
if(k==='KeyF')return freeDrive()
if(k==='KeyV')return changeCamera()
if(k==='ShiftLeft'||k==='ShiftRight'){keys[k]=true;return}
if(carried.length){
 if(k==='KeyB'||k==='Escape'&&!$('receipt').hidden)return toggleBill()
 if(k==='KeyE'&&outside){keys={};drag=null;target=null;journey.action();revision++;return}
 if(k==='KeyR'||k==='KeyE')return
 stopAuto()
}
if(k==='KeyB'||k==='Escape'&&!$('panel').hidden)return toggle()
if(!$('panel').hidden)return
keys[k]=true;target=null
if(k==='KeyL'&&focus)return readPrice(focus.id)
if(k==='KeyE')atDesk()?speak():near()?enter():focus?take(focus):note('Aim at a nearby item')
if(k==='KeyR'){
 p.set(2.2,1.61,15);yaw=.14;pitch=rig.kind==='trolley'?-.38:.064
 orbit=0;zoom=zoomGoal=3.46;run=effort=stride=0;keys={};endDrag();joy=[0,0];rolling.clear();roll()
 $('toast').hidden=true;floorMap.close();revision++
}}
window.onkeyup=e=>{keys[e.code]=false;journey.key(e.code,false)}
window.onblur=()=>{roll();journey.blur();keys={};endDrag();joy=[0,0]}
const el=r.domElement
function canLook() {
  return !intro.open && !journey.active && !register.active && !waiting && !desk.open &&
    $('panel').hidden && $('receipt').hidden && !$('storeMap').classList.contains('expanded') &&
    !document.querySelector('dialog[open]')
}
const look = mouseLook(el, canLook, (dx, dy, buttons) => {
  if (rig.busy || (!dx && !dy)) return
  if ((buttons & 2) && chase()) {
    orbit -= dx * 0.005
    pitch = T.MathUtils.clamp(pitch - dy * 0.003, -0.77, 0.36)
  } else {
    orbit = 0
    turnFollow = 0.34
    yaw -= dx * 0.003
    pitch = T.MathUtils.clamp(pitch - dy * 0.003, -1.32, 1.26)
  }
  revision++
}, note)
// Keep the view clear when walking with the keyboard or watching an animation.
let cursorTimer
function showSceneCursor(event) {
  if (event.pointerType !== 'mouse') return
  clearTimeout(cursorTimer)
  el.classList.remove('cursor-idle')
  if (event.buttons || event.type === 'pointerleave' || event.type === 'pointercancel') return
  cursorTimer = setTimeout(() => el.classList.add('cursor-idle'), 1500)
}
for (const type of ['pointerenter', 'pointermove', 'pointerdown', 'pointerup', 'pointerleave', 'pointercancel']) {
  el.addEventListener(type, showSceneCursor)
}
let turnFollow=0
function chase(){return p.z<=2.32?insideView:rig.kind?cartView:third}
function changeCamera(){
 if(journey.active||rig.busy||register.active||waiting||!$('panel').hidden)return
 if(p.z<=2.32)insideView=!insideView
 else if(rig.kind)cartView=!cartView
 else third=!third
 orbit=0;revision++
}
$('switchView').onclick=changeCamera
el.oncontextmenu=e=>{if(chase())e.preventDefault()}
el.onwheel=e=>{
 if(e.ctrlKey||e.metaKey||intro.open||desk.open||register.active||rig.busy||waiting||
    !$('panel').hidden||!$('receipt').hidden||document.querySelector('dialog[open]'))return
 const zooming=e.shiftKey||!!(e.buttons&2)
 const delta=e.deltaY||(zooming?e.deltaX:0)
 if(!delta)return
 e.preventDefault()
 if(zooming){
  if(!journey.active&&chase()){
   const unit=e.deltaMode===1?32:e.deltaMode===2?400:1
   zoomGoal=T.MathUtils.clamp(zoomGoal+delta*unit*.003,1.4,4.8);revision++
  }
  return
 }
 // Set a direction instead of toggling on every event in a trackpad gesture.
 const external=delta>0
 if(journey.active){journey.wheelView(external);return}
 if(external===chase())return
 endDrag()
 changeCamera()
 if(external)zoom=Math.min(zoomGoal,1.8)
}
function endDrag(){
 drag=null
 el.style.cursor=''
}
el.onlostpointercapture=e=>{journey.release(e);if(drag?.id===e.pointerId)endDrag()}
el.onpointerdown = (e) => {
    if (look.locked()) {
      if (e.button === 0 && canLook() && !rig.busy && !$('hint').hidden) $('hint').click()
      return
    }
    if(waiting)return
if(e.button===2&&chase()&&!register.active&&!journey.active&&!rig.busy&&!drag){
 el.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,orbit,pitch};return
}
if(e.button!==0||drag)return;if(journey.active){if(!$('receipt').hidden)return toggleBill();el.setPointerCapture(e.pointerId);journey.press(e);return}if(register.active){register.click(e);return}stopAuto();if(carried.length&&!$('receipt').hidden){toggleBill();return}if(rig.busy)return;if(!$('panel').hidden)return toggle();el.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};target=null}
el.onpointermove=e=>{if(journey.active&&e.buttons){journey.drag(e);return}if(drag?.id!==e.pointerId)return;let dx = e.clientX - drag.x, dy = e.clientY - drag.y
if(!drag.moved&&Math.hypot(dx,dy)<=5)return
if (e.pointerType === 'touch') {
      const scale = T.MathUtils.clamp(700 / Math.min(innerWidth, innerHeight), 1, 2)
      dx *= scale
      dy *= scale * 0.8
    }
    drag.moved = true;el.style.cursor='grabbing'
if(drag.orbit!==undefined){orbit=drag.orbit-dx*.008;pitch=T.MathUtils.clamp(drag.pitch-dy*.004,-.77,.36);revision++;return}
orbit=0;turnFollow=.34
yaw=drag.yaw-dx*.004;pitch=T.MathUtils.clamp(drag.pitch-dy*.004,-1.32,1.26)
}
el.onpointerup=e=>{journey.release(e);if(drag?.id!==e.pointerId)return;let click=!drag.moved&&drag.orbit===undefined;endDrag();if(!click)return
let o=pick(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight,streetCam||cam)
if(!carried.length&&p.z<=1.25&&p.z> -2.24&&desk.hit(ray.ray)){
 if(atDesk())return speak()
 return walkTo({x:-6.49,z:-1.44,face:0,name:'Services'})
}
// A click beside a till still belongs to the floor or the product under the cursor.
const nearbyTill=near()
if(nearbyTill&&ray.ray.intersectsBox(nearbyTill.clickBounds))return enter()
if(carried.length)o=null
if(streetCam&&p.z>2.32)o=null
if(!bag.length&&!carried.length){
 const hit=bay.pick(ray.ray,p)
 if(hit){target=null;return choose(hit.kind,hit.point)}
}
if(!carried.length&&p.z< -16&&bag.length){
 const targetTill=tills.find(k=>ray.ray.intersectsBox(k.clickBounds))
 if(targetTill)return walkTo({x:targetTill.root.position.x,z:-20.42,face:0,name:'Checkout'})
}
if(!carried.length&&p.z<-.25){
 const id=labels.hit(ray,p)
 if(id!==undefined)return readPrice(id)
}
if(o&&p.distanceTo(o.pos)<2.15)return take(o)
if(o)walkTo({x:o.pos.x+o.normal.x*1.26,z:o.pos.z+o.normal.z*1.26,face:o.angle,name:o.name,product:o})
else if(ray.ray.direction.y<-.035){let a=ray.ray.at(-ray.ray.origin.y/ray.ray.direction.y,new T.Vector3());walkTo(p.z>1.25?{x:a.x,z:a.z}:{x:T.MathUtils.clamp(a.x,-10.2,10.2),z:T.MathUtils.clamp(a.z,-22.7,1.75)})}
else if(p.z>0&&ray.ray.direction.z<0)target={x:0,z:-2}}
el.onpointercancel=e=>{journey.release(e);endDrag()}
let stick = $('stick'), stickPointer = null
function joystick(e){let b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,d=Math.max(34,Math.hypot(x,y));joy=[x/d,y/d];$('knob').style.transform='translate('+joy[0]*32+'px,'+joy[1]*32+'px)'}
stick.onpointerdown = (e) => {
    if (stickPointer !== null) return
    stickPointer = e.pointerId
    stopAuto();target=null;stick.setPointerCapture(e.pointerId);joystick(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))joystick(e)}
stick.onlostpointercapture = (e) => {
    if (e.pointerId !== stickPointer) return
    stickPointer = null
    joy=[0,0];$('knob').style.transform=''}

function tick(now) {
  if (look.locked() && !canLook()) look.release()
 if(timePanel.open){
  last=now
  if(previewTime){renderShop(scene,journey.active?cam:streetCam||cam);previewTime=false}
  return requestAnimationFrame(tick)
 }
 if(hello.dialog.open){
  if(now-last>=32){
   renderShop(scene,hello.view(p,Math.min(.05,(now-last)/1000)))
   last=now
  }
  return requestAnimationFrame(tick)
 }
 if(labels.dialog.open||$('about').open||$('help').open){last=now;return requestAnimationFrame(tick)}
// Limit idle pedestrian animation without slowing movement or interaction.
if(!rig.busy&&!register.active&&!journey.active&&!target&&!journey.walking&&!auto&&!drag&&!Object.values(keys).some(Boolean)&&!joy[0]&&!joy[1]&&now-last<32){
 requestAnimationFrame(tick);return
}
const elapsed=Math.min(.5,Math.max(0,(now-last)/1000))
let dt=Math.min(.05,elapsed);last=now;clock.value=now*.001
if(!intro.open)advanceTime(elapsed)
const underRoof=Math.abs(p.x)<9.4&&p.z<3.3&&p.z>0
rainfall(intro.open?0:weather.value.x,journey.inCabin? .87:p.z<=0&&Math.abs(p.x)<12.2&&p.z> -24.5?1:underRoof?.55:0)
if(desk.open||journey.active||register.active)hello.update(cam,p,false)
staff(dt,p,desk.open)
if(desk.open){renderShop(scene,desk.view());return requestAnimationFrame(tick)}
crowd(dt,p)
if (doors(dt,p,rig.kind==='trolley',space.moving)) foley('door')
if(journey.active){street(dt,p,yaw,pitch,0,0,0,null);if(!journey.driving)nav(p,yaw,'hidden');if(journey.frame(dt)||weather.value.x+weather.value.y>0){journey.mirror(r);renderShop(scene)};requestAnimationFrame(tick);return}
if(register.active){nav(p,yaw,'hidden');if(register.frame(dt)){renderShop(scene);register.overlay()}requestAnimationFrame(tick);return}
const pushing=rig.kind==='trolley'
let travel=0
if(rig.busy||waiting||!$('panel').hidden)roll()
if(streetCam&&!$('panel').hidden){streetCam=null;street(0,p,yaw,pitch,0,0,0,null)}
if(rig.arriving)revision++
if(rig.busy){revision++}else if(!waiting&&$('panel').hidden){
let a=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy[0],b=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy[1]
yaw+=dt*1.8*((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))
let dx=a*Math.cos(yaw)-b*Math.sin(yaw),dz=-a*Math.sin(yaw)-b*Math.cos(yaw)
if(pushing&&target&&!target.path)faceDirection(Math.atan2(p.x-target.x,p.z-target.z),dt)
if(target?.path){
 const path=target.path
 while(path.length&&Math.hypot(path[0].x-p.x,path[0].z-p.z)<.012)path.shift()
 if(path.length){
 dx=path[0].x-p.x;dz=path[0].z-p.z
 faceDirection(Math.atan2(-dx,-dz),dt)
 pitch=T.MathUtils.damp(pitch,-.145,6,dt)
 }else{
 dx=dz=0
 const desired=target.pitch??-.145
 pitch=T.MathUtils.damp(pitch,desired,9,dt)
 if(target.face===undefined||faceDirection(target.face,dt)&&Math.abs(pitch-desired)<.012)target=null
 }
}else if(target){dx=target.x-p.x;dz=target.z-p.z;if(Math.hypot(dx,dz)<.09){target=null;dx=dz=0}}
let ox=p.x,oz=p.z
if(auto){
 let routeX=p.z< -19.08&&Math.abs(p.x)>.34
 dx=routeX?-p.x:-p.x*.95
 dz=routeX?(-20.36-p.z):p.z> -18.99&&Math.abs(p.x)>1.09?-1:2
 if(!routeX&&Math.abs(p.x)>1.09&&p.z> -19.08){dx=0;dz=p.z> -18.99?-1:-.25}
 if(Math.abs(p.x)>1.09&&p.z>=-18.99&&p.z< -1.1){
 let lane=Math.abs(p.x)>8.1?Math.sign(p.x)*9.1:0
 let row=[-3.49,-7.97,-11.85,-16.1].find(z=>Math.abs(p.z-z)<.89)
 if(row!==undefined){dx=-p.x;dz=row-p.z}
 else if(lane){dx=lane-p.x;dz=1}else{dx=0;dz=1}
 }
 if(p.z>=-1.1&&Math.abs(p.x)>.85){dx=-p.x;dz=-1.02-p.z}
 let angle=Math.atan2(-dx,-dz)
 yaw+=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw))*Math.min(1,dt*4.8)
 pitch=T.MathUtils.damp(pitch,-.06,5,dt)
}
if(journey.walking){
 target=null;[dx,dz]=journey.walk(p)
 let angle=journey.walking?Math.atan2(-dx,-dz):Math.PI
 yaw+=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw))*Math.min(1,dt*6)
 pitch=T.MathUtils.damp(pitch,-.18,5,dt)
 if(!journey.walking){yaw=Math.PI;pitch=-.21}
}
const sprint=(keys.ShiftLeft||keys.ShiftRight||Math.hypot(...joy)>.97)&&Math.hypot(dx,dz)>.1&&!auto&&!journey.walking
run=T.MathUtils.damp(run,sprint?1:0,sprint?7:12,dt)
const pace=1.8+run*(pushing?1.1:carried.length?1.55:rig.kind?1.95:2.6)
let step=dt*pace/Math.max(target ? .16 : 1,Math.hypot(dx,dz))
if(target)step=Math.min(1,step)
space.move(p,dx*step,dz*step)
if(target){
 const blocked=Math.hypot(p.x-ox,p.z-oz)<.2*step*Math.hypot(dx,dz)&&Math.hypot(dx,dz)>.012
 target.wait=blocked?(target.wait||0)+dt:0
 if(target.path?.length&&target.wait>.3&&!target.detour){
  const goal=target.path.at(-1),path=findPath(p,goal,space.available)
  if(path.length&&Math.hypot(path.at(-1).x-goal.x,path.at(-1).z-goal.z)<.12){
   target.path=path;target.wait=0
  }
  target.detour=true
 }
 if(!blocked)target.detour=false
 if(target.wait>2){target=null;note('Choose another spot')}
}
travel=Math.hypot(p.x-ox,p.z-oz)
journey.checkProgress(travel,dt,space.available)
onFoot(travel,dt)
if(travel<.0001)run=0
if(travel>.001&&drag?.orbit===undefined)orbit=T.MathUtils.damp(Math.atan2(Math.sin(orbit),Math.cos(orbit)),0,8,dt)
$('switchView').setAttribute('aria-pressed',String(!!chase()))
if(pushing)rolling.move(p,yaw,dt,travel)
turnFollow=Math.max(0,turnFollow-dt)
zoom=T.MathUtils.damp(zoom,zoomGoal,13,dt)
streetCam=street(dt,p,yaw,pitch,p.x-ox,p.z-oz,carried.length,chase()?{zoom,orbit,contents:rig.stored,small:rig.kind==='basket',handle:pushing?rig.bin.localToWorld(new T.Vector3(0,.046,.495)):null,cart:pushing?rolling.heading:null,aspect:cam.aspect,phase:walkPhase,stride,effort,tracking:!!drag?.moved||turnFollow>0}:null)
revision++ // Animated shoppers remain visible in first person.
p.y=1.61+stride*(.012+.012*run)*Math.sin(2*walkPhase-.82)
cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld()
if(animateCases(p,dt))revision++
windows.update(p,space.moving)
roll(pushing?travel/Math.max(dt,.001):0,p.z>.2)
let state=[p.x,p.z,yaw,pitch, revision].join(',')
$('roam').hidden=p.z<=2.32||!!bag.length||!!carried.length||!$('panel').hidden
nav(p,yaw,p.z>1.25?(carried.length?'boot':'street'):'hidden')
const indoors=p.z<=1.25&&$('panel').hidden&&$('receipt').hidden
document.body.classList.toggle('shopping',indoors)
floorMap.update(indoors,p,yaw,target)
if(previous===state)return requestAnimationFrame(tick)
offer()
previous=state
$('place').textContent=p.z>19?'West Ealing':p.z>0?'Entrance':p.z< -20?'Checkouts':'Shop floor'
if(guide&&bag.length){let ang=Math.atan2(-p.x,p.z+20.54)+yaw;$('place').textContent=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(ang*4/Math.PI)%8+8)%8]+' Checkout · '+Math.round(Math.hypot(p.x,p.z+20.54))+' m'}
if(carried.length){
 $('place').textContent=outside?'Outside · '+carried.length+(carried.length===1?' bag':' bags'):'Exit · '+Math.ceil(Math.hypot(p.x,p.z-1.25))+' m'
}
if(outside)journey.hud()
focus=!atDesk()&&!rig.busy&&!carried.length&&p.z< -1?pick():null;if(focus&&p.distanceTo(focus.pos)>2.15)focus=null
// In chase view mark the actual shelf selection, not Eric's back.
const dot=$('dot')
document.body.classList.toggle('chaseView',!!streetCam)
if(streetCam&&focus){
 streetCam.updateMatrixWorld()
 const screen=focus.pos.clone().project(streetCam)
 if(Math.abs(screen.x)>.98||Math.abs(screen.y)>.98||Math.abs(screen.z)>1)focus=null
 else{
  dot.style.left=(screen.x+1)*50+'%'
  dot.style.top=(1-screen.y)*50+'%'
 }
}
dot.hidden = !streetCam || !focus || waiting !== null || !!near()
if(!streetCam){dot.style.left='';dot.style.top=''}
$('hint').hidden=!focus;$('hint').classList.toggle('service',atDesk());$('hint').classList.toggle('atTill',!!near())
if(waiting)$('hint').hidden=true
else if(atDesk()||near()||focus){
 const till=!!near(),service=atDesk(),label=service?'Customer services':till?'Self checkout':focus.name,price=till||service?'':money(focus.price)
 const hint=$('hint'),key=label+price
 hint.hidden=false
 if(hint.dataset.item!==key){
  hint.dataset.item=key
  const title=document.createElement('strong'),detail=document.createElement('span'),button=document.createElement('b')
  title.textContent=label
  detail.textContent=price
  button.textContent=service?'Talk':till?'Start':'Take'
  hint.replaceChildren(title,detail,button)
 }
}
}else {
$('hint').hidden=true
if(previous==='basket'+revision)return requestAnimationFrame(tick)
previous='basket'+revision
}
if(pushing){
 if(rolling.heading===undefined)rolling.move(p,yaw,dt,0)
 if(!$('panel').hidden)cam.rotation.set(-.75,rolling.heading,0,'YXZ')
 else if(!rig.busy)cam.rotation.set(pitch,yaw,0,'YXZ')
 else{
 const turn=rig.glance
 const offset=Math.atan2(Math.sin(rolling.heading-yaw),Math.cos(rolling.heading-yaw))
 cam.rotation.set(pitch+(-.72-pitch)*turn,yaw+offset*turn,0,'YXZ')
 }
 cam.updateMatrixWorld()
}
renderShop(scene,$('panel').hidden&&streetCam||cam);r.shadowMap.autoUpdate=false
hello.update(streetCam||cam,p,!intro.open&&!carried.length&&!waiting&&!rig.busy&&$('panel').hidden&&!$('storeMap').classList.contains('expanded'))
if(intro.open){
 const start=$('startShop'),drive=$('startDrive')
 intro.ready()
 function launch(driving){
  intro.close();intro.remove();fx('ok')
  if(driving)freeDrive()
  else if(matchMedia('(pointer:coarse)').matches)note('Left stick to move · Swipe right side to look')
  else {
    note('Move mouse to look · Esc for cursor · Q to resume')
    look.start()
  }
  last=now;revision++;requestAnimationFrame(tick)
 }
 start.onclick=()=>launch(false)
 drive.onclick=()=>launch(true)
 return
}
if(streetCam&&$('panel').hidden)return requestAnimationFrame(tick)
if(carried.length)rig.carry(carried,walkPhase,!$('receipt').hidden?.6:0)
else if(rig.kind||stride>.01)rig.draw(dt,bag,true,rig.busy?0:stride,!$("panel").hidden,walkPhase,effort)
requestAnimationFrame(tick)}
intro.rendering()
requestAnimationFrame(tick)

}
