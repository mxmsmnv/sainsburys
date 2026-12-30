import {neighbours as stories} from './locals.js'
import {touches} from './collision.js'
import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {basket} from './hands.js'
import {reach,aim,gripBar} from './avatar.js'
import {bicycle} from './bike.js'

const V=(...v)=>new T.Vector3(...v),pi=Math.PI
const smooth=t=>T.MathUtils.smoothstep(t,0,1)
const disc=new T.CircleGeometry(1,24).rotateX(-pi/2)
const shade=new T.MeshBasicMaterial({color:0x24170e,opacity:.25,transparent:true,depthWrite:false})
export function person(scene,asset,scale,tint,child=false,look={}){
 const root=new T.Group(),model=clone(asset.scene),shadow=new T.Mesh(disc,shade)
 scene.add(root);root.add(shadow,model);root.scale.setScalar(scale)
 shadow.scale.set(.27,1,.21);shadow.position.y=.02
 model.rotation.y=pi
 const skin=model.getObjectByProperty('isSkinnedMesh',true)
 skin.boundingSphere=new T.Sphere(V(0,.85,0),1.23);skin.receiveShadow=true
 skin.material=skin.material.clone();skin.material.side=T.FrontSide
 const bones=Object.fromEntries(skin.skeleton.bones.map(b=>[b.name,b]))
 const mixer=new T.AnimationMixer(model)
 const play=name=>mixer.clipAction(T.AnimationClip.findByName(asset.animations,name)).play()
 const idle=play('idle'),walk=play('walk')
 walk.paused=true
 // Colour skin and fabric separately using the existing albedo detail.
 const {tone=0xe7b99b,width=1,cap}=look
 root.scale.x*=width
 if(!child)bones.head.scale.set(width,1,1)
 if(cap&&!child){
  const knit=new T.MeshStandardMaterial({color:cap,roughness:.94})
  const top=new T.Mesh(new T.SphereGeometry(.135,20,12,0,pi*2,0,pi*.54),knit)
  top.position.set(0,.112,.004);top.scale.set(.83,.87,1);bones.head.add(top)
  const cuff=new T.Mesh(new T.CylinderGeometry(.135,.138,.046,24,1,true),knit)
  cuff.position.y=-.007;top.add(cuff)
 }
 if(tint||look.tone){
 skin.material.onBeforeCompile=shader=>{
 shader.uniforms.dye={value:new T.Color(tint||0xcccccc)}
 shader.uniforms.pigment={value:V(...new T.Color(tone).toArray()).divide(V(...new T.Color(0xe7b99b).toArray()))}
 // Use the bind-pose height to keep the jeans and shoes independent of the jacket.
 shader.vertexShader='varying float jacket;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 jacket=smoothstep(-.14,.02,position.y);`)
 shader.fragmentShader='varying float jacket; uniform vec3 dye, pigment;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec3 base=diffuseColor.rgb;
 float grey=max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b));
 float mask=(1.-smoothstep(.02,.11,grey))*smoothstep(.035,.2,base.g);
 vec3 wool=mix(base,base*dye*1.45,mask);
 float fabric=smoothstep(.018,.055,max(base.b,base.g)-base.r);
 float warm=smoothstep(.075,.175,base.r-base.g)*smoothstep(.018,.067,base.g-base.b);
 float skinMask=warm*smoothstep(.31,.55,base.r);
 vec3 cloth=mix(base,mix(wool,vec3(max(base.b,base.g))*(.08+dye*1.45),fabric),jacket);
 diffuseColor.rgb=mix(cloth,base*pigment,skinMask);`)
 }
 }
 if(child){
 bones.head.scale.setScalar(1.28)
 bones.spine.scale.set(1.04,1.06,1.06)
 const hat=new T.Mesh(new T.SphereGeometry(.14,16,10,0,pi*2,0,pi*.54),new T.MeshStandardMaterial({color:tint}))
 hat.scale.set(.82,.84,1);hat.position.set(0,.111,.009);bones.head.add(hat)
 const brim=new T.Mesh(new T.TorusGeometry(.132,.017,7,24),hat.material)
 const pom=new T.Mesh(new T.SphereGeometry(.041,12,8),hat.material)
 pom.position.y=.141;hat.add(pom)
 brim.rotation.x=pi/2;brim.position.y=-.008;hat.add(brim)
 }
 const arms=[],legs=[]
 for(const s of [-1,1]){
 const joint=n=>bones[n+(s<0?'_L':'_R')]
 arms.push([joint('upperarm'),joint('forearm'),joint('hand')])
 legs.push([joint('thigh'),joint('calf'),joint('foot')])
 }
 const world=(x,y,z)=>root.localToWorld(V(x,y,z))
 const dir=(x,y,z)=>V(x,y,z).applyQuaternion(root.quaternion)
 const hands=['_L','_R'].map(suffix=>({
 middle:bones['middle_01'+suffix],
 fingers:['index','middle','ring','pinky'].flatMap(n=>[1,2,3].map(i=>bones[n+'_0'+i+suffix]))
 }))
 const edited=[...arms.flat(),...legs.flat(),bones.spine,bones.head,...hands.flatMap(h=>h.fingers)]
 const rest=edited.map(b=>b.quaternion.clone())
 function pose(dt,distance,speed,look){
 edited.forEach((b,i)=>b.quaternion.copy(rest[i]))
 walk.time=(distance/(1.36*scale)%1)*walk.getClip().duration
 walk.setEffectiveWeight(speed);idle.setEffectiveWeight(1-speed);mixer.update(dt)
 edited.forEach((b,i)=>rest[i].copy(b.quaternion))
 bones.head.rotateY(look)
 }
 function arm(s,goal){
 const chain=arms[s<0?0:1]
 reach(...chain,goal,dir(s*.48,-1,.62))
 return chain[2]
 }
 function hold(s,join){
 const wrist=arm(s,join.clone().add(dir(-.045*s,.037*s,0)))
 const {middle,fingers}=hands[s<0?0:1]
 aim(wrist,middle,join)
 fingers.forEach((b,i)=>b.rotateX(-[.26,.55,.34][i%3]))
 }
 return {root,bones,legs,model,world,dir,pose,arm,shadow,hands,hold}
}
export function shopper(actor){
 const bin=basket();actor.root.add(bin);bin.rotation.y=pi/2
 return phase=>{
 const wrist=actor.arm(1,actor.world(.355,.84,.044*Math.sin(phase)))
 const anchor=actor.root.worldToLocal(wrist.getWorldPosition(V()))
 bin.position.copy(anchor).sub(V(0,.206,.17))
 bin.rotation.x=.064*Math.sin(phase)
 }
}
function ride(actor,color){
 const roll=bicycle(actor.root,color)
 actor.shadow.scale.set(.2,1,.88)
 actor.model.position.y=.12
 return distance=>{
 const angle=roll(distance)
 actor.bones.spine.rotateX(.49);actor.bones.head.rotateX(-.37)
 actor.root.updateMatrixWorld(true)
 for(const s of [-1,1]){
 const leg=actor.legs[s<0?0:1],foot=leg[2]
 const orientation=foot.getWorldQuaternion(new T.Quaternion())
 const goal=actor.world(.112*s,.41+s*.155*Math.cos(angle),-.066+s*.155*Math.sin(angle))
 reach(...leg,goal,actor.dir(s*.11,0,-1))
 foot.quaternion.copy(foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(orientation))
 const hand=actor.arm(s,actor.world(s*.18,1.103,-.402))
 const {middle,fingers}=actor.hands[s<0?0:1]
 gripBar(hand,middle,fingers,actor.world(s*.18,1.05,-.47),actor.dir,s)
 }
 }
}
export function neighbours(scene,asset,moving){
 const paths=[],people=[]
 function lane(id,look,profile,from,to,offset,options={}){
 const {child,bag,tint,scale=1,height=0,speed=1.08,wait=2.5}=options
 const actor=person(scene,asset[profile]||asset,scale,tint,false,look)
 actor.lines=stories[id];people.push(actor)
 const kid=child&&person(scene,child.girl?asset.mum:asset,child.size,child.color,true,{tone:look.tone})
 const carry=bag&&shopper(actor)
 actor.greet=(dt,t)=>{
  actor.pose(dt,0,0,.07*Math.sin(t*1.6))
  actor.bones.head.rotateX(.095*Math.sin(t*5)*Math.exp(-t*.91))
  if(carry)carry(0)
  if(kid)kid.pose(dt,0,0,.22*Math.sin(t))
 }
 const length=Math.hypot(to[0]-from[0],to[1]-from[1])
 const yaw=Math.atan2(from[0]-to[0],from[1]-to[1])
 const walk=length/speed,span=walk+wait
 let time=offset,yieldSide=0,slide=0
 paths.push((dt,p)=>{
 const previous=time
 time=(time+dt)%(2*span)
 const back=time>=span,t=time%span,f=Math.min(1,t/walk)
 const angle=yaw+(back?pi:0)+pi*smooth((t-walk)/wait)
 const x=T.MathUtils.lerp(from[0],to[0],back?1-f:f),z=T.MathUtils.lerp(from[1],to[1],back?1-f:f)
 const range=Math.hypot(x-p.x,z-p.z)
 const visible=range<25&&!(z>3&&p.z< -5)
 actor.root.visible=visible;if(kid)kid.root.visible=visible
 if(!visible){yieldSide=slide=0;return}
 const distance=(f+Number(back))*length
 const weight=smooth(Math.min(t,walk-t)/.23)
 const turn=Math.sin(time*1.71)*.14+(1-weight)*.24
 const side=kid ? .306 : 0
 // Both members of a family yield together so their hands stay joined.
 const cross=(x-p.x)*Math.cos(yaw)-(z-p.z)*Math.sin(yaw)
 // Keep to the same side until the player has passed, even if they turn.
 if(range>2.24)yieldSide=0
 else if(!yieldSide||yieldSide*(cross+slide)<-.1)yieldSide=Math.sign(cross+slide)||1
 const clearance=yieldSide*smooth((2.22-range)/1.32)*Math.max(0,(kid?1.02:.73)-cross*yieldSide)
 const shift=slide+T.MathUtils.clamp(clearance-slide,-dt*1.68,dt*1.68)
 const px=x+Math.cos(yaw)*shift,pz=z-Math.sin(yaw)*shift
 const sx=side*Math.cos(angle),sz=-side*Math.sin(angle)
 const blocked=touches(p,px-sx,pz-sz,.295)||(kid&&touches(p,px+sx,pz+sz,.206))
 if(blocked){
  time=previous
  // Pause forward progress but keep yielding sideways when approached head-on.
  const step=shift-slide,dx=step*Math.cos(yaw),dz=-step*Math.sin(yaw)
  const safe=(who,r)=>!touches(p,who.root.position.x+dx,who.root.position.z+dz,r)
  if(safe(actor,.295)&&(!kid||safe(kid,.206))){
   for(const who of kid?[actor,kid]:[actor]){
    who.root.position.x+=dx;who.root.position.z+=dz
   }
   slide=shift
  }
 }else slide=shift
 const place=(who,s,r)=>{
  const pos=who.root.position
  if(!blocked){
   pos.set(px+s*sx,height,pz+s*sz)
   who.root.rotation.y=angle
  }
  moving.push({x:pos.x,z:pos.z,r})
  who.pose(dt,distance,blocked?0:weight,s*turn)
 }
 place(actor,-1,.295)
 if(kid){
 place(kid,1,.206)
 const join=actor.root.position.clone().lerp(kid.root.position,.55)
 join.y=height+.86
 actor.hold(1,join);kid.hold(-1,join)
 }
 if(carry){
 carry(distance*4.5)
 // Browse a shelf during the pause at the end of each shopping aisle.
 if(z<0&&t>walk){
 const stretch=Math.sin(pi*(t-walk)/wait)**4
 const wrist=actor.world(-.32,.84+.48*stretch,-.08-.52*stretch)
 actor.arm(-1,wrist)
 }
 }
 })
 }
 const son={size:.68,color:0xf69c31},daughter={girl:true,size:.73,color:0xd74671}
 // Leave the central checkout and door lanes open for the player.
 lane('kasia',{tone:0xefc2a5,width:0.96},'mum',[2.3,-7.08],[7.23,-7.08],2.2,{child:son,speed:.82,wait:4})
 lane('samuel',{tone:0x78432e,width:1.06},'dad',[-7.25,-8.37],[-2.35,-8.37],1.7,{child:daughter,tint:0x338790,speed:.85})
 lane('ines',{tone:0xb87550,width:0.98,cap:0x943644},'older',[.78,-4.6],[.78,-18.5],5.8,{bag:true,speed:.82})
 lane('priya',{tone:0xa35f3f,width:1.04},'mum',[-.68,-17.5],[-.68,-6.6],1.7,{bag:true,scale:.98,tint:0xa87dbe})
 lane('diego',{tone:0xbb7b55,width:0.94,cap:0x1c363d},'dad',[2.24,-15.6],[7.3,-15.6],3,{bag:true,tint:0x763b57})
 lane('june',{tone:0x8a5038,width:1.04},'older',[-7.3,-16.1],[-2.4,-16.1],.4,{tint:0x72977d})
 lane('amina',{tone:0xac6e4d,width:1.02},'mum',[-7.35,4.26],[7.35,4.26],3.2,{child:daughter,speed:.94,tint:0xd96831})
 lane('adam',{tone:0xe5b08a,width:1.05,cap:0x33547a},'dad',[-7.25,29.95],[10,29.95],9,{child:son,height:.104,tint:0x37638e})
 lane('kenji',{tone:0xcd9369,width:0.96},'older',[-5.72,5.53],[-1.4,5.53],2.8,{speed:.78})
 lane('elena',{tone:0xdfab88,width:1.03,cap:0x502c54},'mum',[-25,40.82],[12,40.82],19,{height:.104})
 lane('daniel',{tone:0x6c3925,width:1.06},'dad',[-23,53],[12,53],12,{height:.104,tint:0x8d4255})
 lane('olena',{tone:0xf0c3a2,width:0.97},'mum',[-29.28,55],[-29.28,70],5,{height:.104,tint:0x7a3245})
 lane('luca',{tone:0xc88d68,width:0.96,cap:0x6e242a},'dad',[-22,83],[6,83],13,{height:.104,tint:0x687e92})
 lane('maeve',{tone:0xebbd9f,width:1.02},'older',[26.24,107],[26.24,60],21,{height:.104,bag:true})
 function cycle(x0,x1,z,radius,v,start,color){
 const rider=person(scene,asset.rider,1,color),pedal=ride(rider,color)
 const straight=x1-x0,half=straight+pi*radius
 let distance=start,rate=1
 paths.push((dt,p)=>{
 const previous=distance
 distance+=dt*v*rate
 const d=distance%(2*half),s=d<half?1:-1,u=d%half,theta=Math.max(0,u-straight)/radius
 const x=(s>0?x0:x1)+s*(Math.min(u,straight)+radius*Math.sin(theta))
 const y=z-s*radius*Math.cos(theta)
 const ahead=(p.x-x)*s*Math.cos(theta)+(p.z-y)*s*Math.sin(theta)
 const across=Math.abs((p.z-y)*Math.cos(theta)-(p.x-x)*Math.sin(theta))
 rate=T.MathUtils.damp(rate,ahead>0&&across<1.28?smooth((ahead-1.54)/1.48):1,10,dt)
 rider.root.visible=p.z> -4&&Math.hypot(p.x-x,p.z-y)<32
 if(!rider.root.visible)return
 // Three overlapping discs follow the frame and wheels around both bends.
 const angle=(s>0?-pi/2:pi/2)-theta
 const offsets=[-.56,0,.56]
 if(offsets.some(t=>touches(p,x+t*Math.sin(angle),y+t*Math.cos(angle),.266))){
  distance=previous;rate=0
 }else{
  rider.root.position.set(x,0,y)
  rider.root.rotation.y=angle
 }
 const pos=rider.root.position,a=rider.root.rotation.y
 for(const t of offsets)moving.push({x:pos.x+t*Math.sin(a),z:pos.z+t*Math.cos(a),r:.266})
 rider.pose(dt,0,0,0);pedal(distance)
 })
 }
 cycle(-6.6,6.6,7.12,.78,2.32,8.55,0x15847b)
 cycle(-29,12,24.3,2.85,4.45,22,0xdb5140)
 const tick=(dt,p)=>{moving.length=0;for(const update of paths)update(dt,p)}
 tick.people=people
 return tick
}
