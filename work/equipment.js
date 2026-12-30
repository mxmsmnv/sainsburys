import {badge} from './branding.js'
import * as T from 'three'
const V=(...v)=>new T.Vector3(...v)
const steel=new T.MeshStandardMaterial({color:0xc8cfd3,metalness:.32,roughness:.28})
const charcoal=new T.MeshStandardMaterial({color:0x22282c})
const orange=new T.MeshStandardMaterial({color:0xf56409})
const red=new T.MeshStandardMaterial({color:0xb92b21})
const cylinder=new T.CylinderGeometry(1,1,1,12),cube=new T.BoxGeometry()
const up=V(0,1,0)
let model
export function trolley(){
 if(model)return model.clone()
 model=new T.Group()
 const sets=new Map(),part=new T.Object3D()
 function add(geo,m){
 const key=geo.id+'-'+m.id
 if(!sets.has(key))sets.set(key,{geo,m,parts:[]})
 part.updateMatrix();sets.get(key).parts.push(part.matrix.clone())
 }
 function bar(a,b,r,m=steel){
 part.position.lerpVectors(a,b,.5);part.scale.set(r,a.distanceTo(b),r)
 part.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize());add(cylinder,m)
 }
 function block(x,y,z,w,h,d,m){
 part.position.set(x,y,z);part.scale.set(w,h,d);part.quaternion.identity();add(cube,m)
 }
 const side=(s,t,h)=>V(s*(.225+.026*t+.034*h),-.339+.339*h,(t-.5)*(.69+.095*h))
 for(const s of [-1,1]){
 for(let i=0;i<=7;i++){
 const h=i/7
 bar(side(s,0,h),side(s,1,h),i%7?.0027:.007)
 const t=s===1?1:0
 bar(side(-1,t,h),side(1,t,h),i%7?.0027:.007)
 }
 for(let i=0;i<=18;i++)bar(side(s,i/18,0),side(s,i/18,1),i%18?.0028:.006)
 for(let i=0;i<=12;i++){
 const x=i/6-1,t=s===1?1:0
 bar(side(x,t,0),side(x,t,1),.0026)
 }
 bar(V(s*.24,-.77,-.33),V(s*.25,-.77,.37),.016)
 bar(V(s*.24,-.77,-.32),V(s*.265,-.3,.34),.015)
 bar(V(s*.25,-.77,.34),V(s*.27,.04,.495),.016)
 block(s*.265,.042,.493,.056,.057,.082,charcoal)
 block(s*.267,.052,.495,.058,.018,.085,orange)
 block(s*.259,-.028,-.392,.035,.077,.038,orange)
 for(let z of [-.32,.33]){
 const x=s*.236
 bar(V(x,-.77,z),V(x,-.874,z),.019)
 for(let a of [-1,1])bar(V(x+a*.024,-.836,z),V(x+a*.024,-.902,z+.029),.011)
 for(let [r,w,m] of [[.06,.022,charcoal],[.041,.024,steel],[.014,.033,charcoal]])
 bar(V(x-w,-.902,z+.029),V(x+w,-.902,z+.029),r,m)
 }
 }
 for(let i=-6;i<=6;i++)bar(side(i/6,0,0),side(i/6,1,0),.003)
 for(let i=0;i<=14;i++)bar(side(-1,i/14,0),side(1,i/14,0),.003)
 for(let z of [-.32,.33])bar(V(-.24,-.77,z),V(.24,-.77,z),.014)
 bar(V(-.273,.046,.495),V(.273,.046,.495),.021,orange)
 block(.218,.049,.436,.077,.062,.1,charcoal)
 block(.218,.082,.436,.045,.006,.013,steel)
 block(0,-.084,.373,.36,.137,.016,red)
 for(let x of [-.16,0,.16])block(x,-.083,.362,.017,.118,.01,charcoal)
 for(const {geo,m,parts} of sets.values()){
 const mesh=new T.InstancedMesh(geo,m,parts.length)
 parts.forEach((a,i)=>mesh.setMatrixAt(i,a));mesh.castShadow=true;mesh.receiveShadow=true;model.add(mesh)
 }
 badge(model,0,.058,.514,.139,-.57)

 return model.clone()
}
export function equipmentBay({scene,box,solid,sign,contact,basket}){
 const hits=[],stock=[]
 function hit(kind,x,y,z,w,h,d){
 hits.push({kind,bounds:new T.Box3().setFromCenterAndSize(V(x,y,z),V(w,h,d))})
 }
 for(let i=0;i<6;i++){
 const x=4.65+i*.674,cart=trolley()
 badge(cart,0,-.078,.388,.297)
 cart.position.set(x,.966,1.55);scene.add(cart)
 stock.push({kind:'trolley',obj:cart})
 contact(x,.009,1.55,.98,1.58)
 }
 solid(6.33,1.6,4.08,1.04,1.1);hit('trolley',6.33,.54,1.6,4.08,1.08,1.09)
 box(7.03,2.26,.296,3.11,.58,.089,0x273336)
 sign('Trolleys & baskets',7.03,2.26,.349,3.04,.536,'#263538','white',0,'bold',.48)
 for(const [x,z] of [[-2.42,-1.34],[3.91,1.55]]){
 const base=0x33383c
 box(x,.105,z,.57,.11,.43,base)
 for(let s of [-1,1])box(x+s*.21,.05,z,.06,.1,.32,base)
 for(let i=0;i<8;i++){
 const y=.28+i*.077
 box(x,y,z,.443,.119,.291,0xee6008)
 box(x,y+.054,z,.466,.022,.316,0xff781a)
 box(x,y+.069,z,.445,.012,.306,base)
 }
 for(let i=-8;i<=8;i++)box(x+i*.024,.509,z+.146,.009,.57,.003,0x84370f)
 const top=basket();top.position.set(x,.968,z);scene.add(top)
 stock.push({kind:'basket',obj:top})
 solid(x,z,.59,.47,1.1);hit('basket',x,.56,z,.6,1.12,.5)
 sign('Baskets',x,.515,z+.16,.43,.145,'#30383a')
 contact(x,.006,z,.99,.78)
 }
 return {pick(ray,p){
 const pt=V()
 for(const {kind,bounds} of hits)if(ray.intersectBox(bounds,pt)&&pt.distanceTo(p)<3.4)return {kind,point:pt}
 },set(kind,p){
 for(const s of stock)s.obj.visible=true
 const closest=stock.filter(s=>s.kind===kind).sort((a,b)=>a.obj.position.distanceToSquared(p)-b.obj.position.distanceToSquared(p))[0]
 if(closest)closest.obj.visible=false
 }}
}

// Resolve the heading separately from camera pitch. Test the body along its
// length, allowing a shorter reach or a turn alongside an obstacle.
export function pushCart(world,bin,clear){
 let heading,reach=1.13,spin=0
 const wheels=[]
 const stripe=new T.BoxGeometry(.004,.012,.075)
 for(let s of [-1,1])for(let z of [-.32,.33]){
 const spoke=new T.Mesh(stripe,orange)
 spoke.position.set(s*.262,-.902,z+.029);spoke.visible=false;wheels.push(spoke);bin.add(spoke)
 }
 const mark=new T.Mesh(new T.PlaneGeometry(.67,.96),new T.MeshBasicMaterial({color:0x241d16,transparent:true,opacity:.14,depthWrite:false}))
 mark.rotation.x=-Math.PI/2;world.add(mark);mark.visible=false
 const delta=a=>Math.atan2(Math.sin(a),Math.cos(a))
 function valid(p,a,d){
 const x=Math.sin(a),z=Math.cos(a)
 for(let t=.4;t<=d+.401;t+=.135)if(!clear(p.x-x*t,p.z-z*t))return false
 return clear(p.x-x*(d+.4),p.z-z*(d+.4))
 }
 function move(p,yaw,dt,travel){
 const start=heading===undefined||bin.parent!==world
 if(start){
 world.add(bin);heading=yaw
 // A moving trolley uses the ground shadow below. Static shadows are baked.
 bin.traverse(o=>{if(o.isInstancedMesh)o.castShadow=false})
 }
 const steer=travel>.0001||start
 const turn=steer?T.MathUtils.clamp(delta(yaw-heading),-dt*5,dt*5):0
 const want=heading+turn
 let chosen=false
 for(let i=0;i<=32&&!chosen;i++){
 for(let k of i?[1,-1]:[1]){
 const angle=want+i*k*Math.PI/32
 for(let d of [1.13,.99,.86]){
 if(!valid(p,angle,d))continue
 heading=angle;reach=d<reach?d:Math.min(d,reach+dt*.9);chosen=true;break
 }
 if(chosen)break
 }
 }
 const x=p.x-Math.sin(heading)*reach,z=p.z-Math.cos(heading)*reach
 if(!start)spin-=((x-bin.position.x)*Math.sin(heading)+(z-bin.position.z)*Math.cos(heading))/.06
 for(const wheel of wheels){wheel.visible=true;wheel.rotation.x=spin}
 const raised=z>=28.6&&z<42&&x> -30&&x<15||z>52
 bin.position.set(x,.966+(raised?.104:0),z)
 bin.rotation.set(0,heading,0);bin.scale.setScalar(1)
 bin.updateMatrixWorld(true)
 mark.position.set(x,bin.position.y-.958,z);mark.rotation.z=heading;mark.visible=true
 }
 return {move,get heading(){return heading},clear(){
 heading=undefined;mark.visible=false
 for(const wheel of wheels)wheel.visible=false
 }}
}
