import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import packed from './fleet/cars.glb.gz'
import {roadSky} from './materials.js'
const pi=Math.PI
export const finish=(color,metalness=.4,roughness=.23,intensity=.31)=>new T.MeshStandardMaterial({color,metalness,roughness,envMap:roadSky(),envMapIntensity:intensity})
export function mergeParts(parent){
 const sets=new Map()
 for(let obj of [...parent.children]){
 if(!obj.isMesh||obj.material.map||obj.material.transparent||obj.userData.moving||obj.userData.fleet)continue
 obj.updateMatrix()
 const geom=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone()
 geom.applyMatrix4(obj.matrix)
 if(!sets.has(obj.material))sets.set(obj.material,[])
 sets.get(obj.material).push(geom)
 parent.remove(obj)
 }
 for(const [m,gs] of sets){
 const mesh=new T.Mesh(mergeGeometries(gs),m)
 parent.add(mesh)
 for(const g of gs)g.dispose()
 }
}

const models=new Map()
export async function loadCars(){
 const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
 const {scene}=await new GLTFLoader().parseAsync(await new Response(stream).arrayBuffer(),'')
 scene.traverse(o=>{
  if(!o.isMesh)return
  const [model,part,style]=o.name.split('_')
  if(!models.has(model))models.set(model,[])
  models.get(model).push({part,style,geometry:o.geometry,map:o.material.map})
 })
}
let palette
function materials(){
 if(!palette){
  const glass=opacity=>Object.assign(finish(0x375065,.28,.126,.43),{transparent:true,opacity,side:T.DoubleSide,depthWrite:false})
  const flat=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide})
  palette={rubber:finish(0x151619,0,.81),dark:finish(0x13151a,.11,.42),chrome:finish(0xc0c6ce,.7,.21,.7),
   steel:finish(0x747980,.65,.34),disc:finish(0x63666b,.4,.42),caliper:finish(0x353a40),
   trim:finish(0x473328,.05,.55),window:glass(.31),lens:glass(.28),privacy:glass(.78),
   indicator:flat(0xe58922),tail:finish(0xaf0714,.23,.21),light:finish(0xe9f4ff,.34,.17)}
  palette.tail.emissive.setHex(0x610007)
  palette.light.emissive.setHex(0x3b434e)
  for(const m of Object.values(palette))m.side=T.DoubleSide
 }
 return palette
}
function fit(model,parts,color){
 const paint=finish(color,.52,.215,.53)
 paint.side=T.DoubleSide
 for(const {part,style,geometry,map} of models.get(model)){
  const parent=parts[part]
  let material=style==='paint'?paint:materials()[style]
  if(map){
   const body=style==='mini0'||style==='audi2'
   material=finish(body?color:0xffffff,body?.31:.13,body?.25:.47,.31)
   material.map=map
   material.side=T.DoubleSide
   if(style==='audi3')material=materials().privacy
  }
  const mesh=new T.Mesh(geometry,material)
  mesh.userData.fleet=true
  if(part!=='body')mesh.position.copy(parent.position).multiplyScalar(-1)
  mesh.castShadow=model!=='bmw'&&!material.transparent
  mesh.receiveShadow=true
  parent.add(mesh)
 }
}
export function installX5(body,door,hatch){
 const parts={body,door,hatch}, wheels=[]
 for(let i=0;i<4;i++){
  const hub=new T.Group()
  hub.position.set((i<2?-1:1)*.82,.406,i%2?1.43:-1.534)
  parts['wheel'+i]=hub;body.add(hub);wheels.push(hub)
 }
 fit('bmw',parts,0x0a0d13)
 return wheels
}
export const lengths={mini:3.79,ford:4.30,audi:4.44}
export const lineup=[[-11,0xd5e8ff,'mini'],[-8.56,0xe9edf1,'ford'],[-2.49,0xffffff,'audi'],[5.4,0x254669,'ford'],[8.2,0xffffff,'mini'],[11,0x97b4cf,'audi']]
export function neighbours(scene,solid,contact){
 for(const [x,color,model] of lineup){
  const body=new T.Group()
  fit(model,{body},color)
  body.position.set(x,0,16)
  if(x===-2.49||x===5.4||x===8.2)body.rotation.y=pi
  scene.add(body)
  solid(x,16,2.04,lengths[model]);contact(x,.012,16,3.5,lengths[model]*1.43)
 }
}
