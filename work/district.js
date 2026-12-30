import * as T from 'three'
import {rounded} from './hands.js'
const pi=Math.PI,clamp=T.MathUtils.clamp,V=(...p)=>new T.Vector3(...p)
const $=id=>document.getElementById(id)
const roads=[[-41.2,29.1,18.9,28.6],[-40,-30,20,52],[15,25,20,52],[-40,25,42,52],[-7.32,-3.56,10,23]]
export const home=[-7,48.5]
export function drivable(x,z,angle){
 for(const f of [-2,-1,0,1,2])for(const s of [-.98,.98]){
 const u=x+f*Math.sin(angle)+s*Math.cos(angle),v=z+f*Math.cos(angle)-s*Math.sin(angle)
 if(!roads.some(([l,r,t,b])=>u>l&&u<r&&v>t&&v<b)||u> -4.31&&u< -3.55&&v>15.12&&v<15.99||u> -3.5&&u< -2.81&&v>13.3&&v<14.2)return false
 }
 return true
}
export function district({plant,box,solid,sign,cyl,orb,light,scene}){
 const white=0xfff9e8,stone=0xcac5bc,iron=0x30343a,glass=0x3f525d
 box(-6,-.17,45,116,.18,46,0x777976)
 box(-7.5,-.052,47,65,.1,10,0x55565a)
 for(const x of [-35,20])box(x,-.06,35,10,.108,24,0x55565a)
 for(let x=-27;x<14;x+=3.4)box(x,.009,47,1.65,.008,.10,white)
 for(let x=11;x<30;x+=3.4)box(x,.009,24.25,1.65,.008,.10,white)
 for(let x of [-35,20])for(let z=30;z<42;z+=3.4)box(x,.009,z,.1,.008,1.64,white)
 for(let z of [29.63,40.99])box(-7.5,.045,z,45,.11,1.95,stone)
 for(let x of [-29,14])box(x,.046,35.3,1.95,.112,10.9,stone)
 for(let x of [-41.1,26.1])box(x,.046,37,2.12,.112,30,stone)
 box(-7.5,.045,53.4,70,.11,2.74,stone)
 for(let x of [-35,20])for(let i=-4;i<=4;i++)box(x+i,.012,39,.52,.01,1.9,white)
 const shops=['BLOOM','NORTH END','BAKERY','MORROW','RECORDS','POST','CAFÉ']
 for(let j=0;j<7;j++){
 if(j===4)continue
 const x=-25.5+6*j,c=[0x25564c,0x2d3540,0xb36636,0x40394e,0x195367,0xa6242f,0x3e5946][j]
 box(x,3.6,35.34,5.99,7.2,8.38,[0xb48063,0xcab398,0xa96b55][j%3]);solid(x,35.34,6,8.38)
 box(x,7.25,35.34,6.04,.23,8.6,iron)
 for(let s of [-1,1]){
 const z=35.34+s*4.21
 box(x,1.59,z,5.94,3.18,.13,c)
 box(x,1.42,z+s*.08,5.38,2.42,.076,glass)
 for(let k=-2;k<=2;k++){
 box(x+k+.44,.76,z+s*.14,.78,.16,.02,0x798789)
 box(x+k+.44,2.38,z+s*.14,.78,.05,.02,0x96a7a6)
 }
 box(x-.5,1.25,z+s*.16,.84,2.44,.08,0x22343c)
 box(x-.26,1.17,z+s*.24,.04,.46,.085,0xc4c6bf)
 for(let i=-2;i<=2;i++)box(x+i,1.44,z+s*.13,.075,2.44,.105,c)
 box(x,3.09,z+s*.18,5.95,.87,.41,c)
 sign(shops[j],x,3.08,z+s*.397,5.25,.728,null,'white',s>0?0:pi,'bold',.6)
 for(let i=-1;i<=1;i++){
 box(x+i*1.77,5.29,z,1.27,2,.126,white)
 box(x+i*1.77,5.29,z+s*.079,1.13,1.84,.049,glass)
 box(x+i*1.77,5.64,z+s*.12,1.14,.059,.05,white)
 }
 }
 }
 for(let i=-5;i<=5;i++){
 const x=-7+i*6
 box(x,3.12,58,5.96,6.26,6.64,[0x9e624b,0xb37450,0xbb8974,0xbd9b78][(i+5)%4])
 box(x,6.24,58,6.15,.25,7.09,iron)
 box(x+1.25,1.17,54.59,1.24,2.36,.23,i?0x26463e:0xf48126)
 sign(String(18+i*2),x+1.25,1.77,54.459,.49,.33,null,'white',pi)
 for(let y of [1.66,4.58])for(let a of [-1.16,1.23]){
 if(y<2&&a>0)continue
 box(x+a,y,54.61,1.84,1.81,.21,white);box(x+a,y,54.49,1.69,1.65,.087,glass)
 box(x+a,y,54.43,.075,1.65,.066,white);box(x+a,y+.33,54.43,1.7,.07,.078,white)
 }
 for(let side of [-1,1]){
 if(side>0&&i< -3)continue;const u=side<0?-45:30
 box(u,4.14,x+38,6,8.28,5.98,i%2?0xbb8466:0xb7afa1)
 for(let y of [1.8,4.4,6.9])for(let a of [-1.5,0,1.5])box(u-side*3,y,x+38+a,.14,1.58,1.04,glass)
 }
 }
 for(let x of [-28,-18,-10,1,12,26])for(let z of [40.7,53.4]){
 plant(scene,x,z,x===1?0:z<50?1:2,.704+(x%3)*.053,.1)
 solid(x,z,.34,.34)
 }
 for(let x of [-40.6,25.7])for(let z of [27,37,48]){
 cyl(x,2.72,z,.12,5.44,iron);box(x,5.4,z,1.2,.19,.45,iron);box(x,5.29,z,1.1,.04,.39,light(0xfff1b7))
 solid(x,z,.16,.16)
 }
 // Delineate the two closed ends of the high street.
 for(const x of [-41.5,29.45]){
 for(let j=0;j<8;j++){
 const z=19.52+j*1.19
 box(x,.48,z,.22,.62,1.19,j%2?white:0xc33827)
 if(j%2){box(x,.2,z,.42,.4,.15,iron);cyl(x,.87,z,.15,.15,light(0xffae35))}
 }
 solid(x,23.75,.32,9.7,.91)
 }
 const goal=new T.Group();scene.add(goal);goal.position.set(home[0],.026,home[1])
 const gold=new T.MeshBasicMaterial({color:0xffcb38,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false})
 const ring=new T.Mesh(new T.RingGeometry(2.74,2.93,64),gold)
 ring.rotation.x=-pi/2;goal.add(ring)
 const beacon=new T.Mesh(new T.CylinderGeometry(2.92,2.92,.85,64,1,true),gold.clone())
 beacon.material.opacity=.17;beacon.position.y=.425;goal.add(beacon)
 const marker=new T.Mesh(new T.ConeGeometry(.55,1.05,4),gold);marker.rotation.z=pi;marker.position.y=3.3;goal.add(marker)
 goal.visible=false
 return goal
}

function person(scene,colour,player=false){
 function joint(parent,x,y,z){
 const node=new T.Group();parent.add(node);node.position.set(x,y,z);return node
 }
 const material=c=>new T.MeshStandardMaterial({color:c,roughness:.86})
 const skin=material(0xb8754b),coat=material(colour),denim=material(0x263041),hair=material(0x261a16),shoe=material(0xf5f2e7),dark=material(0x191d24),trim=material(0xffa136)
 const sphere=new T.SphereGeometry(.5,18,12)
 function oval(parent,x,y,z,w,h,d,m){
 const obj=new T.Mesh(sphere,m);obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj
 }
 function block(parent,x,y,z,w,h,d,m,r=.03){return rounded(parent,x,y,z,w,h,d,m,Math.min(r,w*.48,h*.48,d*.48))}
 const root=joint(scene,0,0,0),body=joint(root,0,.89,0),chest=joint(body,0,.03,0)
 block(body,0,.018,0,.355,.195,.235,denim,.077)
 block(chest,0,.306,0,.46,.622,.298,coat,.134)
 block(chest,0,.053,0,.445,.095,.29,coat,.042)
 oval(chest,0,.57,.067,.475,.181,.317,coat)
 oval(chest,0,.635,0,.15,.24,.15,skin)
 const head=joint(chest,0,.74,-.04)
 oval(head,0,0,0,.217,.293,.239,skin)
 oval(head,0,.036,.04,.235,.253,.218,hair)
 oval(head,0,-.017,-.113,.039,.058,.047,skin)
 for(let side of [-1,1]){
 oval(head,.107*side,-.003,-.009,.038,.068,.041,skin)
 oval(head,.043*side,.002,-.109,.019,.012,.012,hair)
 }
 if(player){
 oval(head,0,.098,.002,.258,.151,.276,dark)
 oval(head,0,.061,-.122,.249,.025,.2,dark)
 block(head,0,.078,.135,.089,.022,.012,trim)
 block(chest,0,.275,.196,.349,.449,.189,dark,.082)
 block(chest,0,.211,.291,.3,.211,.074,denim,.036)
 block(chest,0,.398,.294,.084,.049,.012,trim)
 block(chest,0,.254,.333,.256,.008,.007,dark)
 for(let side of [-1,1])block(chest,side*.146,.446,.014,.056,.363,.322,dark,.024)
 }
 const limbs=[]
 for(let s of [-1,1]){
 const thigh=joint(body,.102*s,0,0),knee=joint(thigh,0,-.394,0)
 block(thigh,0,-.176,0,.178,.471,.214,denim,.085)
 block(knee,0,-.18,0,.146,.456,.171,denim,.067)
 block(knee,0,-.395,-.047,.156,.137,.288,shoe,.062)
 block(knee,0,-.441,-.047,.164,.048,.296,dark,.022)
 block(knee,0,-.38,-.148,.147,.027,.044,trim)
 const upper=joint(chest,s*.232,.513,0),elbow=joint(upper,0,-.319,0)
 upper.rotation.z=s*.103
 block(upper,0,-.134,0,.168,.434,.177,coat,.08)
 block(elbow,0,-.133,0,.145,.348,.159,coat,.071)
 block(elbow,0,-.284,0,.125,.052,.127,dark,.024)
 oval(elbow,0,-.354,-.009,.106,.17,.127,skin)
 let carrier
 if(player){
 carrier=joint(elbow,0,-.361,0)
 const bag=material(0xe96d12)
 block(carrier,0,-.276,0,.169,.341,.321,bag)
 for(let k of [-1,1])block(carrier,0,-.07,k*.069,.026,.17,.027,bag).rotation.x=-k*.54
 for(let k=-2;k<=2;k++)block(carrier,0,-.29,k*.052,.172,.238,.007,trim)
 }
 limbs.push({s,thigh,knee,elbow,upper,carrier})
 }
 const shadow=new T.Mesh(new T.CircleGeometry(.35,24),new T.MeshBasicMaterial({color:0x211910,transparent:true,opacity:.29,depthWrite:false}))
 shadow.rotation.x=-pi/2;shadow.scale.y=.66;shadow.position.y=.026;root.add(shadow)
 return {root,pose(t,amount,loads=0,twist=0,look=0,pushing=false){
 body.position.y=.873+.039*Math.abs(Math.sin(t))*amount
 chest.rotation.y=Math.sin(t)*amount*.12+twist*.74
 head.rotation.y=twist*.26
 head.rotation.x=clamp(look*.52,-.35,.31)
 chest.rotation.x=-.072*amount
 for(const {s,thigh,knee,upper,elbow,carrier} of limbs){
 const swing=Math.sin(t)*s,loaded=loads>0&&(s===1||loads>1)
 thigh.rotation.x=(.56*swing+.1)*amount
 knee.rotation.x=-.07-Math.max(0,Math.cos(t)*s)*amount*.88
 upper.rotation.x=-.13-swing*(loaded?.13:.5)*amount
 upper.rotation.z=s*(loaded?.29:.108)
 elbow.rotation.x=loaded?.14:.24+amount*.31
 if(pushing){upper.rotation.x=.64;elbow.rotation.x=.76;upper.rotation.z=-s*.035}
 if(carrier){carrier.visible=loaded;carrier.rotation.x=-upper.rotation.x-elbow.rotation.x;carrier.rotation.z=-upper.rotation.z}
 }
 }}
}

export function streetView(scene,walls){
 const hero=person(scene,0x197065,true)
 const locals=[0x943c3a,0xd2a553,0x536888,0x734763].map(c=>person(scene,c))
 const camera=new T.PerspectiveCamera(55,1,.045,112)
 let heading=.14,gait=0,elapsed=0
 return (dt,p,yaw,pitch,dx,dz,loads,enabled)=>{
 elapsed+=dt
 locals.forEach(({root,pose},i)=>{
 const z=[30.51,41.54,52.46,7.88][i],distance=i===3?7:17
 const a=(elapsed*1.16+i*9)%(4*distance)
 root.position.set((i===3?0:-7)+distance-Math.abs(a-2*distance),i===3?0:.105,z)
 root.rotation.y=a<2*distance?-pi/2:pi/2
 pose(elapsed*4.63+i,.66)
 })
 hero.root.visible=!!enabled
 if(!enabled)return null
 const moved=Math.hypot(dx,dz)
 gait=T.MathUtils.damp(gait,clamp(moved/Math.max(dt,.001)/4,0,1),13,dt)
 // Turn the shoulders with the pointer, letting the hips follow the stride.
 const delta=a=>Math.atan2(Math.sin(a),Math.cos(a))
 const bearing=moved>.0001?Math.atan2(-dx,-dz):yaw
 const angle=enabled.tracking?yaw+clamp(delta(bearing-yaw),-.4,.4):bearing
 heading+=Math.atan2(Math.sin(angle-heading),Math.cos(angle-heading))*(1-Math.exp(-dt*14))
 const pavement=p.z>=28.6&&p.z<42&&p.x> -30&&p.x<15||p.z>52
 hero.root.position.set(p.x,pavement?.104:0,p.z)
 hero.root.rotation.y=enabled.cart??heading
 hero.pose(enabled.phase,gait,loads,enabled.cart!=null?0:clamp(delta(yaw-heading),-.91,.91),pitch,enabled.cart!=null)
 const a=clamp(.17-pitch,-.15,.96)
 let d=3.46
 const viewAngle=yaw+(enabled.cart!=null?.63:0)
 const x=Math.sin(viewAngle),z=Math.cos(viewAngle)
 for(let i=.38;i<d;i+=.12){
 const u=p.x+i*x,v=p.z+i*z
 if(v<.35||walls.some(b=>b.h>1.2&&Math.abs(u-b.x)<b.w/2+.14&&Math.abs(v-b.z)<b.d/2+.14)){d=i-.1;break}
 }
 if(d<1){hero.root.visible=false;return null}
 camera.aspect=enabled.aspect;camera.fov=camera.aspect<1?77:55;camera.updateProjectionMatrix()
 camera.position.set(p.x+d*x,1.37+d*Math.tan(a)+.48,p.z+d*z)
 if(enabled.cart!=null)camera.lookAt(p.x-.52*Math.sin(enabled.cart),.95,p.z-.52*Math.cos(enabled.cart))
 else camera.lookAt(p.x-x*1.9,1.31-1.9*Math.tan(a),p.z-z*1.9)
 return camera
 }
}

export function navigatorUI(){
 const map=document.createElement('canvas')
 map.width=440;map.height=288;map.id='radar';document.body.append(map)
 const ctx=map.getContext('2d'),task=$('task')
 function rect(x,z,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,z,w,h)}
 return (p,yaw,stage)=>{
 const show=stage==='free'||stage==='drive'||stage==='finish'||stage==='street'||stage==='boot'
 map.hidden=!show
 task.hidden=!show
 document.body.classList.toggle('street',stage==='street'||stage==='boot')
 if(!show)return
 const free=stage==='free',driving=stage==='drive',done=stage==='finish',shop=stage==='street'
 const [x,z]=shop?[0,0]:driving||done?home:[-5.4,13]
 const dist=Math.round(Math.hypot(p.x-x,p.z-z))
 const mode=free?'free':done?'done':shop?'shop':driving?'drive':'boot'
 const caption=free?'Free drive':done?'Run complete':shop?'Shop at Sainsbury’s':driving?'Park at No. 18':'Load your X5'
 const value=free?'':done?'18':(driving?'No. 18 · ':shop?'':'04 · ')+dist+' m'
 if(task.dataset.mode!==mode||task.textContent!==value){
 task.dataset.mode=mode;task.title=caption;task.setAttribute('aria-label',caption);task.textContent=value
 }
 ctx.setTransform(1,0,0,1,0,0);rect(0,0,440,288,'#20292f')
 const wide=driving||done||free||p.z>31||Math.abs(p.x)>14
 const scale=wide?4.55:6.55
 ctx.setTransform(scale,0,0,scale,220+scale*(wide?7:0),144-scale*(wide?28:14))
 for(const [l,r,t,b] of roads)rect(l,t,r-l,b-t,'#57636c')
 rect(-13,9,26,10,'#57636c')
 rect(-12,-24,24,24,'#a76235');rect(-28.5,31,24,8.4,"#86939b");rect(1.5,31,12,8.4,"#86939b");rect(-4.5,29,6,13,"#697970")
 rect(-27.5,.4,14,12.8,"#4c8688");rect(16,-12,16,24,"#526e88")
 ctx.fillStyle="white";ctx.font="bold 2.1px Arial";ctx.fillText("Library",-24,8);ctx.fillText("P",20,9)
 rect(-5.1,0,10.2,9,'#85918d')
 for(let i=-5;i<6;i++)rect(i*6-9.7,54.5,5.4,5,'#a5a69a')
 ctx.strokeStyle='#a7b3b5';ctx.lineWidth=.17;ctx.setLineDash([1,1])
 ctx.strokeRect(-35,24,55,23)
 ctx.setLineDash([])
 ctx.fillStyle='#f7f7f2';ctx.font='bold 2.4px Arial';ctx.fillText('S',-1,-3)
 if(driving){
 ctx.strokeStyle='#ffc546';ctx.lineWidth=.74;ctx.beginPath()
 let side=p.x>7||p.x> -6&&p.z<30?20:-35
 ctx.moveTo(p.x,p.z)
 if(p.z<30){ctx.lineTo(p.x,23.7);ctx.lineTo(side,23.7)}
 if(p.z<42)ctx.lineTo(side,47)
 ctx.lineTo(x,z);ctx.stroke()
 }
 if(!free){ctx.fillStyle='#ffca3a';ctx.beginPath();ctx.arc(x,z,1.45,0,2*pi);ctx.fill()
 ctx.strokeStyle='#3e3022';ctx.lineWidth=.33;ctx.stroke()}
 ctx.save();ctx.translate(p.x,p.z);ctx.rotate(-yaw)
 ctx.beginPath();ctx.moveTo(0,-2.13);ctx.lineTo(1.56,1.55);ctx.lineTo(0,.94);ctx.lineTo(-1.56,1.55);ctx.closePath()
 ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#101416';ctx.stroke();ctx.restore()
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#fff';ctx.font='bold 20px Arial';ctx.fillText('N ↑',16,30)
 }
}
