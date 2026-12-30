import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {rounded} from './hands.js'
import {roadSky} from './materials.js'
const pi=Math.PI
export const finish=(color,metalness=.4,roughness=.23,intensity=.31)=>new T.MeshStandardMaterial({color,metalness,roughness,envMap:roadSky(),envMapIntensity:intensity})
const tyre=new T.MeshStandardMaterial({color:0x101114,roughness:.86}),alloy=finish(0xc6cdd0,.6),obsidian=finish(0x080a0c,.28,.16,.13)
const windowTint=finish(0x12222b,.42,.125,.21)
const red=new T.MeshBasicMaterial({color:0xf12639}),white=new T.MeshBasicMaterial({color:0xf8feff})
export function mergeParts(parent){
 const sets=new Map()
 for(let obj of [...parent.children]){
 if(!obj.isMesh||obj.material.map||obj.material.transparent||obj.userData.moving)continue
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
// Successive rounded cross-sections describe the changing shoulder and waistline.
export function shell(parent,sections,material,power=.34){
 const vertices=[],indices=[],N=40
 const curve=a=>Math.sign(a)*Math.abs(a)**power
 sections.forEach(([z,w,low,top,taper=0],j)=>{
 for(let i=0;i<N;i++){
 const a=i*2*pi/N,f=.5+.5*curve(Math.sin(a))
 vertices.push(curve(Math.cos(a))*(w-taper*f),low+(top-low)*f,z)
 const u=j*N+i,v=j*N+(i+1)%N
 if(j)indices.push(u-N,v-N,u,u,v-N,v)
 }
 })
 for(let i=1,k=(sections.length-1)*N;i<N-1;i++)indices.push(0,i+1,i,k,k+i,k+i+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setIndex(indices);g.computeVertexNormals()
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(vertices.length/3*2),2))
 parent.add(new T.Mesh(g,material))
}
export function rim(parent,s,r=.383,premium=false){
 const hub=new T.Group();parent.add(hub)
 function disc(rad,x,d,m){
 let obj=new T.Mesh(new T.CylinderGeometry(rad,rad,d,48),m)
 obj.rotation.z=pi/2;obj.position.x=s*x;hub.add(obj)
 }
 disc(r,0,.21,tyre);disc(.285,.012,.218,alloy);disc(.266,.02,.212,obsidian);disc(.214,.023,.213,finish(0x54565b))
 disc(.065,.048,.203,alloy);disc(.041,.063,.185,obsidian)
 for(let i=0;i<5;i++){
 const a=i*2*pi/5
 for(let k of [-1,1]){
 const t=a+k*.15
 rounded(hub,s*.144,.154*Math.cos(t),.154*Math.sin(t),.024,.235,premium?.029:.046,alloy,.008).rotation.x=a+k*.261
 }
 }
 mergeParts(hub)
 if(!premium)hub.scale.setScalar(.88)
 return hub
}
export const lineup=[[-11,0x335374,0],[-8.56,0xdddcd4,1],[-2.49,0x953130,0],[5.4,0x32475a,2],[8.2,0x9da5ad,1],[11,0x244c45,2]]
export function neighbours(scene,solid,contact,sign){
 for(const [x,color,style] of lineup){
 const car=new T.Group(),paint=finish(color,.35,.21,.27)
 car.position.set(x,0,16);scene.add(car)
 const high=[1.44,1.57,1.67][style]
 const B=(...a)=>rounded(car,...a)
 shell(car,[[-2.09,.68,.31,.69],[-2,.866,.204,.83],[-1.45,.904,.19,.91],[.36,.907,.19,.974],[1.6,.91,.208,1.02],[2,.84,.26,.933],[2.08,.694,.31,.78]],paint)
 shell(car,[[-1.33,.8,.79,.93],[-.61,.828,.864,high-.048,.147],[-.24,.832,.889,high,.148],[.87,.825,.913,high-.018,.141],[style?1.66:1.34,.8,.914,style?high-.156:1.2,.106],[1.8,.72,.918,1.01]],windowTint)
 B(0,high-.027,style?.457:.19,1.34,.073,style?2.08:1.43,paint,.034)
 B(0,.476,-2.083,1.18,.23,.059,obsidian,.029)
 for(let k=0;k<4;k++)B(0,.394+.047*k,-2.115,1.081,.014,.013,alloy,.006)
 B(0,.304,-2.079,1.538,.081,.074,tyre,.023)
 B(0,.514,2.081,.66,.189,.039,obsidian,.019)
 B(0,.796,2.087,1.17,.024,.022,alloy,.009)
 B(0,.853,2.08,.083,.064,.035,alloy,.015)
 B(0,.331,2.039,1.51,.105,.073,obsidian,.03)
 for(const s of [-1,1]){
 B(s*.582,.713,-2.063,.47,.091,.048,white,.021).rotation.y=-s*.18
 B(s*.603,.793,2.057,.469,.097,.061,red,.027).rotation.y=s*.17
 B(s*.755,1.15,.28,.096,.48,.084,tyre,.03).rotation.z=s*.225
 B(s*.69,(high+.86)/2,-.935,.082,.089,1.02,paint,.037).rotation.x=-Math.atan((high-.86)/.72)
 B(s*.69,(high+.86)/2,1.39,.116,.123,1.02,paint,.035).rotation.x=.63
 B(s*.958,1.035,-.746,.229,.111,.158,paint,.045)
 for(const z of [-.049,.945])B(s*.906,.826,z,.026,.032,.183,alloy,.012)
 for(const z of [-1.318,1.343]){
 const hub=rim(car,s,.375)
 hub.position.set(s*.866,.331,z)
 }
 }
 mergeParts(car)
 if(style!==1)car.rotation.y=pi
 const plate=style===1?'KP21 BLU':style===2?'YK24 HJD':'LC19 VXP'
  sign(plate,x,.519,18.137,.51,.112,style===1?'#ffca27':'#fff','#12181c',0,'bold',.76)
 sign(plate,x,.519,13.867,.51,.112,style===1?'#fff':'#ffca27','#12181c',pi,'bold',.76)
 solid(x,16,2.04,4.3);contact(x,.012,16,3.86,6.72)
 }
}
