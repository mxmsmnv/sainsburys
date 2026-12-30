import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const V=(...v)=>new T.Vector3(...v),black=0x21262b,steel=0xc4cbd1
// The bike points down -Z. Combine the spokes, rims and frame into rigid parts.
export function bicycle(root,paint){
 const material=new T.MeshStandardMaterial({vertexColors:true,metalness:.28,roughness:.49})
 let parts=[]
 function add(g,color){
 const c=new T.Color(color),attr=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
 for(let i=0;i<attr.count;i++)attr.setXYZ(i,c.r,c.g,c.b)
 g.setAttribute('color',attr);parts.push(g)
 }
 function bar(a,b,r,col=paint){
 const d=V(...b).sub(V(...a)),m=V(...a).lerp(V(...b),.5)
 add(new T.CylinderGeometry(r,r,d.length(),9).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())).translate(...m),col)
 }
 function part(){
 const mesh=new T.Mesh(mergeGeometries(parts),material);root.add(mesh);parts=[];return mesh
 }
 function ring(radius,width,col){
 add(new T.TorusGeometry(radius,width,7,36).rotateY(Math.PI/2),col)
 }
 ring(.315,.024,black);ring(.287,.009,steel)
 for(let i=0;i<20;i++){
 const a=i*Math.PI/10
 bar([i%2?.025:-.025,0,0],[0,.29*Math.cos(a),.29*Math.sin(a)],.0022,steel)
 }
 bar([-.075,0,0],[.075,0,0],.024,black)
 const front=part(),rear=front.clone();root.add(rear)
 front.position.set(0,.34,-.68);rear.position.set(0,.34,.38)
 const seat=[0,.83,0],hub=[0,.33,-.14],stem=[0,.84,-.51]
 bar(seat,hub,.024);bar(seat,stem,.021);bar(hub,[0,.70,-.54],.025)
 bar([0,.7,-.54],[0,1.05,-.47],.021,black)
 bar([-.24,1.05,-.47],[.24,1.05,-.47],.014,steel)
 bar(seat,[0,.908,.02],.016,black)
 add(new T.SphereGeometry(1,14,8).scale(.087,.037,.135).translate(0,.908,.02),black)
 for(const s of [-1,1]){
 const axle=[s*.06,.34,.38]
 bar(axle,seat,.012);bar(axle,hub,.014)
 bar([s*.055,.34,-.68],[0,.72,-.53],.016)
 bar([s*.12,1.05,-.47],[s*.25,1.05,-.47],.022,black)
 }
 bar([.061,.34,.38],[.061,.25,-.14],.007,black)
 bar([.063,.385,.38],[.063,.416,-.14],.006,black)
 add(new T.TorusGeometry(.083,.012,7,24).rotateY(Math.PI/2).translate(.062,.33,-.14),black)
 part()
 const pedals=[-1,1].map(s=>{
 bar([s*.076,0,0],[s*.076,s*.155,0],.012,steel)
 bar([s*.061,s*.155,0],[s*.154,s*.155,0],.019,black)
 const crank=part();crank.position.set(0,.33,-.14);return crank
 })
 return distance=>{
 front.rotation.x=rear.rotation.x=-distance/.34
 const angle=-distance/.81
 for(const m of pedals)m.rotation.x=angle
 return angle
 }
}
