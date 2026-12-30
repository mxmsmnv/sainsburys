import {finish,installX5,mergeParts} from './motors.js'
import {dashboard,roundel} from './panel.js'
import * as T from 'three'
import {rounded} from './hands.js'
export const V=(...a)=>new T.Vector3(...a),pi=Math.PI
const mat=(color,metalness=.08,roughness=.42)=>new T.MeshStandardMaterial({color,metalness,roughness}),lit=color=>new T.MeshBasicMaterial({color})
const ink=mat(0x191d23),liner=mat(0x383b41),black=mat(0x101315),chrome=finish(0xb8c3ca,.72,.22,.64),rail=mat(0x636d75),red=lit(0xfb2839),led=lit(0xf5fdff)
function part(parent,g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
function group(parent,x,y,z){let o=new T.Group();o.position.set(x,y,z);parent.add(o);return o}
function skin(parent,x,y,z,w,h,d,m,r=.025){return rounded(parent,x,y,z,w,h,d,m,r)}
function print(parent,x,y,z,w,h,str,bg,fg,px=86){
 let c=document.createElement('canvas');c.width=560;c.height=Math.round(560*h/w)
 let p=c.getContext('2d'),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 part(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
 function draw(s){p.fillStyle=bg;p.fillRect(0,0,c.width,c.height);p.font='bold '+px+'px Arial';p.textAlign='center';p.textBaseline='middle';p.fillStyle=fg;p.fillText(s,280,c.height*.53,528);map.needsUpdate=true}
 draw(str);return draw
}
export function car(scene){
 const leather=mat(0x734229,.005,.67),piping=mat(0xa56540),wood=mat(0x3a241e),gloss=finish(0x0a0c10,.22,.23,.09),blue=lit(0x51baff)
 let root=group(scene,-5.4,0,16);root.rotation.y=pi
 const B=(...a)=>skin(root,...a)
 const door=group(root,.969,1.08,-.961),hatch=group(root,0,1.69,1.713)
 const wheels=installX5(root,door,hatch)
 // Trim and the working right-hand-drive controls occupy the imported shell.
 B(0,.53,.24,1.71,.045,2.87,ink)
 B(0,.675,1.74,1.46,.054,1.22,liner)
 B(0,.814,1.195,1.55,.59,.09,ink)
 for(let s of [-1,1]){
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
 B(s*.714,.794,1.736,.16,.244,.91,liner,.06)

 }
 print(hatch,0,-.676,.65,.548,.118,'LM26 SBY','#ffbd23','#171719',116)
 roundel(hatch,0,-.527,.66,.091)
 print(hatch,-.465,-.68,.657,.154,.058,'X5','#0a0d11','#ededed',157)
 let front=group(root,0,.649,-2.451);front.rotation.y=pi
 print(front,0,0,0,.533,.111,'LM26 SBY','#f9faf7','#141619',116)
 roundel(root,0,.997,-2.302,.092,true).rotation.x=.78
 // The moving shadow follows the chassis without baking it into the parking space.
 const canvas=document.createElement('canvas')
 canvas.width=256;canvas.height=512
 const context=canvas.getContext('2d')
 context.fillStyle='#090a0e';context.filter='blur(19px)'
 context.fillRect(49,65,158,382)
 context.filter='blur(6px)'
 for(const hub of wheels){
  context.fillRect(116+hub.position.x*80,234+hub.position.z*86,24,42)
  const side=Math.sign(hub.position.x)
  roundel(hub,side*.173,0,0,.067).rotation.y=side*pi/2
 }
 const shadow=part(root,new T.PlaneGeometry(3.2,5.96),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,opacity:.77}),0,.013,0)
 shadow.rotation.x=-pi/2
 // Right-hand drive cockpit
 for(let side of [-1,1]){
 B(side*.47,.638,-.263,.539,.014,.589,black)
 B(side*.47,.695,-.627,.61,.21,.129,ink)
 for(let j=0;j<9;j++)B(side*.47,.646,-.04-j*.06,.468,.003,.009,ink)
 }
 B(0,1.053,-.976,1.676,.254,.62,ink,.065)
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
