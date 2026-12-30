import * as T from 'three'
import {rounded} from './hands.js'
export const V=(...a)=>new T.Vector3(...a),pi=Math.PI
const mat=(color,metalness=.08,roughness=.42)=>new T.MeshStandardMaterial({color,metalness,roughness}),lit=color=>new T.MeshBasicMaterial({color})
const ink=mat(0x191d23),liner=mat(0x383b41),black=mat(0x101315),chrome=mat(0xc7d3da,.32),paint=mat(0x1475ad,.24,.22),rail=mat(0x636d75),red=lit(0xfb2839),led=lit(0xf5fdff),amber=lit(0xffae24)
function part(parent,g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
function group(parent,x,y,z){let o=new T.Group();o.position.set(x,y,z);parent.add(o);return o}
function skin(parent,x,y,z,w,h,d,m,r=.025){return rounded(parent,x,y,z,w,h,d,m,r)}
function rod(parent,a,b,r,m){let o=part(parent,new T.CylinderGeometry(r,r,a.distanceTo(b),12),m,0,0,0);o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o}
function glass(parent,x,y,z,w,h,angle,side=false){
 let a=part(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0x5587a6,transparent:true,opacity:side?.23:.087,side:T.DoubleSide,depthWrite:false}),x,y,z)
 a.rotation.x=angle;if(side)a.rotation.y=pi/2
}
function print(parent,x,y,z,w,h,str,bg,fg,px=86){
 let c=document.createElement('canvas');c.width=560;c.height=Math.round(560*h/w)
 let p=c.getContext('2d'),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 part(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
 function draw(s){p.fillStyle=bg;p.fillRect(0,0,c.width,c.height);p.font='bold '+px+'px Arial';p.textAlign='center';p.textBaseline='middle';p.fillStyle=fg;p.fillText(s,280,c.height*.53,528);map.needsUpdate=true}
 draw(str);return draw
}
export function car(scene){
 let root=group(scene,-5.4,0,16);root.rotation.y=pi
 const B=(...a)=>skin(root,...a)
 B(0,.392,0,1.88,.39,4.32,paint,.123)
 B(0,.255,0,1.89,.165,4.28,ink,.068)
 B(0,.58,.04,1.78,.104,4.12,liner)
 B(0,.663,-1.55,1.842,.485,1.13,paint,.145)
 B(0,.887,-1.485,1.765,.09,1.18,paint,.043).rotation.x=-.065
 B(0,1.622,.586,1.685,.119,2.67,paint,.055)
 B(0,1.553,.59,1.596,.071,2.61,ink)
 B(0,.638,1.51,1.71,.081,1.09,ink)
 B(0,.688,1.56,1.414,.022,.966,liner)
 B(0,.527,2.09,1.91,.154,.184,ink,.04)
 B(0,.612,2.094,1.63,.027,.12,chrome)
 B(0,.852,1.086,1.7,.606,.14,ink)
 let wheels=[],door=group(root,.902,.92,-.985)
 for(let s of [-1,1]){
 B(s*.843,.771,1.267,.198,.511,1.617,paint,.079)
 B(s*.761,.785,1.568,.165,.326,.94,liner)
 B(s*.847,1.254,1.837,.14,.721,.32,paint,.059).rotation.x=-.22
 B(s*.819,1.253,.51,.084,.634,.114,black)
 B(s*.823,1.253,1.386,.073,.64,.103,ink)
 glass(root,s*.84,1.261,1.104,1.229,.57,0,true)
 B(s*.682,1.708,.603,.057,.06,2.445,rail)
 B(s*.958,.853,.777,.039,.041,.218,chrome)
 B(s*.847,.798,1.989,.219,.259,.231,ink)
 B(s*.845,.857,2.113,.201,.09,.024,red)
 B(s*.845,.777,2.113,.201,.029,.028,led)
 B(s*.733,.387,2.176,.209,.033,.02,red)
 B(s*.715,.691,-2.112,.396,.1,.029,led)
 B(s*.716,.36,-2.108,.215,.035,.024,led)
 let mount=s===1?door:group(root,-.902,.92,-.985)
 skin(mount,0,-.185,.719,.104,.502,1.423,paint,.045)
 skin(mount,-s*.072,-.174,.711,.065,.467,1.398,ink)
 skin(mount,0,.066,.722,.094,.053,1.437,ink)
 skin(mount,0,.339,1.411,.076,.622,.047,ink)
 skin(mount,s*.061,-.061,1.222,.047,.046,.224,chrome)
 skin(mount,-s*.115,-.064,1.012,.06,.04,.32,rail)
 skin(mount,s*.133,.153,.264,.283,.122,.146,paint,.05)
 skin(mount,s*.153,.153,.34,.205,.09,.008,chrome)
 glass(mount,0,.341,.799,1.157,.548,0,true)
 rod(root,V(s*.897,.922,-1.041),V(s*.785,1.586,-.699),.052,ink)
 B(s*.442,.63,.159,.636,.217,.595,ink,.09)
 B(s*.442,.939,.451,.63,.764,.18,liner,.08).rotation.x=.125
 B(s*.442,1.381,.497,.361,.234,.145,ink,.065)
 B(s*.46,1.252,1.086,.32,.193,.142,liner,.055)
 for(let z of [-1.373,1.378]){
 let hub=group(root,s*.931,.361,z);wheels.push(hub)
 let disk=(r,w,x,m)=>{let o=part(hub,new T.CylinderGeometry(r,r,w,40),m,s*x,0,0);o.rotation.z=pi/2}
 disk(.36,.185,0,black);disk(.265,.198,.005,rail);disk(.234,.205,.008,black);disk(.074,.224,.011,chrome)
 for(let i=0;i<10;i++){let a=i*pi/5;skin(hub,s*.119,.149*Math.cos(a),.149*Math.sin(a),.025,.199,.034,chrome,.009).rotation.x=a}
 }
 }
 glass(root,0,1.257,-.873,1.637,.703,.493)
 B(0,.712,-2.137,.829,.183,.035,ink)
 let hatch=group(root,0,1.593,1.878)
 const H=(...a)=>skin(hatch,...a)
 H(0,-.685,.148,1.495,.48,.164,paint,.045)
 H(0,-.218,.064,1.494,.493,.045,ink,.014).rotation.x=-.306
 H(0,-.215,.085,1.36,.382,.026,mat(0x263d4d),.011).rotation.x=-.306
 H(0,-.34,.149,.64,.027,.019,black)
 H(0,.023,.089,1.695,.07,.329,ink)
 H(0,.014,.257,.599,.024,.013,red)
 H(0,-.519,.24,1.501,.098,.024,ink)
 H(0,-.524,.257,1.44,.019,.009,red)
 H(0,-.691,.241,.608,.17,.023,ink)
 print(hatch,0,-.69,.256,.567,.134,'LM26 SBY','#ffbc24','#131619',120)
 H(0,-.81,.24,.31,.043,.051,black)
 print(hatch,0,-.595,.25,.357,.053,'A U R O R A','#0a597d','#ffffff',67)
 for(let s of [-1,1])H(s*.62,-.55,.256,.211,.05,.016,red)
 H(0,-.688,.055,1.339,.421,.028,ink)
 H(.187,-.823,.03,.26,.048,.05,rail)
 let shadow=B(0,.013,0,2.047,.008,4.464,new T.MeshBasicMaterial({transparent:true,opacity:.4,color:0x090907}),.003)
 // Right-hand drive cockpit
 B(0,.806,-.837,1.699,.248,.556,ink,.081)
 B(0,.81,-.538,1.55,.025,.049,chrome)
 B(0,.688,-.216,.218,.169,1.015,liner,.048)
 B(0,.954,-.609,.409,.239,.058,black)
 print(root,0,.956,-.577,.372,.188,'Car park   →   EXIT','#123c41','#99f8da',55)
 B(.427,.951,-.643,.499,.224,.13,black)
 let speed=print(root,.427,.965,-.575,.437,.145,'P    0 mph','#121e24','#c0faff',84)
 let starter=B(.182,.821,-.509,.064,.064,.032,lit(0xff5b20))
 let wheel=group(root,.425,.883,-.414)
 wheel.rotation.x=-.245
 part(wheel,new T.TorusGeometry(.183,.019,12,52),ink,0,0,0)
 skin(wheel,0,0,0,.163,.114,.065,black,.023)
 skin(wheel,0,0,0,.347,.04,.037,rail);skin(wheel,0,-.108,0,.038,.132,.037,rail)
 skin(wheel,0,0,.036,.053,.021,.009,chrome)
 return {root,door,hatch,wheel,speed,wheels,starter}
}
