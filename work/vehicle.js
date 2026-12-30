import {finish,shell,rim,mergeParts} from './motors.js'
import {dashboard,roundel} from './panel.js'
import * as T from 'three'
import {rounded} from './hands.js'
export const V=(...a)=>new T.Vector3(...a),pi=Math.PI
const mat=(color,metalness=.08,roughness=.42)=>new T.MeshStandardMaterial({color,metalness,roughness}),lit=color=>new T.MeshBasicMaterial({color})
const ink=mat(0x191d23),liner=mat(0x383b41),black=mat(0x101315),chrome=finish(0xb8c3ca,.72,.22,.64),paint=finish(0x08090b,.57,.176,.31),rail=mat(0x636d75),red=lit(0xfb2839),led=lit(0xf5fdff),amber=lit(0xffae24)
function part(parent,g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
function group(parent,x,y,z){let o=new T.Group();o.position.set(x,y,z);parent.add(o);return o}
function skin(parent,x,y,z,w,h,d,m,r=.025){return rounded(parent,x,y,z,w,h,d,m,r)}
function rod(parent,a,b,r,m){let o=part(parent,new T.CylinderGeometry(r,r,a.distanceTo(b),12),m,0,0,0);o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o}
function glass(parent,x,y,z,w,h,angle,side=false){
 let a=part(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0x5587a6,transparent:true,opacity:side?.31:.14,side:T.DoubleSide,depthWrite:false}),x,y,z)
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
 const leather=mat(0x924728,.005,.67),piping=mat(0xba7041),wood=mat(0x3a241e),gloss=finish(0x0a0c10,.22,.23,.09),blue=lit(0x51baff)
 let root=group(scene,-5.4,0,16);root.rotation.y=pi
 const B=(...a)=>skin(root,...a)
 B(0,.392,0,1.89,.39,4.58,paint,.123)
 B(0,.255,0,1.86,.165,4.54,ink,.068)
 B(0,.58,.04,1.78,.104,4.12,ink)
 shell(root,[[-2.44,.791,.263,.777],[-2.395,.911,.215,.867],[-2.23,.976,.215,.956],[-1.71,.996,.248,1.006],[-1.22,.993,.279,1.018],[-.978,.952,.32,.996]],paint)
 B(0,.411,-2.463,1.48,.174,.05,gloss,.023)
 for(let i=-2;i<=2;i++)B(0,.403+i*.03,-2.496,1.332,.011,.008,rail,.004)
 B(0,.265,-2.416,1.688,.058,.104,gloss)
 for(let s of [-1,1]){
 B(s*.219,.723,-2.398,.431,.351,.186,chrome,.087)
 B(s*.219,.723,-2.422,.401,.321,.156,gloss,.077)
 for(let i=0;i<10;i++)B(s*(.054+i*.037),.723,-2.502,.013,.296-.048*Math.pow((i-4.5)/4.5,4),.018,chrome,.006)
 B(s*.662,.805,-2.404,.466,.135,.119,gloss,.048).rotation.y=-s*.263
 for(let i of [.539,.716]){
 const z=-2.529+(i-.44)*.26
 B(s*i,.778,z,.124,.021,.026,led,.009).rotation.y=-s*.26
 B(s*(i+.067),.803,z,.017,.077,.019,led,.006).rotation.z=-s*.413
 }
 B(s*.784,.483,-2.414,.224,.276,.102,gloss,.047).rotation.y=-s*.34
 B(s*.824,.45,-2.46,.022,.198,.038,chrome,.01).rotation.z=-s*.29
 const ridge=B(s*.444,.995,-1.585,.024,.013,1.147,paint,.006)
 ridge.rotation.set(-.046,s*.19,0)
 }
 const front=group(root,0,.489,-2.506);front.rotation.y=pi
 print(front,0,0,0,.535,.115,'LM26 SBY','#fbfbf7','#151719',110)
 roundel(root,0,.944,-2.294,.102,true).rotation.x=1.088

 shell(root,[[-.714,.724,1.574,1.618],[-.58,.794,1.56,1.673],[-.22,.844,1.566,1.71],[.99,.842,1.558,1.719],[1.72,.81,1.547,1.686],[1.99,.77,1.542,1.639]],paint,.58)
 B(0,1.561,.59,1.596,.052,2.61,ink)
 B(0,1.709,.536,1.27,.009,2.134,gloss)
 B(0,1.533,.481,1.265,.008,1.883,gloss)
 B(0,1.527,.416,1.31,.018,.067,black)
 B(0,1.734,1.73,.07,.091,.169,paint,.032)
 B(0,.638,1.51,1.71,.081,1.09,ink)
 B(0,.688,1.56,1.414,.022,.966,liner)
 B(0,.456,2.238,1.95,.383,.301,paint,.121)
 B(0,.274,2.308,1.874,.162,.185,black,.061)
 B(0,.322,2.404,1.156,.103,.028,rail,.013)

 B(0,.852,1.086,1.7,.606,.14,ink)
 let wheels=[],door=group(root,.902,.92,-.985)
 for(let s of [-1,1]){
 B(s*.853,.741,1.385,.262,.62,1.872,paint,.113)
 B(s*.86,.856,2.169,.231,.438,.37,paint,.102)
 B(s*.972,.309,0,.055,.085,2.46,chrome)
 B(s*.958,.454,.026,.054,.294,2.183,paint)
 B(s*.927,1.014,.438,.044,.037,2.484,chrome,.014)
 for(let z of [-1.5,1.49]){
 const arch=part(root,new T.TorusGeometry(.42,.032,8,36,pi),black,s*.988,.387,z)
 arch.rotation.y=pi/2
 }
 B(s*.727,.345,2.406,.288,.116,.049,chrome,.024)
 B(s*.727,.345,2.426,.251,.084,.026,black,.013)
 B(s*.767,.559,2.384,.212,.027,.02,red,.009)
 B(s*.761,.785,1.568,.165,.326,.94,liner)
 B(s*.822,1.275,1.894,.197,.664,.414,paint,.073).rotation.x=-.36
 B(s*.791,1.29,2.035,.141,.687,.193,paint,.066).rotation.x=-.46
 B(s*.819,1.253,.51,.084,.634,.114,black)
 B(s*.823,1.253,1.386,.073,.64,.103,ink)
 glass(root,s*.84,1.261,1.104,1.229,.57,0,true)
 B(s*.682,1.733,.603,.057,.06,2.445,rail)
 B(s*.992,.892,.777,.039,.041,.218,chrome)
 B(s*.834,.989,2.341,.236,.183,.057,gloss,.028)
 for(let k of [-1,1])B(s*.827,.989+k*.047,2.377,.203,.018,.017,red,.007).rotation.z=s*k*.11
 let mount=s===1?door:group(root,-.902,.92,-.985)
 skin(mount,0,-.185,.719,.146,.578,1.423,paint,.045)
 skin(mount,-s*.072,-.174,.711,.065,.467,1.398,ink)
 skin(mount,0,.066,.722,.094,.053,1.437,ink)
 skin(mount,0,.339,1.411,.076,.622,.047,ink)
 skin(mount,s*.082,-.061,1.222,.047,.046,.224,chrome)
 skin(mount,-s*.115,-.064,1.012,.06,.04,.32,rail)
 skin(mount,s*.133,.153,.264,.283,.122,.146,paint,.05)
 skin(mount,s*.153,.153,.34,.205,.09,.008,chrome)
 glass(mount,0,.341,.799,1.157,.548,0,true)
 rod(root,V(s*.897,.922,-1.122),V(s*.782,1.603,-.587),.05,paint)
 rod(root,V(s*.817,1.562,-.59),V(s*.818,1.574,1.831),.041,paint)
 rod(root,V(s*.852,1.519,-.628),V(s*.852,1.52,1.75),.009,chrome)
 skin(mount,-s*.13,-.125,.789,.057,.268,1.133,leather)
 skin(mount,-s*.165,-.16,.767,.087,.055,.699,ink)
 skin(mount,-s*.172,-.021,.798,.008,.011,1.146,blue)
 skin(mount,-s*.17,.007,.758,.009,.023,1.22,chrome)
 B(s*.442,.63,.159,.636,.217,.595,leather,.09)
 for(let k of [-1,1]){
 B(s*.442+k*.231,.996,.349,.118,.571,.209,leather,.055).rotation.x=.131
 B(s*.442+k*.215,.742,.142,.13,.114,.511,leather,.05)
 B(s*.442+k*.094,1.303,.491,.021,.18,.021,chrome)
 }
 for(let i=-2;i<=2;i++)B(s*.442+i*.067,.986,.321,.004,.498,.008,piping).rotation.x=.125
 B(s*.448,1.013,1.092,.651,.514,.159,leather,.072)
 B(s*.442,.939,.451,.63,.764,.18,leather,.08).rotation.x=.125
 B(s*.442,1.381,.497,.361,.234,.175,leather,.065)
 B(s*.46,1.252,1.086,.32,.193,.142,leather,.055)
 for(let z of [-1.5,1.49]){
 const hub=rim(root,s,.383,true);hub.position.set(s*.932,.383,z);wheels.push(hub)
 roundel(hub,s*.161,0,0,.066).rotation.y=s*pi/2
 }
 mergeParts(mount)
 }
 glass(root,0,1.257,-.854,1.694,.825,.655)
 let hatch=group(root,0,1.593,1.878)
 const H=(...a)=>skin(hatch,...a)
 H(0,-.758,.315,1.536,.474,.216,paint,.098)
 H(0,-.228,.176,1.559,.701,.066,paint,.032).rotation.x=-.47
 H(0,-.217,.209,1.408,.56,.039,finish(0x0e161b,.32,.134,.19),.018).rotation.x=-.47
 H(0,-.421,.365,.576,.028,.026,black)
 H(0,.047,.089,1.695,.089,.384,paint,.042)
 H(0,.032,.285,.61,.019,.011,red)
 H(0,-.799,.429,.613,.162,.023,black)
 print(hatch,0,-.797,.445,.535,.118,'LM26 SBY','#ffbd23','#171719',116)
 H(0,-.905,.424,.236,.028,.037,black)
 roundel(hatch,0,-.619,.452,.102)
 print(hatch,-.584,-.839,.432,.178,.075,'X5','#0c1014','#f6f6f6',201)
 print(hatch,.57,-.841,.433,.205,.044,'xDrive40i','#0c1014','#ededed',91)
 for(let s of [-1,1]){
 H(s*.556,-.602,.425,.409,.139,.044,gloss,.021)
 for(let k of [-1,1]){
 H(s*.529,-.602+k*.032,.455,.331,.018,.016,red,.007).rotation.z=s*k*.03
 H(s*.706,-.602+k*.021,.455,.061,.016,.017,red,.005).rotation.z=-s*k*.57
 }
 }
 H(0,-.781,.204,1.339,.354,.028,ink)
 H(.187,-.823,.181,.26,.048,.05,rail)
 mergeParts(hatch)
 let shadow=B(0,.013,0,2.047,.008,4.464,new T.MeshBasicMaterial({transparent:true,opacity:.4,color:0x090907}),.003)
 // Right-hand drive cockpit
 for(let side of [-1,1]){
 B(side*.47,.638,-.263,.539,.014,.589,black)
 B(side*.47,.695,-.627,.61,.21,.129,ink)
 for(let j=0;j<9;j++)B(side*.47,.646,-.04-j*.06,.468,.003,.009,ink)
 }
 B(0,.77,-.834,1.699,.272,.568,ink,.082)
 B(0,.764,-.544,1.64,.142,.083,leather,.038)
 B(0,.836,-.518,1.689,.071,.033,wood,.015)
 B(0,.872,-.499,1.658,.009,.015,blue)
 B(0,.795,-.492,1.65,.012,.012,chrome)
 B(.17,1.006,-.634,1.072,.227,.078,black,.022)
 const speed=dashboard(root)
 for(let x of [-.704,0,.738]){
 const w=x===0?.397:.142
 B(x,.821,-.485,w,.075,.049,chrome,.019)
 B(x,.821,-.459,w-.013,.061,.014,black,.006)
 for(let j=-1;j<=1;j++)B(x,.821+j*.014,-.449,w-.026,.004,.006,rail)
 B(x,.824,-.439,.032,.009,.021,chrome)
 }
 B(0,.772,-.472,.37,.032,.025,gloss)
 for(let i=-3;i<=3;i++)B(i*.045,.772,-.453,.028,.008,.01,i===0?red:chrome)
 print(root,-.532,.835,-.493,.125,.046,'X5','#221f1c','#8be6fc',134)
 B(0,.667,-.122,.335,.202,.966,leather,.048)
 B(0,.756,-.304,.31,.047,.51,wood,.019)
 B(0,.777,-.206,.301,.017,.231,gloss,.007)
 B(0,.81,.136,.326,.12,.425,leather,.054)
 for(const s of [-1,1]){
 B(s*.153,.791,-.289,.011,.013,.434,chrome)
 B(s*.104,.871,.135,.004,.004,.31,piping)
 }
 for(let [x,z,r,y] of [[-.061,-.196,.044,.799],[.06,-.284,.023,.799],[.063,-.402,.052,.784],[-.061,-.402,.052,.784]]){
 part(root,new T.CylinderGeometry(r,r,.023,32),chrome,x,y,z)
 part(root,new T.CylinderGeometry(r*.85,r*.85,.024,32),gloss,x,y+.002,z)
 }
 B(.06,.811,-.192,.045,.054,.088,chrome)
 B(.06,.816,-.188,.048,.059,.072,gloss)
 B(0,1.48,-.675,.248,.085,.074,black)
 const mirror=new T.WebGLRenderTarget(384,112)
 const rear=new T.PerspectiveCamera(27,384/112,.1,90)
 mirror.texture.repeat.x=-1;mirror.texture.offset.x=1
 part(root,new T.PlaneGeometry(.226,.066),new T.MeshBasicMaterial({map:mirror.texture}),0,1.478,-.631)
 function reflect(renderer){
 rear.position.copy(root.localToWorld(V(0,1.42,2.47)))
 rear.lookAt(root.localToWorld(V(0,.93,9)))
 const previous=renderer.getRenderTarget()
 renderer.setRenderTarget(mirror);renderer.render(scene,rear);renderer.setRenderTarget(previous)
 }
 const starter=B(.182,.821,-.436,.049,.049,.016,lit(0xff5b20))
 const wheel=group(root,.425,.883,-.414)
 wheel.rotation.x=-.245
 part(wheel,new T.TorusGeometry(.183,.021,16,64),ink,0,0,0)
 part(wheel,new T.TorusGeometry(.166,.003,8,64),leather,0,0,0)
 for(let s of [-1,1]){
 skin(wheel,s*.116,0,0,.129,.057,.042,chrome,.018)
 skin(wheel,s*.118,0,.014,.104,.047,.03,black,.013)
 for(let k of [-1,0,1])skin(wheel,s*(.115+k*.02),.003,.031,.01,.003,.003,led)
 skin(wheel,s*.043,-.113,0,.018,.127,.023,chrome,.008).rotation.z=-s*.22
 skin(wheel,s*.125,.032,-.053,.033,.119,.015,rail)
 }
 skin(wheel,0,-.123,0,.063,.093,.031,ink,.014)
 skin(wheel,0,-.005,.009,.161,.132,.073,ink,.036)
 roundel(wheel,0,.002,.049,.052)
 mergeParts(wheel);mergeParts(root)
 return {root,door,hatch,wheel,speed,wheels,starter,reflect}
}
