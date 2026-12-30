import * as T from 'three'
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js'
import brand from './s-logo.svg'
export function frontage({furniture,scene,box,sign,cyl,solid,light,orb,contact,plant}){
 const white=0xecebe6,graphite=0x292c2e,metal=0x848a89,brick=0xae6849
 const logo=new SVGLoader().parse(brand)
 const shapes=logo.paths.flatMap(path=>SVGLoader.createShapes(path))
 const geo=new T.ExtrudeGeometry(shapes,{depth:4,bevelEnabled:true,bevelSegments:3,bevelSize:.24,bevelThickness:.29,curveSegments:8})
 geo.center()
 const letters=new T.Mesh(geo,[new T.MeshStandardMaterial({color:0xf86b09,emissive:0x9e2901,emissiveIntensity:.52}),new T.MeshStandardMaterial({color:0xb34106})])
 letters.scale.set(.033,-.033,.043);letters.position.set(-1.36,5.23,.565);letters.castShadow=true
 scene.add(letters)
 for(let i=-4;i<=4;i++){
 box(i*2.036,5.17,.36,2.036,2.466,.071,0x945336)
 box(i*2.036,4.02,.419,2.027,.034,.064,metal)
 }
 box(0,6.46,.12,24.42,.13,.98,graphite)
 box(0,6.361,.46,24.28,.069,.33,metal)
 box(0,3.895,3.117,18.68,.227,.14,graphite)
 box(0,3.872,3.194,18.56,.046,.012,light(0xffa64a))
 for(let n=-6;n<=6;n++){
 box(n*1.445,3.652,1.66,.058,.083,2.966,metal)
 for(let j=0;j<2;j++){
 cyl(n*1.445+.46,3.661,1.03+j*1.324,.164,.038,graphite)
 cyl(n*1.445+.46,3.633,1.03+j*1.324,.124,.016,light(0xfff7dc))
 }
 }
 for(const s of [-1,1]){
 const x=s*10.64
 box(x,3.18,.02,3.08,6.34,.63,brick)
 box(x,.195,.319,3.15,.39,.124,graphite)
 for(let j=0;j<4;j++){
 const u=s*(9.21+.129*j)
 box(u,3.32,.394,.086,5.94,.193,0xb17244)
 }
 box(s*12.14,3.21,-11.9,.25,6.39,24.59,brick)
 box(s*12.14,6.413,-11.94,.39,.148,24.74,graphite)
 for(let k=0;k<5;k++){
 const u=s*(1.72+1.84*k)
 box(u,1.98,.153,.058,3.96,.11,metal)
 box(u,.17,.18,.114,.34,.11,graphite)
 }
 for(const z of [.55,2.72]){
 box(s*3.18,.38,z,.258,.76,.252,metal)
 box(s*3.18,3.56,z,.315,.19,.328,graphite)
 }
 box(s*5.4,.201,.25,7.38,.19,.312,metal)
 box(s*11.49,3.3,.42,.18,.458,.183,graphite)
 box(s*11.49,3.31,.52,.123,.265,.052,light(0xffefd1))
 // Timber benches, steel hoops and planted edges leave the trolley path open.
 const bx=s*7.41
    furniture.bench(bx,0,5.56,1,2.08)
    solid(bx,5.54,2.12,.61,1)
 for(let j=0;j<4;j++){
 const u=s*(11.55+j*.57)
 for(const z of [2.06,3.35])cyl(u,.449,z,.057,.9,metal)
 box(u,.906,2.705,.057,.057,1.353,metal)
 solid(u,2.71,.064,1.37,.91)
 }
 const tx=s*10.51
 box(tx,.234,6.69,3.16,.485,2.24,0xcac4b9)
 box(tx,.481,6.69,2.975,.037,2.062,0x443424)
 solid(tx,6.69,3.16,2.24,.6)
 furniture.bed(tx,.5,6.69,2.78,1.8,148)
    plant(scene,tx,6.69,s<0?0:2,1.05,.49)
 contact(tx,.009,6.69,5.35,4.62)
 for(let j=0;j<5;j++){
  const offset=14.65+j%2
  plant(scene,s*offset,-18+j*4.52,j%3,.94+.12*(j%3),0,offset-12.11)
 }
 }
}
