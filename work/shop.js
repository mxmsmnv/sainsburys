import {parking,trip} from './parking.js'
import {removeBags} from './carriers.js'
import {foley} from './sound.js'
import {makeTill,checkout} from './till.js'
import {mute,fx} from './sound.js'
import {shopper} from './hands.js'
import {drawPack} from './packaging.js'
import * as T from 'three'
const $=s=>document.getElementById(s), scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.035,110),r=new T.WebGLRenderer({antialias:true})
document.body.append(r.domElement)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
scene.background=new T.Color(0x90c9ed);scene.fog=new T.FogExp2(0xfff3df,.012)
const sky=new T.Mesh(new T.SphereGeometry(83,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){gl_FragColor=vec4(mix(vec3(.97,.955,.86),vec3(.29,.67,.94),smoothstep(-.08,.55,normalize(v).y)),1.);}'}))
scene.add(sky)
scene.add(new T.HemisphereLight(0xfffaff,0xffe6d0,1.76))
let sun=new T.DirectionalLight(0xffefd2,2.05);sun.position.set(-12,21,14);scene.add(sun);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-23,right:23,top:22,bottom:-23,near:.5,far:60});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018;sun.shadow.bias=-.00015
let fill=new T.DirectionalLight(0xfffaff,.64);fill.position.set(3,8,-4);scene.add(fill)
const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(.5,1),tube=new T.CylinderGeometry(.5,.5,1,12),plane=new T.PlaneGeometry(),groups=new Map(),dummy=new T.Object3D(),mats=new Map(),walls=[],goods=[],doors=[]
const dark=0x343535,orange=0xf36b06,white=0xfffcf1,metal=0x909698,wood=0xb97a49
let owner=null,seed=72
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
function mat(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)}
const light=c=>new T.MeshBasicMaterial({color:c}),lit=light(0xfffdf0),glass=new T.MeshBasicMaterial({color:0x8dd6f2,transparent:true,opacity:.17,depthWrite:false})
function form(g,x,y,z,w,h,d,c,ry=0,rz=0,rx=0){
let m=mat(c),key=g.id+'-'+(c.isMaterial?m.id:'color')+'-'+!!owner
if(!groups.has(key))groups.set(key,{g,m:c.isMaterial?m:mat(0xffffff),a:[]})
dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz)
dummy.updateMatrix()
let o={matrix:dummy.matrix.clone(),color:c.isMaterial?null:m.color}
groups.get(key).a.push(o);if(owner)owner.parts.push(o);return o}
const box=(...v)=>form(cube,...v),orb=(...v)=>form(ball,...v),cyl=(x,y,z,w,h,c,a=0)=>form(tube,x,y,z,w,h,w,c,0,a)
function solid(x,z,w,d,h=2){walls.push({x,z,w,d,h})}
function texture(w,h,draw){let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h);let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return new T.MeshBasicMaterial({map,transparent:true,alphaTest:.25})}
let signs=new Map()
function sign(t,x,y,z,w,h,bg='#343535',fg='white',rot=0,font='bold',size=.65){
let k=[t,w,h,bg,fg,font,size].join('|')
if(!signs.has(k))signs.set(k,texture(Math.min(2048,Math.ceil(180*w/h)),180,(p,W,H)=>{if(bg){p.fillStyle=bg;p.fillRect(0,0,W,H)}p.fillStyle=fg;p.font=font+' '+H*size+'px Arial';p.textAlign='center';p.textBaseline='middle';p.fillText(t,W/2,H*.53,W*.94)}))
form(plane,x,y,z,w,h,1,signs.get(k),rot)}
// Street
box(0,-.13,0,120,.19,110,0x777976)
for(let i=-19;i<=19;i++)for(let j=0;j<7;j++)box(i*1.5+(j%2)*.75,-.048,.65+j*1.3,1.487,.096,1.286,[0xc5bfb3,0xcac4b9,0xcac5bc,0xc1bdb4][Math.floor(rand()*4)])
box(0,-.07,16,75,.135,13.8,0x55565a)
for(let i=-4;i<=4;i++)box(0,0,9.55+i*.99+4,4.4,.012,.54,0xf7f4df)
for(let s of [-1,1])for(let i=0;i<7;i++)box(s*(4+i*2.8),0,16,.11,.012,5,white)
for(let i=-7;i<=7;i++){let h=5+rand()*9
for(let z of [-27,34]){box(i*6,h/2,z,5.95,h,6,[0xb08570,0xc59071,0xe1c49d][Math.floor(rand()*3)])
for(let a=-1;a<=1;a++)for(let y=2;y<h-1;y+=3)box(i*6+a*1.6,y,z-Math.sign(z)*3,1,1.6,.12,0x516875)}}
function tree(x,z){
cyl(x,2,z,.42,4,0x66503b)
for(let a=0;a<15;a++)orb(x+rand()*3-1.5,4+rand()*3,z+rand()*3-1.5,3,3.2,3,[0x50733b,0x708e36,0x85a947,0x416635][a%4])
box(x,.3,z,3,.6,2.2,0x888581);box(x,.63,z,2.85,.13,2,0x484334);solid(x,z,3,2.2)}
for(let s of [-1,1]){for(let i=0;i<7;i++)tree(s*(14+rand()*3),-13+i*5)
tree(s*10,7);tree(s*7,30)
for(let i=0;i<4;i++){let x=s*(2.9+i*1.82);cyl(x,.49,8.65,.19,.98,dark);cyl(x,.88,8.65,.195,.084,orange);cyl(x,.99,8.65,.19,.025,metal);solid(x,8.65,.22,.22,1)}}
for(let i=0;i<20;i++)for(let a=0;a<5;a++)orb((i%10-5)*10+rand()*6,9+(i%3)*4+rand(),i<10?-38:40,8,2.6,5,lit)
// Shell and entrance
box(0,2.5,-19,24,5,.25,0xebe5d7);box(0,5.1,-9.5,24,.28,19.3,0xbbb9b2)
for(let s of [-1,1]){
box(s*12,2.5,-9.5,.22,5,19,0xe8dfca)
box(s*6.85,2,0,10.3,4,.05,glass);solid(s*6.85,0,10.3,.24,4)
box(s*10.55,2.98,.06,3,5.96,.45,0x87462a)
for(let j=0;j<19;j++)box(s*(9.14+j*.153),3,.34,.124,6,.17,[wood,0xc58958,0xb17244][j%3])
for(let j=0;j<5;j++)box(s*(1.72+j*1.84),1.95,.08,.108,3.9,.17,dark)
for(let y of [.15,1.04,3.14,3.86])box(s*5.42,y,.09,7.45,.1,.16,dark)
for(let j=0;j<35;j++)box(s*(1.85+j*.21),1.49,.12,.125,.055,.015,white)
for(let z of [.55,2.72])box(s*3.18,1.89,z,.2,3.78,.21,dark),solid(s*3.18,z,.2,.21)
}
box(0,5.02,.07,18.25,2.34,.54,0x393b39)
for(let j=-74;j<=74;j++)box(j*.122,5,.35,.026,2.25,.04,0x424441)
box(0,6.18,0,24.3,.16,.92,0x292c2c)
for(let i=0;i<5;i++)sign('Sainsbury’s',.057-.012*i,5.112+.009*i,.38+i*.023,10.7,1.88,null,i===0?'#191818':'#a4430a',0,'bold',.86)
sign('Sainsbury’s',0,5.16,.51,10.7,1.88,null,'#ff780b',0,'bold',.86)
const reflection=texture(512,512,(p,w,h)=>{
 let grad=p.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#bee0fa90');grad.addColorStop(.67,'#d0e8fdd0');grad.addColorStop(.68,'#55667580');grad.addColorStop(1,'#bdd2d780');p.fillStyle=grad;p.fillRect(0,0,w,h)
 for(let i=0;i<8;i++){p.fillStyle='#53667984';let y=260+rand()*64;p.fillRect(i*67,y,66,350-y)}
 p.fillStyle='#ffffff65';p.beginPath();p.moveTo(240,0);p.lineTo(375,0);p.lineTo(122,h);p.lineTo(-8,h);p.fill()
});reflection.alphaTest=.005;reflection.opacity=.36;reflection.depthWrite=false
for(let s of [-1,1])for(let i=0;i<4;i++)form(plane,s*(2.64+1.84*i),1.99,.064,1.75,3.6,1,reflection)
box(0,3.8,1.45,18.5,.23,3.3,dark);box(0,3.85,3.11,18.55,.089,.06,orange)
for(let j=-8;j<=8;j++)box(j,3.67,1.5,.08,.04,2.64,lit)
box(0,3.36,.08,3.4,.66,.18,dark);sign('Welcome',0,3.36,.19,3.32,.61,'#eb6100','white')
for(let s of [-1,1]){
let g=new T.Group();scene.add(g);doors.push({g,s})
function part(y,w,h,c,z=0,x=0){let a=new T.Mesh(cube,mat(c));a.scale.set(w,h,.05);a.position.set(x,y,z);g.add(a)}
let logo=new T.Mesh(new T.CircleGeometry(.124,36),light(0x2277a9));logo.position.set(0,1.44,.046);g.add(logo)
part(1.44,.15,.025,lit,.056);part(1.48,.035,.04,lit,.056,s*.054);part(1.40,.035,.04,lit,.056,s*.054)
part(1.52,1.7,3.04,glass);part(1.18,1.7,.09,orange,.035);part(.1,1.7,.16,dark);part(1.52,.055,3,dark,.03,-s*.82)
}
box(0,.012,-.5,3.7,.025,2.9,0x323332)
for(let i=0;i<47;i++)box(0,.026,.9-i*.061,3.68,.005,.019,0x212123)
box(0,3.02,.23,.57,.095,.15,0x191a1b)
for(let i=0;i<12;i++){
 let y=.15+i*.089
 box(-2.42,y,-1.34,.59,.14,.427,0x293447)
 box(-2.42,y+.066,-1.34,.618,.025,.456,0x172339)
}
solid(-2.42,-1.34,.64,.48)
for(let i of [-1,1]){box(-2.42+i*.24,.082,-1.34,.08,.15,.33,dark)}

for(let s of [-1,1]){box(s*4.96,2.01,.16,1.62,2.28,.07,white)
sign(s<0?'Fresh':'Nectar',s*4.96,2.46,.21,1.57,1.28,s<0?'#276747':'#6b2382','white',0,'bold',.35)
sign(s<0?'Every day':'Prices',s*4.96,1.39,.21,1.57,.88,s<0?'#ffbe39':'#ff8c12','#302437',0,'bold',.34)}
// Outdoor plants
for(let j=0;j<3;j++){let x=-8+j*1.62;box(x,.34,1.23,1.55,.68,1.36,0x49463e);solid(x,1.23,1.55,1.36)
for(let a=0;a<5;a++)box(x,.085+a*.132,1.93,1.54,.108,.055,wood)
for(let a=0;a<4;a++)for(let b=0;b<3;b++){let X=x-.57+a*.38,Z=.8+b*.42;cyl(X,.82,Z,.32,.31,0x9f5234)
for(let k=0;k<7;k++){let u=X+rand()*.3-.15,v=Z+rand()*.3-.15;orb(u,1.08,v,.17,.39,.19,0x416e37);orb(u,1.23+rand()*.17,v,.15,.15,.15,[0xffbd0c,0xe95068,0xfff0d9][j])}}}
// Nested trolleys
for(let j=0;j<6;j++){let x=4.68+j*.59,z=1.56
for(let s of [-1,1]){for(let a of [-1,1])cyl(x+a*.37,.13,z+s*.28,.105,.2,dark)
box(x,.28,z+s*.29,1,.045,.05,metal);box(x+.47,.66,z+s*.29,.047,.82,.047,metal)
for(let k=0;k<6;k++)box(x,.54+k*.075,z+s*.29,1,.023,.025,metal)
for(let k=0;k<10;k++)box(x-.46+k*.1,.73,z+s*.29,.018,.42,.02,metal)}
box(x+.48,1.06,z,.08,.08,.73,orange);box(x,.52,z,1,.05,.59,metal)}
solid(6.2,1.55,4.2,.85)
const shade=texture(128,128,(p,w,h)=>{let g=p.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#180f05af');g.addColorStop(.64,'#24180665');g.addColorStop(1,'#21160800');p.fillStyle=g;p.fillRect(0,0,w,h)})
shade.alphaTest=.001;shade.depthWrite=false
function contact(x,y,z,w,d){form(plane,x,y,z,w,d,1,shade,0,0,-Math.PI/2)}
for(let s of [-1,1]){
 for(let i=0;i<4;i++)contact(s*(2.9+i*1.82),.005,8.65,.62,.43)
 contact(s*10,.006,7,5.7,3.8);contact(s*6.1,.008,1.36,7,2.67)
}
let targets=[],hitGeo=new T.BoxGeometry(),hitMat=new T.MeshBasicMaterial()
const sides=[[['Bread','Bread',140],['Rolls','Roll',75],['Blueberry muffins','Muffin',120],['Brioche','Brioche',190],['Lemon cake','Cake',230]],[['Cheddar','Cheese',280],['Yogurt','Yogurt',90],['Double cream','Cream',155],['Butter','Butter',240],['Kefir','Kefir',190]]]
const labels=new Map(),sideLabels=new Map()
// Interior
box(0,-.07,-9.5,24,.1,19,0x99978f)
const floorMaterial=new T.ShaderMaterial({
vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
fragmentShader:`varying vec3 v;
void main(){
vec3 dir=(v-cameraPosition);
vec2 above=v.xz+dir.xz*4.4/cameraPosition.y;
vec2 tiles=abs(fract(v.xz)-.5);
float dust=fract(sin(dot(floor(v.xz*220.),vec2(43.17,81.91)))*3256.56);
float joint=smoothstep(.495,.5,max(tiles.x,tiles.y));
float spec=abs(mod(above.x+1.5,3.)-1.5);
float shine=exp(-spec*spec*14.)*(.4+.6*smoothstep(.0,.4,abs(mod(above.y+2.,4.)-2.)))*smoothstep(1.,4.,-above.y)*(1.-smoothstep(16.,22.,-above.y));
vec2 edge=abs(vec2(abs(v.x)-4.65,mod(v.z+3.,4.)-2.))-vec2(3.28,.67);
float ao=exp(-length(max(edge,0.))*4.)*step(-15.,v.z)*step(v.z,-3.);
vec3 base=mix(vec3(.823,.807,.77),vec3(.61,.565,.52),step(v.x,-1.36)*step(v.z,-2.6)*step(-7.,v.z));
gl_FragColor=vec4(base+(.05*dust-.024)-joint*.11+shine*.155-ao*.28,1.);
}`})
let floor=new T.Mesh(new T.PlaneGeometry(24,19),floorMaterial);floor.rotation.x=-Math.PI/2;floor.position.set(0,0,-9.5);scene.add(floor)

for(let i=-11;i<12;i++){box(i,4.86,-9.5,.075,.17,19,metal)
if(i%3===0)for(let z=-2;z>-19;z-=4){box(i,4.52,z,.33,.16,3.6,metal);box(i,4.42,z,.28,.045,3.56,lit)}}
for(let i=0;i<10;i++)box(0,4.74,-i*2,24,.12,.13,metal)
sign('Good food for all of us',0,3.95,-18.84,13,1.08,'#e96200')
for(let s of [-1,1]){
sign(s<0?'Fresh from the bakery':'Chilled food',11.83*s,3.42,-9,15,1.55,s<0?'#945333':'#255758','white',-s*Math.PI/2)
for(let i=0;i<10;i++){let z=-2-i*1.68
box(s*11.4,1.23,z,.95,2.46,1.65,dark);solid(s*11.22,z,1.33,1.65)
for(let k=0;k<5;k++){box(s*10.8,.24+.42*k,z,.45,.06,1.62,white)
let idx=(i+k)%5,[name,title,price]=sides[s<0?0:1][idx],c=['#c38433','#a7492d','#d69649','#547d8b','#875036'][idx]
if(!sideLabels.has(title))sideLabels.set(title,label(title,c,2))
sign(title+'  £'+(price/100).toFixed(2),s*10.566,.24+.42*k,z,.59,.099,'#ffda68','#222',-s*Math.PI/2)
for(let a=0;a<6;a++){
let y=.43+.42*k,v=z-.65+a*.26
owner={parts:[],name,price,pos:new T.Vector3(s*10.78,y,v),side:s,angle:-s*Math.PI/2,taken:false}
box(s*10.78,y,v,.29,.32,.21,c)
form(plane,s*10.633,y,v,.21,.32,1,sideLabels.get(title),-s*Math.PI/2)
let hit=new T.Mesh(hitGeo,hitMat);hit.position.copy(owner.pos);hit.scale.set(.3,.37,.24);hit.updateMatrixWorld();hit.userData.item=owner;targets.push(hit);owner=null
}}
box(s*10.76,2.38,z,.22,.08,1.59,lit)}}
const tickets=new Map()
function ticket(name,price,x,y,z,rot,promo){
let id=name+promo
if(!tickets.has(id))tickets.set(id,texture(416,115,(p,w,h)=>{
p.fillStyle=promo?'#65268a':'#fffdfa';p.fillRect(0,0,w,h)
p.fillStyle=promo?'#ffcd32':'#202023';p.font='bold 26px Arial';p.fillText(promo?'Nectar Prices':'Sainsbury’s',9,30)
p.font='bold 30px Arial';p.fillText(name,9,66,180)
p.font='bold 57px Arial';p.fillText(money(price),213,77,197)
for(let i=0;i<54;i++)p.fillRect(9+3*i,79,1+Math.sin(i*i),25)
p.font='15px Arial';p.fillText('PRICE PER ITEM',231,101)
}))
form(plane,x,y-.006,z,.395,.111,1,tickets.get(id),rot)}
const catalog=[
[['Apple','Apples',45,'#c83629'],['Orange','Oranges',55,'#ff8910'],['Lime','Limes',35,'#87b332'],['Peach','Peaches',60,'#ff9966']],
[['Orange juice','Orange',185,'#f78b0b'],['Apple juice','Apple',155,'#6b9b37'],['Whole milk','Milk',145,'#438cc0'],['Cherry juice','Cherry',210,'#a13251']],
[['Corn flakes','Flakes',245,'#e3a121'],['Muesli','Muesli',290,'#903454'],['Porridge oats','Oats',170,'#29527b'],['Granola','Granola',320,'#346554']],
[['Penne','Penne',115,'#285d88'],['Rice','Rice',130,'#784982'],['Couscous','Couscous',150,'#c15229'],['Lasagne','Lasagne',180,'#9c3332']],
[['Breakfast tea','Tea',260,'#377c64'],['Coffee','Coffee',490,'#74462e'],['Cocoa','Cocoa',340,'#9e5433'],['Mint tea','Mint',210,'#378f9c']],
[['Cookies','Cookies',190,'#854028'],['Crackers','Crackers',120,'#bf4444'],['Wafers','Wafers',145,'#ca783d'],['Chocolate','Choco',165,'#503655']]]
const money=n=>'£'+(n/100).toFixed(2)
function label(t,c,k){if(!labels.has(t))labels.set(t,texture(384,576,(p,w,h)=>drawPack(p,w,h,t,c,k)));return labels.get(t)}
for(let k=0;k<6;k++){
let x=k%2?4.65:-4.65,z=-5-4*Math.floor(k/2),title=['Fruit & veg','Drinks','Breakfast','Pasta & rice','Tea & coffee','Biscuits'][k],H=k?2.06:1.21
box(x,H/2,z,6.45,H,.36,dark);box(x,.12,z,6.56,.24,1.31,dark);solid(x,z,6.57,1.35,H)
for(let s of [-1,1]){box(x+s*3.24,H/2,z,.09,H,1.27,wood);box(x+s*1.57,3.92,z,.026,1.5,.026,dark)}
box(x,3.08,z,4.12,.78,.1,dark)
for(let side of [-1,1]){
let u=x+side*3.294,rot=side*Math.PI/2
box(u,1.03,z,.05,2.06,1.275,0x29282a)
sign(k?'Nectar':'Fresh',u+side*.03,1.555,z,1.23,.905,k?'#63247e':'#23543a','white',rot,'bold',.342)
sign(k?'Prices':'for less',u+side*.03,.82,z,1.23,.565,k?'#ffb915':'#ed6525','#302632',rot,'bold',.5)
sign('Sainsbury’s',u+side*.03,.355,z,1.23,.36,'#f6efe1','#e96100',rot,'bold',.42)
}
for(let s of [-1,1]){let rot=s===1?0:Math.PI
sign('0'+(k+1),x-s*1.66,3.08,z+s*.06,.78,.78,'#eb6400','white',rot)
sign(title,x+s*.39,3.08,z+s*.06,3.32,.78,k?'#fffdf6':'#316342',k?'#302e2a':'white',rot,'bold',.51)
for(let j=0;j<4;j++){
let [name,t,price,c]=catalog[k][j],X=x+(j-1.5)*1.59,L=label(t,c,k)
for(let row=0;row<(k?4:2);row++){
let Y=.24+row*.45
box(X,Y,z+s*.42,1.59,.07,.52,k?white:wood);box(X,Y,z+s*.69,1.59,.105,.04,k?dark:wood)
ticket(t,price,X,Y,z+s*.714,rot,(j+row+k)%5===1)
if(!k){
box(X,Y+.005,z+s*.678,1.577,.138,.044,0x97613d)
box(X,Y+.082,z+s*.674,1.58,.024,.046,0xb3865c)
for(let b=0;b<7;b++)for(let f=0;f<2;f++){let fx=X+(b-3)*.211+.03*rand(),fy=Y+.22+rand()*.09,fz=z+s*(.212+.165*f);orb(fx,fy,fz,.214,.204,.21,c);orb(fx+.018,fy+.093,fz,.081,.032,.055,0x3b612e,0,.38)}
for(let l of [-1,1])box(X+l*.77,Y+.052,z+s*.44,.032,.174,.47,wood)}
if(k&&row===3){box(X,2.045,z+s*.435,1.595,.046,.54,white);box(X,2.016,z+s*.622,1.57,.015,.031,lit)}

for(let a=0;a<(k?6:7);a++){
let u=X+(a-(k?2.5:3))*(k?.255:.215),v=z+s*(.512-rand()*.042),y=Y+(k?.201:.15)
contact(u,Y+.037,v,.36,.37);owner={parts:[],name,price,pos:new T.Vector3(u,y,v),s,fruit:!k,angle:rot,taken:false}
if(k){
box(u,y,v,.224,.33,.245,c)
box(u,y+.164,v,.221,.005,.238,k===1?white:c)
if(k!==1)box(u,y+.166,v,.217,.003,.006,0xcca979)
form(plane,u,y,v+s*.124,.225,.331,1,L,rot)
if(k===1){box(u,y+.184,v,.218,.038,.23,white);cyl(u+.045,y+.22,v,.076,.04,c)}}
else{orb(u,y,v,.208,.205,.21,c);orb(u+.03,y+.102,v,.085,.036,.045,0x477534,0,.4)
let tmp=owner;owner=null;for(let b=1;b<3;b++)orb(u,y+.04,v-s*b*.15,.205,.205,.21,c);owner=tmp}
let hit=new T.Mesh(hitGeo,hitMat);hit.position.copy(owner.pos);hit.scale.set(.25,k?.42:.31,.26);hit.updateMatrixWorld();hit.userData.item=owner;targets.push(hit);goods.push(owner);owner=null
}}}}}
// Checkout
const tills=[-3,0,3].map((x,i)=>{
 solid(x,-16.85,1.84,1.02,1.75)
 const till=makeTill(x,i+1);scene.add(till.root);return till
})
sign('Exit  ↑',0,2.76,-.24,2.25,.48,'#187053','white',Math.PI)
sign('Self checkout',0,2.94,-17.15,5.2,.76,'#e96100')
for(let x of [-2,2])cyl(x,4,-17.18,.022,1.45,dark)
parking({box,orb,cyl,solid,sign,contact,light})
for(let {g,m,a} of groups.values()){
let mesh=new T.InstancedMesh(g,m,a.length);a.forEach((o,i)=>{mesh.setMatrixAt(i,o.matrix);if(o.color)mesh.setColorAt(i,o.color);o.mesh=mesh;o.i=i})
mesh.receiveShadow=true;mesh.castShadow=!m.transparent&&!m.isMeshBasicMaterial;scene.add(mesh)}
let p=cam.position,yaw=.14,pitch=.064,keys={},drag,joy=[0,0],target,focus,open=0,last=0,toastTimer,bag=[],ray=new T.Raycaster(),zero=new T.Matrix4().makeScale(0,0,0)
p.set(2.2,1.61,15)
let revision=0,previous=""
function resize(){revision++;cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?81:60;cam.updateProjectionMatrix();r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.setSize(innerWidth,innerHeight)}
resize();onresize=resize
function note(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2200)}
function show(o,vis){revision++;r.shadowMap.needsUpdate=true;o.taken=!vis;for(let a of o.parts){a.mesh.setMatrixAt(a.i,vis?a.matrix:zero);a.mesh.instanceMatrix.needsUpdate=true}}
function update(){rig.sync(bag);revision++;
let total=bag.reduce((a,b)=>a+b.price,0);$('sum').textContent=money(total);$('count').textContent=bag.length
$('list').innerHTML=bag.length?'':'Walk up to a shelf and click a product.'
for(let name of new Set(bag.map(o=>o.name))){let items=bag.filter(o=>o.name===name),o=items[0],row=document.createElement('div');row.className='row';row.innerHTML='<span>'+name+' × '+items.length+'</span>'+money(o.price*items.length)+'<button title="Return to shelf">−</button>'
row.lastChild.onclick=()=>{show(o,true);bag.splice(bag.indexOf(o),1);update()};$('list').append(row)}
$('pay').hidden=!bag.length;$('pay').textContent='Find self checkout →'}
function toggle(){if(carried.length)return toggleBill();if(register.active||rig.busy)return;revision++;target=null;drag=null;keys={};$('panel').hidden=!$('panel').hidden;update()}
$('bag').onclick=$('closeBag').onclick=toggle
$('pay').onclick=()=>{toggle();if(near())enter();else{note('Follow the centre aisle to Self checkout');guide=true;revision++}}
const rig=shopper(r,cam,show,o=>{
 fx('place');bag.push(o);update();note(o.name+' added · '+money(o.price));document.body.classList.remove('taking');revision++
})
let guide=false
let carried=[],outside=false,walkPhase=0,steps=0,lastStep=0,auto=false,doorWasOpen=false
function toggleBill(){
 $('receipt').hidden=!$('receipt').hidden
 revision++
}
$('bill').onclick=toggleBill
$('route').onclick=()=>{
 if(!outside){
 auto=!auto;keys={};target=null;$('receipt').hidden=true;revision++
 $('route').textContent=auto?'Stop walking':'Walk to exit'
 }else{
 journey.action();revision++
 }
}
const journey=trip(scene,cam,rig,()=>carried,ok,()=>{
 removeBags(carried);bag.forEach(o=>show(o,true));bag=[];update()
 document.body.classList.remove('paid');$('journey').hidden=true;$('receipt').hidden=true
 $('route').textContent='Walk to exit';outside=false;auto=false;keys={};target=null
 $('toast').hidden=true;yaw=.14;pitch=.064;revision++
})
function stopAuto(){journey.cancel();if(auto){auto=false;$('route').textContent='Walk to exit';revision++}}
function onFoot(distance){
 if(distance>.00001){
  walkPhase+=distance*3.45;steps+=distance
  if(steps>.89){steps-=.89;foley('shoe'+(lastStep++%4));if(carried.length&&lastStep%3===0)foley('brush')}
 }
 const crossing=Math.abs(p.x)<3&&Math.abs(p.z)<3.6
 if(crossing!==doorWasOpen){doorWasOpen=crossing;foley('door')}
 if(!carried.length)return
 if(!outside&&p.z>1.25){
 outside=true;auto=false;target=null;keys={};$('route').textContent='Shop again'
 note('Your blue SUV is in bay 04');foley('liftBag')
 }
}
const register=checkout(rig,cam,()=>bag,(paid,bags)=>{
 if(paid){
 carried=bags;guide=false;outside=false;auto=false;walkPhase=0;yaw=Math.PI;pitch=-.06
 document.body.classList.add('paid');$('journey').hidden=false
 note('Receipt collected · Follow the aisle to the exit')
 }else update()
 revision++;keys={};target=null;joy=[0,0]
})

$('audio').onclick=()=>{$('audio').textContent=mute()?'Sound on':'Sound off'}
function near(){if(carried.length)return null;return tills.find(t=>Math.abs(p.x-t.root.position.x)<1.35&&p.z< -14.52&&p.z> -16.5)}
function enter(){
 if(!bag.length){note('Pick up a product first');return}
 keys={};joy=[0,0];target=null;drag=null;focus=null;guide=false;revision++
 $('toast').hidden=true;register.begin(near())
}
function take(o){
 if(rig.busy||!o||o.taken)return
 if(p.distanceTo(o.pos)>2.15){note('Move closer to the shelf');return}
 keys={};joy=[0,0];target=null;drag=null;focus=null;revision++
 document.body.classList.add('taking');$('toast').hidden=true;rig.start(o)
}
function pick(x=0,y=0){ray.setFromCamera({x,y},cam);return ray.intersectObjects(targets,false).map(h=>h.object.userData.item).find(o=>!o.taken&&(o.side?(p.x-o.pos.x)*o.side<0:(p.z-o.pos.z)*o.s>0))}
$('hint').onclick=()=>near()?enter():take(focus)
window.onkeydown=e=>{if(rig.busy||e.repeat)return;let k=e.code;if(journey.active){if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(k))e.preventDefault();if(k==='KeyB')toggleBill();else journey.key(k,true);return}if(register.active){if(k==='KeyE'||k==='Enter'||k==='Space'){e.preventDefault();register.step()}if(k==='Escape')register.leave();return}
if(carried.length){
 if(k==='KeyB'||k==='Escape'&&!$('receipt').hidden)return toggleBill()
 if(k==='KeyE'&&outside){keys={};drag=null;target=null;journey.action();revision++;return}
 if(k==='KeyR'||k==='KeyE')return
 stopAuto()
}
if(k==='KeyB'||k==='Escape'&&!$('panel').hidden)return toggle()
if(!$('panel').hidden)return
keys[k]=true;target=null
if(k==='KeyE')near()?enter():focus?take(focus):note('Aim at a nearby item')
if(k==='KeyR'){p.set(2.2,1.61,15);yaw=.14;pitch=.064}}
window.onkeyup=e=>{keys[e.code]=false;journey.key(e.code,false)}
window.onblur=()=>{journey.blur();keys={};drag=null;joy=[0,0]}
const el=r.domElement
el.onpointerdown=e=>{if(journey.active){if(!$('receipt').hidden)toggleBill();return}if(register.active){register.click(e);return}stopAuto();if(carried.length&&!$('receipt').hidden){toggleBill();return}if(rig.busy)return;if(!$('panel').hidden)return toggle();el.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};target=null}
el.onpointermove=e=>{if(drag?.id!==e.pointerId)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y
yaw=drag.yaw-dx*.004;pitch=T.MathUtils.clamp(drag.pitch-dy*.004,-1.32,1.26);if(Math.hypot(dx,dy)>5)drag.moved=true}
el.onpointerup=e=>{if(drag?.id!==e.pointerId)return;let click=!drag.moved;drag=null;if(!click)return
let o=pick(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
if(near())return enter()
if(carried.length)o=null
if(o&&p.distanceTo(o.pos)<2.15)return take(o)
if(o?.side)target={x:o.pos.x-o.side*1.45,z:o.pos.z}
else if(o&&Math.abs(p.z-o.pos.z)<6)target={x:o.pos.x,z:o.pos.z+o.s*1.25}
else if(ray.ray.direction.y<-.035){let a=ray.ray.at(-p.y/ray.ray.direction.y,new T.Vector3());target={x:a.x,z:a.z}}
else if(p.z>0&&ray.ray.direction.z<0)target={x:0,z:-2}}
el.onpointercancel=()=>drag=null
let stick=$('stick')
function joystick(e){let b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,d=Math.max(34,Math.hypot(x,y));joy=[x/d,y/d];$('knob').style.transform='translate('+joy[0]*32+'px,'+joy[1]*32+'px)'}
stick.onpointerdown=e=>{stopAuto();target=null;stick.setPointerCapture(e.pointerId);joystick(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))joystick(e)}
stick.onlostpointercapture=()=>{joy=[0,0];$('knob').style.transform=''}
function ok(x,z){return Math.abs(x)<(z<.42?11.45:13.6)&&z<19.6&&z> -18.5&&!walls.some(b=>Math.abs(x-b.x)<b.w/2+.29&&Math.abs(z-b.z)<b.d/2+.29)}
function tick(now){
let dt=Math.min(.05,(now-last)/1000);last=now
if(journey.active){if(journey.frame(dt))r.render(scene,cam);requestAnimationFrame(tick);return}
if(register.active){if(register.frame(dt)){r.render(scene,cam);register.overlay()}requestAnimationFrame(tick);return}
if(rig.busy){revision++}else if($('panel').hidden){
let a=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy[0],b=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy[1]
yaw+=dt*1.8*((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))
let dx=a*Math.cos(yaw)-b*Math.sin(yaw),dz=-a*Math.sin(yaw)-b*Math.cos(yaw)
if(target){dx=target.x-p.x;dz=target.z-p.z;if(Math.hypot(dx,dz)<.09)target=null}
let ox=p.x,oz=p.z
if(auto){
 let routeX=p.z< -14.08&&Math.abs(p.x)>.34
 dx=routeX?-p.x:-p.x*.95
 dz=routeX?(-15.36-p.z):p.z> -13.99&&Math.abs(p.x)>1.09?-1:2
 if(!routeX&&Math.abs(p.x)>1.09&&p.z> -14.08){dx=0;dz=p.z> -13.99?-1:-.25}
 if(Math.abs(p.x)>1.09&&p.z>=-13.99&&p.z< -1.1){
 let lane=Math.abs(p.x)>8.1?Math.sign(p.x)*9.1:0
 let row=[-3,-7,-11].find(z=>Math.abs(p.z-z)<.89)
 if(row!==undefined){dx=-p.x;dz=row-p.z}
 else if(lane){dx=lane-p.x;dz=1}else{dx=0;dz=1}
 }
 if(p.z>=-1.1&&Math.abs(p.x)>.85){dx=-p.x;dz=-1.02-p.z}
 let angle=Math.atan2(-dx,-dz)
 yaw+=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw))*Math.min(1,dt*4.8)
 pitch=T.MathUtils.damp(pitch,-.06,5,dt)
}
if(journey.walking){
 target=null;[dx,dz]=journey.walk(p)
 let angle=journey.walking?Math.atan2(-dx,-dz):Math.PI
 yaw+=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw))*Math.min(1,dt*6)
 pitch=T.MathUtils.damp(pitch,-.18,5,dt)
 if(!journey.walking){yaw=Math.PI;pitch=-.21}
}
let step=dt*(keys.ShiftLeft?5:3.15)/Math.max(target ? .16 : 1,Math.hypot(dx,dz))
if(ok(p.x+dx*step,p.z))p.x+=dx*step
if(ok(p.x,p.z+dz*step))p.z+=dz*step
onFoot(Math.hypot(p.x-ox,p.z-oz))
cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld()
open=T.MathUtils.damp(open,Math.abs(p.x)<3&&Math.abs(p.z)<3.6?1:0,8,dt)
if(open<.001)open=0;if(open>.999)open=1
let state=[p.x,p.z,yaw,pitch,open,revision].join(',')
if(previous===state)return requestAnimationFrame(tick)
previous=state
for(let {g,s} of doors)g.position.set(s*(.85+1.64*open),0,.015)
$('place').textContent=p.z>0?'Entrance':p.z< -15?'Checkouts':'Shop floor'
if(guide&&bag.length){let ang=Math.atan2(-p.x,p.z+15.54)+yaw;$('place').textContent=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(ang*4/Math.PI)%8+8)%8]+' Checkout · '+Math.round(Math.hypot(p.x,p.z+15.54))+' m'}
if(carried.length){
 $('place').textContent=outside?'Outside · '+carried.length+(carried.length===1?' bag':' bags'):'Exit · '+Math.ceil(Math.hypot(p.x,p.z-1.25))+' m'
}
if(outside)journey.hud()
focus=!carried.length&&p.z< -1?pick():null;if(focus&&p.distanceTo(focus.pos)>2.15)focus=null
$('hint').hidden=!focus
if(near()){$('hint').hidden=false;$('hint').innerHTML='Self checkout <b>Start [E]</b>'}
else if(focus)$('hint').innerHTML=focus.name+' · '+money(focus.price)+' <b>Pick up <span class="desktop">[E]</span></b>'
}else {
$('hint').hidden=true
if(previous==='basket'+revision)return requestAnimationFrame(tick)
previous='basket'+revision
}
r.render(scene,cam);r.shadowMap.autoUpdate=false
if(carried.length)rig.carry(carried,walkPhase,!$('receipt').hidden?.6:0)
else if(p.z<.2||bag.length||rig.busy||!$("panel").hidden)rig.draw(dt,bag,p.z<.2,rig.busy?0:.006*Math.sin(3.2*p.z+3*p.x),!$("panel").hidden)
requestAnimationFrame(tick)}
requestAnimationFrame(tick)
