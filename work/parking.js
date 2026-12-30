import {car,V,pi} from './vehicle.js'
import {foley,motor,rpm} from './sound.js'
import * as T from 'three'
const $=id=>document.getElementById(id),ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
export function parking({box,orb,cyl,solid,sign,contact,light}){
 const chalk=0xf9f2df,grey=0x313639
 box(-7,-.056,23.6,84,.101,10.4,0x55565a)
 for(let j=0;j<17;j++){
 let x=9-j*3.4
 box(x,.002,24.25,1.65,.01,.093,chalk)
 for(let z of [19.23,28.22]){if(z<20&&x< -1&&x> -10)continue;box(x,.041,z,3.39,.115,.26,0xb3ad9f);box(x,.175,z+(z>20?.56:-.56),3.39,.29,.83,0x4c763d)}
 }
 for(let i of [-4,-3,-2])box(i*3.4,.007,19.23,3.45,.04,.33,0x55565a)
 for(let x of [-12,-28,-39]){
 box(x,.007,22.23,2,.009,.13,chalk)
 for(let s of [-1,1])box(x-.644,.008,22.23+s*.26,.877,.009,.133,chalk,-s*.68)
 }
 for(let i=0;i<8;i++){
 let x=-10-i*5
 for(let z of [18.99,28.39]){
 cyl(x,1.88,z,.089,3.76,grey);box(x,3.737,z,.761,.13,.309,grey);box(x,3.66,z,.707,.021,.281,light(0xfffaf0))
 if(i%2===0){cyl(x,1.3,z>22?29.81:17.7,.35,2.6,0x6c4e37);for(let a=-1;a<=1;a++)orb(x+a*.884,3.45+.36*a,z>22?29.84:17.68,3.64,3.48,3.47,[0x61913c,0x518341,0x8eac4b][a+1])}
 }
 }
 for(let x of [-15,-21]){
 box(x,3.51,22, .16,1.23,4.8,grey)
 box(x,2.03,19.66,.116,4.07,.116,grey)
 sign('Way out   ↑',x+.089,3.51,22,4.68,1.1,'#19624c','white',pi/2,'bold',.64)
 }
 // Approach to the street beyond the exit
 box(-62,-.054,23.6,27,.10,10.4,0x55565a)
 for(let i=0;i<9;i++){
 let u=-48-i*3
 box(u,.003,24.25,1.69,.009,.091,chalk)
 for(let side of [-1,1]){
 let z=23.6+side*6.2
 box(u,.037,z,3,.13,2,0xc5c2b0)
 cyl(u,1.68,z,.34,3.2,0x73553d);orb(u,3.72,z,3.64,4.3,3.98,i%2?0x648441:0x517139)
 box(u,2.33,z+side*4.1,3.03,4.74,6.02,i%2?0xc39476:0x9f6752)
 }
 }
 for(let i=0;i<7;i++){
 let z=8+i*5.2
 box(-76,3.04,z,5,6.12,5.17,0xbb9375);box(-76,6.28,z,5.16,.31,5.2,grey)
 for(let a of [-1,1])for(let y of [1.55,4.55])box(-73.46,y,z+a*1.13,.1,1.52,1.15,0x44566a)
 }
 for(let x of [-17,-24,-31,-38,-45]){
 box(x,2.4,9,6.92,4.86,8.7,0xb7977a)
 for(let i=-2;i<3;i++)box(x+1.2*i,2.54,13.37,.836,2.56,.09,0x566777)
 }
 // Bay markers and simple parked vehicles
 for(let x of [-11,5.4,8.2,11]){
 let c=x===5.4?0x9b3231:x===11?0x496981:0x373b44
 box(x,.57,16,1.829,.67,4.11,c)
 box(x,1.15,15.69,1.62,.57,2.75,0x263844)
 box(x,1.46,15.69,1.67,.088,2.84,c)
 box(x,.35,13.926,1.83,.16,.112,grey)
 for(let s of [-1,1]){
 box(x+s*.712,.783,13.922,.318,.103,.069,light(0xd5282b))
 for(let z of [14.7,17.3])cyl(x+s*.9,.329,z,.663,.202,0x181b1a,pi/2)
 for(let z of [14.35,15.68,17.03])box(x+s*.82,1.18,z,.053,.55,.101,c)
 }
 sign('GB  26',x,.589,13.933,.52,.117,'#ffca26','#282621',pi)
 solid(x,16,1.94,4.22);contact(x,.012,16,3.75,6.64)
 }
 for(let s of [-1,1]){
 cyl(s*3.16,1.427,13.75,.068,2.85,grey)
 box(s*3.16,2.52,13.75,.714,.92,.059,grey)
 sign('P',s*3.16,2.52,13.714,.668,.872,'#206498','white',pi,'bold',.79)
 solid(s*3.16,13.75,.086,.086)
 }
 solid(-5.4,16,2.09,4.4)
 cyl(-3.94,1.26,15.55,.062,2.52,grey)
 box(-3.94,2.43,15.55,.722,.561,.057,grey)
 sign('04',-3.94,2.43,15.517,.683,.528,'#ec6500','white',pi,'bold',.73)
 solid(-3.94,15.55,.123,.123)

}
export function trip(scene,cam,rig,getBags,ok,reset){
 const model=car(scene),{root,hatch,door,wheel,wheels}=model
 let phase='walk',clock=0,once=false,twice=false,loaded=0,from,look,path=[],guide=false,stale=true,size='',speed=0,metres=0,offset=0,steer=0,throttle=false,held={},braking=false
 const button=$('route'),label=$('place'),leftShoulder=V(-.53,.84,3.66),rightShoulder=V(.53,.84,3.66)
 function near(){return cam.position.distanceTo(V(-5.4,1.61,12.74))<1.58&&cam.position.z<13.54}
 function set(s,title,lock=false){
 phase=s;clock=0;once=twice=false;stale=true
 button.disabled=lock;button.textContent=title
 }
 function face(pos,target){
 cam.position.copy(root.localToWorld(pos));cam.lookAt(root.localToWorld(target));cam.updateMatrixWorld()
 }
 function closeHands(){
 rig.left(V(-.46,.48,3.28),leftShoulder,.48,1)
 rig.right(V(.46,.48,3.28),rightShoulder,.48,1)
 }
 function hud(){
 if(phase!=='walk')return
 let d=Math.hypot(cam.position.x+5.4,cam.position.z-12.65)
 label.textContent=near()?'Bay 04 · Your car':'Bay 04 · '+Math.ceil(d)+' m'
 button.textContent=guide?'Stop walking':near()?'Open boot · E':'Walk to car'
 }
 function cancel(){guide=false;path=[]}
 function route(){
 // A short collision-aware walk to the back of bay 04.
 const unit=.25,start=[Math.round(cam.position.x/unit),Math.round(cam.position.z/unit)],queue=[start],visited=new Map([[start.join(),null]])
 for(let i=0;i<queue.length&&i<19000;i++){
 let cur=queue[i],[x,z]=cur
 if(x===-22&&z===51){path=[];for(let q=cur;q;q=visited.get(q.join()))path.unshift({x:q[0]*unit,z:q[1]*unit})
 path.shift();guide=true;return}
 for(let [u,v] of [[0,1],[-1,1],[-1,0],[1,1],[1,0],[0,-1],[-1,-1],[1,-1]]){
 let p=[x+u,z+v],id=p.join()
 if(visited.has(id)||!ok(p[0]*unit,p[1]*unit)||!ok((x+u*.5)*unit,(z+v*.5)*unit))continue
 visited.set(id,cur);queue.push(p)
 }
 }
 }
 function walk(p){
 while(path.length&&Math.hypot(path[0].x-p.x,path[0].z-p.z)<.155)path.shift()
 if(!path.length){cancel();return [0,0]}
 let a=path[0],dx=a.x-p.x,dz=a.z-p.z,n=Math.hypot(dx,dz)
 return [dx/n,dz/n]
 }
 function action(){
 if(button.disabled)return
 $('receipt').hidden=true;$('toast').hidden=true
 if(phase==='walk'){
 if(guide){cancel();hud();if(!near())return}
 if(!near()){route();hud();return}
 cancel();from=cam.position.clone();look=cam.quaternion.clone()
 document.body.classList.add('atcar');rig.stretch(true);root.add(rig.arms);rig.bin.visible=false
 set('open','Opening boot…',true);motor('unlock');label.textContent='Bay 04 · Your car'
 }else if(phase==='load'){
 set('loading','Loading bag '+(loaded+1)+'…',true);foley('liftBag')
 }else if(phase==='close')set('closing','Closing boot…',true)
 else if(phase==='enter'){set('boarding','Getting in…',true);label.textContent='Driver’s door'}
 else if(phase==='start'){set('starting','Starting engine…',true);motor('start')}
 else if(phase==='ready'){set('drive','Pause');throttle=true;motor('road');$('pedals').hidden=false}
 else if(phase==='drive'){throttle=!throttle;if(!throttle){speed=0;rpm(-1)}stale=true;button.textContent=throttle?'Pause':'Drive'}
 else if(phase==='finish'){
 rpm(-1);rig.stretch(false);rig.detach();root.position.set(-5.4,0,16);rig.arms.visible=true;root.rotation.y=pi;wheel.rotation.z=0;model.speed('P    0 mph')
 document.body.classList.remove('atcar');cam.position.set(2.2,1.61,15);cam.fov=cam.aspect<1?81:60
 cam.updateProjectionMatrix();reset();loaded=0;speed=metres=offset=steer=0;held={};throttle=false;set('walk','Walk to exit')
 }
 }
 function waiting(){
 let b=getBags()[loaded]
 for(let i=loaded;i<getBags().length;i++){
 let a=getBags()[i];a.visible=i<loaded+2;a.position.set(i===loaded?-.345:-.667,i===loaded?.61:.572,2.68);a.rotation.set(.04,.14,.06);a.scale.setScalar(.94)
 }
 if(b)rig.left(V(-.432,.952,2.693),leftShoulder,1,1,-.09)
 }
 function bagAction(){
 const bags=getBags(),t=clock
 let lean=phase==='loading'?ease(clock/.88)*(1-ease((clock-1.58)/.57)):0
 let high=phase==='closing'||phase==='open'?Math.sin(Math.min(1,clock/2.25)*pi):0
 face(V(0,1.55-.071*lean,3.59-.536*lean),V(0,1.08+.26*high-.129*lean,1.94))
 closeHands();waiting()
 if(phase==='open'||phase==='closing'){
 const up=phase==='open'
 if(up){
 let u=ease(t/.54)
 cam.position.lerp(from,1-u);cam.quaternion.slerp(look,1-u)
 }
 let grab=ease((t-(up?.34:0))/.48),move=ease((t-(up?.81:.5))/1.05),away=ease((t-(up?1.73:1.52))/.48)
 hatch.rotation.x=-1.875*(up?move:1-move)
 let reach=V(.09,-.797,up?.245:.017).applyQuaternion(hatch.quaternion).add(hatch.position)
 reach.add(V(.047,-.013,.129))
 let hand=V(.43,.541,3.22).lerp(reach,grab*(1-away))
 rig.right(hand,rightShoulder,.8*grab*(1-away),1.2)
 if(!once&&t>(up?.75:1.47)){motor(up?'open':'close');once=true}
 if(t>(up?2.26:2.06)){
 if(up){set('load','Load bag 1 of '+bags.length+' · E');label.textContent='0 / '+bags.length+' loaded'}
 else set('enter','Get in · E')
 }
 }else if(phase==='loading'){
 let b=bags[loaded],lift=ease(t/.54),push=ease((t-.49)/.82),drop=ease((t-1.27)/.39),back=ease((t-1.61)/.49)
 let x=([0,-.465,.465])[loaded%3],z=1.34+.31*Math.floor(loaded%9/3)
 if(bags.length===2)x=loaded?.245:-.245
 if(bags.length<=3)z=1.772
 const pos=V(-.345,.61,2.68).lerp(V(-.18,.978,2.49),lift).lerp(V(x,.946,z),push).lerp(V(x,.705,z),drop)
 b.position.copy(pos);b.rotation.set(0,.14*(1-push),.043*Math.sin(t*5)*(1-drop))
 rig.left(pos.clone().add(V(-.083,.332,.023)).lerp(V(-.473,.48,3.27),back),leftShoulder,1-back,1,-.078)
 let support=ease(t/.34)*(1-back)
 rig.right(V(.44,.53,3.28).lerp(pos.clone().add(V(.221,.096,.096)),support),rightShoulder,.58*support,1)
 if(t>1.59&&!once){once=true;foley('drop');foley('brush')}
 if(t>2.14){if(loaded>=9)bags[loaded-9].visible=false;loaded++
 label.textContent=loaded+' / '+bags.length+' loaded'
 if(loaded<bags.length)set('load','Load bag '+(loaded+1)+' of '+bags.length+' · E')
 else set('close','Close boot · E')
 }
 }
 }
 function cabin(){
 let t=clock,car=phase==='boarding'
 let eye=V(.427,1.319,.169),aim=V(.427,1.137,-1.322)
 let seated=V(.425,1.31,.15)
 if(car){
 let a=ease(t/1.07),side=ease((t-1.01)/1.04),reach=ease((t-2)/.51),open=ease((t-2.46)/.7),enter=ease((t-3.17)/1.12),close=ease((t-4.39)/.66)
 let pos=V(0,1.55,3.59).lerp(V(1.501,1.57,2.71),a).lerp(V(1.534,1.45,.714),side).lerp(eye,enter)
 let target=V(0,1.08,1.94).lerp(V(.922,.958,.232),a).lerp(aim,enter)
 face(pos,target)
 door.rotation.y=1.008*(open-close)
 closeHands()
 let grab=V(.075,-.061,1.212).applyQuaternion(door.quaternion).add(door.position)
 let wrist=grab.add(V(.137,0,.088)).lerp(V(1.75,.63,1.115),1-reach)
 if(t<3.4)rig.right(wrist,V(1.99,.82,1.336),.9*reach,1.06)
 else rig.right(V(-.126,-.056,.994).applyQuaternion(door.quaternion).add(door.position).add(V(-.055,.04,.11)),V(.65,.714,.42),.82,1)
 if(!once&&t>2.39){motor('handle');once=true}
 if(!twice&&t>4.94){motor('shut');twice=true}
 if(t>5.14){label.textContent='Driver’s seat';set('start','Start engine · E')}
 return
 }
 face(eye,aim)
 let turn=wheel.rotation.z
 const grip=(x)=>V(x,.028,0).applyQuaternion(wheel.quaternion).add(wheel.position)
 const l=grip(-.175).add(V(-.074,.03,.06)),rr=grip(.175).add(V(.074,.03,.06))
 if(phase==='starting'){
 let press=ease(t/.42)*(1-ease((t-.68)/.52))
 l.lerp(V(.133,.83,-.415),press)
 if(t>1.08&&!once){once=true;model.speed('D    0 mph');rpm(0)}
 if(t>2.11){set('ready','Drive away · E');label.textContent='Exit lane · Drive'}
 }
 rig.left(l,V(.144,.611,.293),.96,1.04,-.21)
 rig.gripRight(rr,V(.769,.611,.293))
 }
 function drive(dt){
 const accel=held.KeyW||held.ArrowUp,brake=held.KeyS||held.ArrowDown||held.Space||braking
 speed=Math.max(0,Math.min(8.4,speed+dt*(brake?-9:throttle||accel?2.68:-4.9)))
 if(speed<.01)speed=0
 metres+=speed*dt
 let axis=Number(!!(held.KeyD||held.ArrowRight))-Number(!!(held.KeyA||held.ArrowLeft))
 steer=T.MathUtils.damp(steer,axis,6,dt)
 let radius=4.15,s=Math.max(0,metres-2.15),angle=Math.min(pi/2,s/radius)
 let curved=angle>.001&&angle<pi/2
 offset=T.MathUtils.clamp(offset+steer*dt*speed*.31,-.55,.55)
 let x=-5.4-radius*(1-Math.cos(angle))-Math.max(0,s-radius*pi/2)-offset*Math.cos(angle)
 let z=16+Math.min(metres,2.15)+radius*Math.sin(angle)-offset*Math.sin(angle)
 root.position.set(x,0,z);root.rotation.y=pi-angle-steer*.047
 wheel.rotation.z=T.MathUtils.damp(wheel.rotation.z,-(curved?.64:0)-steer*.27,6,dt)
 for(let o of wheels)o.rotation.x-=speed*dt/.36
 let mph=Math.round(speed*2.237)
 if(mph!==prev){prev=mph;model.speed('D    '+mph+' mph');label.textContent='Way out · '+mph+' mph'}
 if(throttle||speed>0)rpm(speed);else rpm(-1)
 if(metres>=37){speed=0;model.speed('P    0 mph');rpm(-1);$('pedals').hidden=true;set('finish','Shop again');label.textContent='Journey complete';$('toast').textContent='Shopping loaded · Car park exited';$('toast').hidden=false}
 }
 document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
 held={};if(phase==='drive'&&throttle)action()
 if(phase==='ready')rpm(-1)
 }
 })
 let prev=-1
 function frame(dt){
 let id=cam.aspect+'-'+innerWidth
 if(!stale&&id===size&&!button.disabled&&(phase!=='drive'||(!throttle&&speed===0&&!held.KeyW&&!held.ArrowUp))){
 if(phase==='ready'&&clock<12){clock+=dt;if(clock>=12)rpm(-1)}
 return false
 }
 stale=false;size=id;clock+=dt
 cam.fov=cam.aspect<1?85:phase==='open'||phase==='load'||phase==='loading'||phase==='close'||phase==='closing'||phase==='enter'?63:78
 cam.updateProjectionMatrix()
 if(['open','load','loading','close','closing','enter'].includes(phase))bagAction()
 else{if(phase==='drive')drive(dt);cabin()
 if(metres>25){
 rig.arms.visible=false
 let travel=Math.min(1,(metres-25)/12)
 face(V(-2.25+travel*1.44,1.96+travel*1.11,5.37+travel*3.96),V(0,.862,-1.56))
 cam.fov=cam.aspect<1?79:54;cam.updateProjectionMatrix()
 }}
 return true
 }
 for(let id of ['left','right','brake']){
 let b=$(id),key={left:'KeyA',right:'KeyD',brake:'KeyS'}[id]
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held[key]=true}
 b.onlostpointercapture=()=>held[key]=false
 }
 return {action,cancel,frame,hud,walk,get walking(){return guide},get active(){return phase!=='walk'},key(k,down){if(k==='KeyE'&&down)action();else held[k]=down},blur(){held={}}}
}
