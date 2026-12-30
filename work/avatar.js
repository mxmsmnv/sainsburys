import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {carrier} from './carriers.js'
import {basket} from './hands.js'
import bytes from './shopper.glb'
const V=(...v)=>new T.Vector3(...v),Q=()=>new T.Quaternion()
async function playerMesh(packed){
 const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
 const data=await new Response(stream).arrayBuffer()
 let offset=0
 function read(Type,count){
  const values=new Type(data,offset,count)
  offset=(offset+values.byteLength+3)&~3
  return values
 }
 const [vertices,indices,colorSize,detailSize]=read(Uint32Array,4)
 const geometry=new T.BufferGeometry()
 function field(name,Type,size,normalized=false){
  geometry.setAttribute(name,new T.BufferAttribute(read(Type,vertices*size),size,normalized))
 }
 field('position',Float32Array,3);field('normal',Float32Array,3);field('uv',Float32Array,2)
 field('skinIndex',Uint8Array,4);field('skinWeight',Uint8Array,4,true)
 geometry.setIndex(new T.BufferAttribute(read(Uint16Array,indices),1))
 async function image(length){
  const url=URL.createObjectURL(new Blob([read(Uint8Array,length)],{type:'image/jpeg'}))
  try{return await new T.TextureLoader().loadAsync(url)}finally{URL.revokeObjectURL(url)}
 }
 const [map,normalMap]=await Promise.all([image(colorSize),image(detailSize)])
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const material=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.55,.55),roughness:.84})
 return {geometry,material}
}
export async function loadWalker(){
 const parse=data=>new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
 const [asset,mum,older,rider]=await Promise.all([bytes,require('./hiker.glb'),require('./dog-walker.glb'),require('./cyclist.glb')].map(parse))
 Object.assign(asset,{mum,older,rider})
 if(ERIC_PLAYER)asset.player=await playerMesh(require('./eric/player.gz'))
 return asset
}
function point(bone){return bone.getWorldPosition(V())}
export function aim(joint,end,target){
 const p=point(joint)
 const change=Q().setFromUnitVectors(point(end).sub(p).normalize(),target.clone().sub(p).normalize())
 const basis=joint.parent.getWorldQuaternion(Q())
 joint.quaternion.premultiply(basis.clone().invert().multiply(change).multiply(basis))
 joint.updateWorldMatrix(false,true)
}
// Two-link inverse kinematics. The elbow pole stays outside the torso.
export function reach(a,b,c,goal,pole){
 const start=point(a),elbow=point(b)
 const u=start.distanceTo(elbow),v=point(c).distanceTo(elbow)
 const dir=goal.clone().sub(start),span=T.MathUtils.clamp(dir.length(),Math.abs(u-v)+.001,u+v-.0001)
 dir.normalize()
 const along=(u*u-v*v+span*span)/(2*span)
 const bend=pole.addScaledVector(dir,-dir.dot(pole)).normalize()
 aim(a,b,start.addScaledVector(dir,along).addScaledVector(bend,Math.sqrt(Math.max(0,u*u-along*along))))
 aim(b,c,goal)
}
export function adult(scene,asset,tint=null){
 const root=new T.Group(),model=clone(asset.scene)
 // The pedestrian GLB folds quantisation into its inverse bind matrices.
 // Eric uses unquantised metres, so bind him before turning the player.
 if(!tint&&asset.player){
  model.updateMatrixWorld(true)
  const mesh=model.getObjectByProperty('isSkinnedMesh',true)
  mesh.geometry=asset.player.geometry;mesh.material=asset.player.material
  mesh.bind(new T.Skeleton(mesh.skeleton.bones))
  mesh.name='Eric'
 }
 scene.add(root);root.add(model);model.rotation.y=Math.PI
 const bone=name=>model.getObjectByName(name)
 const mixer=new T.AnimationMixer(model)
 const action=name=>mixer.clipAction(T.AnimationClip.findByName(asset.animations,name)).play()
 const idle=action('idle'),walk=action('walk')
 const spine=bone('spine'),chest=bone('chest'),head=bone('head')
 const floor=new T.Mesh(new T.CircleGeometry(.34,32),new T.MeshBasicMaterial({color:0x1c1511,transparent:true,depthWrite:false,opacity:.29}))
 floor.rotation.x=-Math.PI/2;floor.position.y=.022;floor.scale.set(.89,.68,1);root.add(floor)
 model.traverse(o=>{
 if(!o.isSkinnedMesh)return
 o.frustumCulled=false;o.receiveShadow=true
 o.material=o.material.clone();o.material.side=T.FrontSide
 if(tint){
 o.material.onBeforeCompile=shader=>{
 shader.uniforms.fabric={value:new T.Color(tint)}
 shader.fragmentShader='uniform vec3 fabric;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec3 dye=diffuseColor.rgb;
 float chroma=max(max(dye.r,dye.g),dye.b)-min(min(dye.r,dye.g),dye.b);
 float cotton=(1.-smoothstep(.025,.105,chroma))*smoothstep(.065,.18,dye.g);
 diffuseColor.rgb=mix(dye,dye*fabric,cotton);`)
 }
 }
 })
 const sides=tint?[]:[-1,1].map(sign=>{
 const get=n=>bone(n+(sign<0?'_L':'_R'))
 const bag=carrier(root);bag.visible=false
 return {sign,arm:get('upperarm'),fore:get('forearm'),hand:get('hand'),middle:get('middle_01'),bag,
 fingers:['index','middle','ring','pinky'].flatMap(n=>[1,2,3].map(i=>get(n+'_0'+i)))}
 })
 const contents=new Map()
 const bin=tint?null:basket()
 if(bin){bin.visible=false;root.add(bin)}
 const joints=[spine,chest,head,...sides.flatMap(a=>[a.arm,a.fore,a.hand,...a.fingers])]
 const saved=joints.map(j=>j.quaternion.clone())
 function pose(dt,phase,amount,loads=0,twist=0,look=0,handle=null,small=false,items=null){
 // Clear procedural offsets even when the animation mixer skips constant tracks.
 joints.forEach((b,i)=>b.quaternion.copy(saved[i]))
 idle.setEffectiveWeight(1-amount);walk.setEffectiveWeight(amount)
 walk.time=(phase/(2*Math.PI))%1;walk.paused=true
 mixer.update(dt)
 joints.forEach((b,i)=>saved[i].copy(b.quaternion))
 spine.rotateX(handle?.31:0)
 chest.rotateY(twist*.55)
 head.rotateY(twist*.36);head.rotateX(T.MathUtils.clamp(-look*.48,-.32,.38)-(handle?.22:0))
 if(!bin)return
 bin.visible=small
 if(small&&items){
 for(const [item,copy] of contents)if(!items.has(item)){bin.remove(copy);contents.delete(item)}
 for(const [item,obj] of items){
 if(!contents.has(item)){const copy=obj.clone();contents.set(item,copy);bin.add(copy)}
 const copy=contents.get(item)
 copy.visible=obj.visible;copy.position.copy(obj.position);copy.quaternion.copy(obj.quaternion)
 }
 }
 root.updateMatrixWorld(true)
 const absolute=(x,y,z)=>root.localToWorld(V(x,y,z))
 const direction=(x,y,z)=>V(x,y,z).applyQuaternion(root.quaternion)
 for(const {sign:s,arm,fore,hand,middle,bag,fingers} of sides){
 const loaded=loads>0&&(s===1||loads>1),holding=small&&s===-1
 bag.visible=loaded
 if(!handle&&!loaded&&!holding)continue
 const z=-.06+.048*s*amount*Math.sin(phase)
 const grip=handle?handle.clone().add(direction(s*.173,0,0)):absolute(s*.395,.81,z)
 const wrist=grip.clone().add(handle?direction(0,.056,.068):direction(-s*.023,.088,.019))
 reach(arm,fore,hand,wrist,direction(s*.36,-.9,.51))
 if(handle){
 gripBar(hand,middle,fingers,grip,direction,s)
 }else{
 aim(hand,middle,grip)
 fingers.forEach((finger,i)=>finger.rotateX(-[.3,.7,.48][i%3]))
 }
 const anchor=root.worldToLocal(point(middle))
 if(loaded){
 bag.position.copy(anchor);bag.position.y-=.326
 bag.rotation.set(.10*amount*Math.sin(phase)*s,s*.92,0)
 }
 if(holding){
 bin.rotation.set(.04*Math.sin(phase),Math.PI/2,0)
 bin.position.copy(anchor).sub(V(-.17,.119,0).applyQuaternion(bin.quaternion))
 }
 }
 }
 return {root,pose}
}

export function gripBar(hand,middle,fingers,grip,direction,s){
 // Rest the palm above the bar, with the knuckles parallel to it.
 aim(hand,middle,grip.clone().add(direction(0,.032,-.023)))
 const axis=point(middle).sub(point(hand)).normalize()
 const across=point(fingers[0]).sub(point(fingers[9])).projectOnPlane(axis).normalize()
 const inward=direction(-s,0,0).projectOnPlane(axis).normalize()
 const roll=Math.atan2(axis.dot(across.clone().cross(inward)),across.dot(inward))
 const localAxis=axis.applyQuaternion(hand.getWorldQuaternion(Q()).invert())
 hand.rotateOnAxis(localAxis,roll);hand.updateWorldMatrix(false,true)
 for(let i=0;i<12;i+=3){
  const [base,mid,tip]=fingers.slice(i,i+3)
  aim(base,mid,point(base).add(direction(0,-.039,-.013)))
  aim(mid,tip,point(mid).add(direction(0,-.019,.022)))
  tip.rotateX(-.65)
 }
}
