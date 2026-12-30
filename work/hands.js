import {badge} from './branding.js'
import {trolley} from './equipment.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {carryPose} from "./carriers.js"
import * as T from 'three'
import raw from './right.glb'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion(),X=V(1,0,0),Z=V(0,0,1)
const data=new DataView(raw.buffer,raw.byteOffset),end=20+data.getUint32(12,true),meta=JSON.parse(new TextDecoder().decode(raw.slice(20,end)))
function values(i,type=Float32Array){const view=meta.bufferViews[meta.accessors[i].bufferView],a=end+8+(view.byteOffset||0);return new type(raw.slice(a,a+view.byteLength).buffer)}
const geo=new T.BufferGeometry()
for(let [i,key,size] of [[0,'position',3],[1,'normal',3],[3,'skinIndex',4],[4,'skinWeight',4]])geo.setAttribute(key,new T.BufferAttribute(values(i,i===3?Uint8Array:Float32Array),size))
geo.setIndex(new T.BufferAttribute(values(5,Uint16Array),1))
const inv=values(6),bind=Array.from({length:25},(_,i)=>new T.Matrix4().fromArray(inv,i*16).invert())
const skin=new T.MeshStandardMaterial({color:ERIC_PLAYER?0xb87a5c:0xd69672,roughness:.68}),cloth=new T.MeshStandardMaterial({color:ERIC_PLAYER?0xe2dbdc:0x213241,roughness:.92}),knit=new T.MeshStandardMaterial({color:ERIC_PLAYER?0xf6eeee:0x36475b}),plastic=new T.MeshStandardMaterial({color:0xed5905,roughness:.42}),rubber=new T.MeshStandardMaterial({color:0x252427}),steel=new T.MeshStandardMaterial({color:0x99999b,metalness:.28})
function add(parent,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
export function rounded(parent,x,y,z,w,h,d,m,r=.004){return add(parent,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z)}
function rod(parent,a,b,r,m,r2=r){let o=add(parent,new T.CylinderGeometry(r2,r,a.distanceTo(b),24),m);o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o}
let armsReach=false
function hand(parent,left){
let wrist=new T.Group(),model=new T.Group();parent.add(wrist);wrist.add(model)
let mesh=new T.SkinnedMesh(geo,skin),bones=bind.map(()=>new T.Bone())
bones.forEach((b,i)=>{let j=i===0?-1:[1,5,10,15,20].includes(i)?0:i-1
;(j<0?mesh:bones[j]).add(b)
let local=j<0?bind[i].clone():bind[j].clone().invert().multiply(bind[i]);local.decompose(b.position,b.quaternion,b.scale);b.rest=b.quaternion.clone()})
mesh.bind(new T.Skeleton(bones,bind.map(m=>m.clone().invert())),new T.Matrix4());mesh.frustumCulled=false
mesh.position.setFromMatrixPosition(bind[0]).negate();model.add(mesh)
if(left){model.rotation.z=Math.PI/2;model.scale.z=-1}else model.rotation.x=Math.PI/2
let arm=new T.Group();parent.add(arm)
rod(arm,V(),V(0,.1,0),.031,skin,.038)
rod(arm,V(0,.035,0),V(0,.082,0),.042,knit,.044)
rod(arm,V(0,.079,0),V(0,.81,0),.055,cloth,.087)
if(!ERIC_PLAYER)for(let j=0;j<4;j++)rod(arm,V(0,.041+j*.009,0),V(0,.044+j*.009,0),.0426+.00045*j,knit)
for(let j=0;j<4;j++)rod(arm,V(0,.08+j*.028,0),V(0,.095+j*.028,0),.059+.002*j,cloth,.055+.002*j)
return (pos,elbow,grip,scale,roll=0,turn=0)=>{
wrist.position.copy(pos);wrist.scale.setScalar(scale);wrist.rotation.set(0,(left?-.15:.20)+turn,roll,"YXZ")
arm.position.copy(pos);arm.quaternion.setFromUnitVectors(V(0,1,0),elbow.clone().sub(pos).normalize());arm.scale.setScalar(scale);if(armsReach||pos.z<-.76)arm.scale.y=Math.max(scale,pos.distanceTo(elbow)*1.29)
for(let j of [6,11,16,21])for(let n=0;n<3;n++){let b=bones[j+n];b.quaternion.copy(b.rest);b.rotateX(-(.08+grip*(left?[1.05,1.28,.68]:[.38,.81,.46])[n]+(j-6)*.005))}
for(let j=1;j<=3;j++){let b=bones[j];b.quaternion.copy(b.rest);b.rotateX(-grip*(j===1?.23:.35));if(j===1)b.rotateY(-.34+grip*.26)}
}}
let basketTemplate
export function basket(){
if(basketTemplate)return basketTemplate.clone()
let g=new T.Group()
rounded(g,0,-.194,0,.435,.016,.294,plastic)
for(let s of [-1,1]){
for(let y of [0,-.034,-.11,-.18]){let h=y===0?.028:.014
rounded(g,0,y,s*.148,.46,h,.016,plastic)
rounded(g,s*.22,y,0,.016,h,.297,plastic)}
for(let i=-10;i<=10;i++)rounded(g,.0216*i,-.099,s*.148,.009,.18,.009,plastic)
for(let i=-6;i<=6;i++)rounded(g,s*.22,-.099,.022*i,.009,.18,.009,plastic)
rod(g,V(-.029,0,s*.148),V(-.17,.119,s*.125),.009,rubber)
rod(g,V(-.17,.119,s*.125),V(-.17,.119,0),.01,rubber)
rod(g,V(.217,.002,s*.008),V(.215,.009,s*.151),.009,rubber)
rod(g,V(.214,.01,s*.151),V(-.214,.01,s*.151),.009,rubber)
rod(g,V(-.029,.003,s*.145),V(-.029,.003,s*.16),.017,steel)
}
rod(g,V(-.17,.119,-.08),V(-.17,.119,.08),.017,rubber)
basketTemplate=new T.Group()
for(const m of [plastic,rubber,steel]){
 const parts=g.children.filter(o=>o.material===m).map(o=>{
 o.updateMatrix()
 const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry
 return geo.applyMatrix4(o.matrix)
 })
 const mesh=add(basketTemplate,mergeGeometries(parts),m)
 mesh.castShadow=true
 parts.forEach(part=>part.dispose())
}
badge(basketTemplate,0,-.089,.157,.251)
return basketTemplate.clone()}
const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t))
export function shopper(r,cam,show,complete){
const scene=new T.Scene(),view=new T.PerspectiveCamera(60,1,.015,12)
scene.add(new T.HemisphereLight(0xfffafa,0xe7caca,1.49))
let key=new T.DirectionalLight(0xfff1de,2.0);key.position.set(-3,5,2);scene.add(key)
let edge=new T.DirectionalLight(0xfff6f0,1);edge.position.set(1,3,-4);scene.add(edge)
let arms=new T.Group();scene.add(arms);let regular=new T.Group(),mirror=new T.Group()
arms.add(regular,mirror);mirror.scale.x=-1;mirror.visible=false
const normalHand=hand(regular,false),mirrorHand=hand(mirror,true)
function right(...args){regular.visible=true;mirror.visible=false;normalHand(...args)}
function gripRight(pt,elbow){regular.visible=false;mirror.visible=true;mirrorHand(V(-pt.x,pt.y,pt.z),V(-elbow.x,elbow.y,elbow.z),1,1,-.045)}
let left=hand(arms,true),bin=new T.Group(),active=null,stored=new Map()
const small=basket(),cart=trolley()
arms.add(bin);bin.add(small,cart)
let kind=null,arrival=0
function equip(next,animate=true){
 arms.add(bin);kind=next;arrival=next&&animate ? .62 : 0
 small.visible=kind==='basket';cart.visible=kind==='trolley'
 bin.visible=!!kind;bin.scale.setScalar(1)
}
equip(null)
function replica(o){
let g=new T.Group()
for(let part of o.parts){
let m=part.mesh.material
if(part.color)m=new T.MeshLambertMaterial({color:part.color})
let a=add(g,part.mesh.geometry,m);part.matrix.decompose(a.position,a.quaternion,a.scale);a.position.sub(o.pos)
}
return g}
const slots=()=>kind==='trolley'?12:6
function slot(i,o){
 if(kind==='trolley')return V((i%3-1)*.141,o.fruit?-.29:-.19,(Math.floor(i/3)-1.5)*.16)
 return V((i%3-1)*.129,o.fruit?-.136:-.106,i%6<3?-.069:.068)}
function sync(items){
for(let [o,g] of stored)if(!items.includes(o)){g.removeFromParent();stored.delete(o);g.children.forEach(m=>{if(!m.material.map)m.material.dispose()})}
items.forEach((o,i)=>{let g=stored.get(o);if(!g)return;if(g.parent!==bin)bin.add(g);g.visible=i>=items.length-slots();g.position.copy(slot(i%slots(),o));g.quaternion.setFromAxisAngle(V(0,1,0),-o.angle+.075*Math.sin(i*7));g.scale.setScalar(kind==="trolley"?.68:.48)})}
function start(o){
let local=cam.worldToLocal(o.pos.clone()),q=cam.quaternion.clone().invert()
active={o,t:0,obj:replica(o),local,q,hidden:false};scene.add(active.obj);active.obj.visible=false}
function draw(dt,items,inside,motion,inspect=false,phase=0,run=0){
const bob=motion*.009*Math.sin(phase*2-.82)
const sway=motion*Math.cos(phase+.36)
view.aspect=cam.aspect;view.fov=cam.fov;view.updateProjectionMatrix()
let slim=Math.min(1,cam.aspect*.88),span=Math.tan(view.fov*Math.PI/360)*view.aspect,base=Math.min(.319,span*.39),state=active,t=state?state.t+=dt:0
let lift=inspect?1:ease((t-.46)/.72)*(1-ease((t-1.88)/.58))
const pushing=kind==='trolley'
if(kind&&!pushing){
bin.visible=inspect||inside||!!state||items.length>0
bin.position.set(-base+(.08+base*.42)*lift,-.414+.208*lift+bob,-.734-.027*lift-.036*sway)
bin.rotation.set(.35+.15*lift,-.22+.16*lift,.046-.048*lift)
if(inspect){bin.position.set(-.145,-.08,-.75);bin.rotation.set(.84,-.04,0)}
if(slim<1){bin.position.x*=.73;bin.position.y-=.13;bin.position.z-=.14}
}
let approach=0
if(arrival>0){
 arrival=Math.max(0,arrival-dt);approach=ease(arrival/.62)
 if(!pushing){bin.position.y-=approach*.49;bin.position.z-=approach*.38;bin.rotation.z+=approach*.11}
}
bin.updateMatrixWorld()
const localPoint=v=>pushing?cam.worldToLocal(bin.localToWorld(v)):bin.localToWorld(v)
const handle=s=>localPoint(V(.099*s,.046,.495)).add(V(.082*s,.031-.17*approach,.022+.11*approach))
const grip=handle(1)
const held=pushing?handle(-1):localPoint(V(-.17,.119,0)).add(V(-.082,.031,.022))
// Keep the forearm rooted below the camera when looking down or across the cart.
const elbow=s=>{
 if(!pushing)return V(.67*s,-.63,.05)
 const shoulder=cam.worldToLocal(cam.position.clone().add(V(.42*s,-.64,.01).applyQuaternion(bin.quaternion)))
 shoulder.z=Math.max(.08,shoulder.z)
 shoulder.y=Math.min(-.54,shoulder.y)
 return shoulder
}
// Mirror the same relaxed hand across the body. Tuck the elbow back on recovery.
function freeArm(side){
 const forward=side*sway
 const reach=.445+.105*forward+.065*run*motion
 const width=Math.min(.345,span*reach*.78+.065)
 const height=-reach*span/view.aspect
 const rise=motion*(.007+.06*run)+forward*(.058+.045*run)
 const wrist=V(-width+.053*forward,height-.117+.073*motion+rise,-reach)
 const back=V(-width-.135,-.58,.065+.083*forward)
 if(side===1){regular.visible=false;mirror.visible=true}
 const pose=side===1?mirrorHand:left
 pose(wrist,back,.25+.37*run*motion,.91,-.15+.32*forward,1.45)
}
if(kind)left(held,elbow(-1),1,1,-.09)
else freeArm(-1)

if(state){
let {o,obj,local,q}=state
let reach=ease(t/.56),grip=ease((t-.37)/.23)*(1-ease((t-1.67)/.22)),pull=ease((t-.55)/.59),transfer=ease((t-1.05)/.51),lower=ease((t-1.52)/.30),withdraw=ease((t-1.76)/.61)
let dest=slot(items.length%slots(),o),above=localPoint(dest.clone().setY(.198)),end=localPoint(dest.clone())
if(t>1.6 && items.length>=slots())stored.get(items[items.length-slots()]).visible=false
let size=T.MathUtils.lerp(1,pushing?.73:.53,pull)-.05*lower
let pt=local.clone().lerp(V(.081,.018,-.57),pull).lerp(above,transfer).lerp(end,lower)
let binRotation=pushing?cam.quaternion.clone().invert().multiply(bin.quaternion):bin.quaternion.clone()
let rot=q.clone().slerp(Q().setFromAxisAngle(V(0,1,0),-o.angle-(o.packWidth?.32:.16)),pull).slerp(binRotation.multiply(Q().setFromAxisAngle(V(0,1,0),-o.angle)),transfer)
if(t>=.55&&!state.hidden){show(o,false);state.hidden=true;obj.visible=true}
pt.y+=.035*Math.sin(Math.PI*pull)+.028*Math.sin(Math.PI*transfer);obj.position.copy(pt);obj.scale.setScalar(size);obj.quaternion.copy(rot)
let offset=V((o.packWidth?.111+o.packWidth*.5:o.fruit?.112:.146)+.055*(1-grip),-.024,.161).multiplyScalar(size)
let wrist=offset.applyQuaternion(rot.clone().multiply(Q().setFromAxisAngle(V(0,1,0),o.angle))).add(pt)
let home=pushing?handle(1):V(.29*slim,-.44,-.34)
wrist.lerp(home,1-reach);wrist.lerp(home,withdraw);wrist.y+=.145*Math.sin(Math.PI*withdraw)
right(wrist,V(.48,-.56,.04),grip,1.04+.29*(1-pull)*reach,-.13*grip)
if(t>=2.46){bin.add(obj);stored.set(o,obj);active=null;complete(o);sync(items)}
}else if(pushing)gripRight(grip,elbow(1))
else freeArm(1)
r.autoClear=false;r.clearDepth();r.render(scene,view);r.autoClear=true
}
return {draw,start,sync,equip,get kind(){return kind},get glance(){return active?ease((active.t-.72)/.55)*(1-ease((active.t-1.83)/.61)):0},get arriving(){return arrival>0},stretch(v){armsReach=v},gripRight,carry(bags,phase,lift){view.aspect=cam.aspect;view.fov=cam.fov;view.updateProjectionMatrix();carryPose({bin,right,left,gripRight},bags,cam,phase,lift);r.autoClear=false;r.clearDepth();r.render(scene,view);r.autoClear=true},arms,bin,left,right,stored,detach(){scene.add(arms)},get busy(){return !!active}}}
