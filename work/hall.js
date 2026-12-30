import {wordmark} from './branding.js'
import {dimensions} from './real.js'
import * as T from 'three'
import {stock,products} from './stock.js'

export function buildHall(api,images){
const {box,orb,cyl,form,plane,texture,sign,solid,light,contact,scene}=api
const {place}=stock(api,images)
const pi=Math.PI,white=0xfaf9f3,black=0x212326,coal=0x303236,metal=0xaeb0ac,oak=0xad794d,navy='#41206e'
const led=light(0xfffef8),green=light(0x45ffb3),rail=0x48474a
const tickets=new Map(),fridges=[]
function ticket(id,x,y,z,rot,promo=false){
 let [name,price]=products[id],key=id+':'+promo
 if(!tickets.has(key))tickets.set(key,texture(470,155,(p,w,h)=>{
 p.fillStyle='#fffef6';p.fillRect(0,0,w,h)
 p.fillStyle='#252326';wordmark(p,10,6,130,'#252326')
 p.font='23px MaryAnn,"Mary Ann",Nunito,Arial';p.fillText(name,10,57,238)
 p.fillStyle='#353331';p.font='16px MaryAnn,"Mary Ann",Nunito,Arial';p.fillText('Price per item',12,84)
 for(let i=0;i<63;i++)p.fillRect(14+3*i,102,1.5+Math.sin(i*7),39)
 if(promo){p.fillStyle=navy;p.fillRect(252,0,218,155);p.fillStyle='white';p.font='bold 23px MaryAnn,"Mary Ann",Nunito,Arial';p.fillText('Nectar Prices',279,30);p.beginPath();p.ellipse(359,88,94,49,0,0,pi*2);p.fill()}
 p.fillStyle='#231f22';p.textAlign='center';p.font='bold 65px MaryAnn,"Mary Ann",Nunito,Arial'
 p.fillText(price<100?price+'p':'£'+(price/100).toFixed(2),360,promo?109:100,173)
 }))
 form(plane,x,y,z,.239,.079,1,tickets.get(key),rot)
}
// Aisle lighting and suspended ceiling
const ceiling=texture(1024,32,(p,w,h)=>{
 for(let i=0;i<w;i++){
 const x=(i/w-.5)*23.92
 const distance=Math.abs(x-2.3*Math.round(x/2.3))
 const lum=Math.round(177+52*Math.exp(-distance*2.9)+8*Math.cos(x*.27))
 p.fillStyle='rgb('+lum+','+lum+','+(lum-3)+')'
 p.fillRect(i,0,1,h)
 }
})
ceiling.transparent=false
box(0,4.074,-12,23.92,.13,24,ceiling)
for(let i=-10;i<=10;i++){
 box(i*1.15,4,-12,.014,.018,24,0x898989)
 if(i%2===0)for(let j=0;j<8;j++){
 let u=i*1.15,v=-1.5-3*j
 box(u,3.882,v,.218,.114,2.99,0xd4d0c6)
 box(u,3.817,v,.173,.027,2.938,led)
 box(u,3.887,v-1.465,.192,.133,.046,white)
 }
}
for(let i=1;i<21;i++)box(0,3.998,-i*1.15,23.91,.014,.014,0x898989)
for(let x of [-8.05,-3.45,3.45,8.05])for(let z of [-4.02,-12.07,-19]){
 box(x,3.98,z,.77,.037,.766,0xa7a6a4)
 for(let i=0;i<5;i++)box(x,3.963-.012*i,z,.695-i*.108,.013,.69-i*.108,0xd9d9d5)
}
for(let x of [-8.1,-1.31,8.14])for(let z of [-5.35,-13.9,-18.1]){
 if(x===-1.31&&z===-13.9)continue
 box(x,2,z,.432,4,.435,white);box(x,.145,z,.456,.29,.452,metal);solid(x,z,.446,.445)
 contact(x,.003,z,1.16,1.16)
}
for(let i=0;i<6;i++){
 const x=i%2?1.21:-1.21,z=-1.3-Math.floor(i/2)*.46
 cyl(x,.483,z,.074,.956,metal);cyl(x,.932,z,.089,.076,0x363639);cyl(x,.043,z,.15,.086,metal)
 if(i<2){box(x,.817,z-.466,.052,.062,.98,metal);box(x,.362,z-.466,.052,.04,.98,metal);solid(x,z-.466,.08,1)}
}
sign('ENTRY  ↑',-.93,.682,-1.311,.526,.161,'#fffcf2','#07633c',0,'bold',.63)
box(-.926,.68,-1.334,.576,.212,.042,metal)
// Customer service counter and promotional drinks pallet
box(-6.98,.51,-2.82,5.56,1.02,1.05,0xdac9ad);box(-6.98,1.041,-2.82,5.66,.081,1.11,white)
box(-6.98,.088,-2.82,5.58,.168,1.064,metal);solid(-6.98,-2.82,5.66,1.11)
box(-6.98,1.324,-4.38,5.56,2.65,.45,coal);solid(-6.98,-4.38,5.56,.45)
for(let j=0;j<5;j++){
 box(-6.98,1+j*.28,-4.112,5.5,.031,.2,white)
 for(let i=0;i<35;i++)box(-9.58+i*.152,1.131+j*.28,-4.113,.141,.236,.139,[0xd1cab1,0xf1ebe0,0x4b6e78,0x272f3e,0x972c29][(i*7+j)%5])
}
box(-6.98,2.584,-4.18,5.6,.556,.45,white)
sign('Customer services',-6.98,2.596,-3.944,5.49,.52,'#f0eeea','#383636',0,'normal',.57)
for(let x of [-5.29,-8.46]){box(x,1.285,-2.77,.102,.394,.1,black);box(x,1.47,-2.77,.63,.384,.066,black);sign('Sainsbury’s',x,1.47,-2.728,.583,.327,'#f36516','white',0,'bold',.289)}
const cola=texture(384,232,(p,w,h)=>{
 p.fillStyle='#dadbdc';p.fillRect(0,0,w,h);p.fillStyle='#ab2429';p.font='italic 39px Georgia';p.fillText('Diet',29,52);p.font='italic bold 153px Georgia';p.fillText('Cola',9,177,356)
 p.font='bold 20px MaryAnn,"Mary Ann",Nunito,Arial';p.fillText('24  ×  330ml',231,218)
})
for(let j=0;j<6;j++)for(let k=0;k<3;k++)for(let i=0;i<2;i++){
 let x=-2.987+i*.449,y=.295+j*.257,z=-3.53+.306*k
 box(x,y,z,.442,.249,.298,0xd8d6d4)
 if(k===2)form(plane,x,y,z+.151,.439,.247,1,cola)
 if(i===1)form(plane,x+.224,y,z,.294,.246,1,cola,pi/2)
}
box(-2.76,.081,-3.21,1.011,.162,1.024,black);solid(-2.76,-3.21,1.011,1.024)
contact(-2.76,.004,-3.21,2.12,2.1)
for(let y of [0,1]){
 for(let side of [-1,1])box(-5.58+2.52*y+.94*side,3.72,-5.124,.012,.53,.012,metal)
 sign(y?'Taste the difference':'Everyday favourites',-5.58+2.52*y,3.13,-5.124,2.36,.76,y?'#3b283a':'#ed620c','white',0,'normal',.285)
}
// Fresh produce island and overhead frame
const bins=[32,33,34,35]
function produce(x,z,count){
 let width=count*1.02
 solid(x,z,width+.12,1.306)
 box(x,.208,z,width,.389,1.299,black)
 box(x,.32,z,width+.034,.199,1.32,0xc5a179)
 box(x,1,z,width,1.51,.114,coal)
 box(x,1.789,z,width+.071,.147,.65,0x233331)
 for(let s of [-1,1]){
 const rot=s>0?0:pi
 box(x+s*width/2,1.612,z,.052,3.224,.062,0xbba779)
 box(x+s*width/2,.911,z,.081,1.621,1.289,black)
 for(let j=0;j<count;j++)for(let row=0;row<3;row++){
 let X=x+(j-(count-1)*.5)*1.02,Y=.438+.425*row,Z=z+s*(.662-.107*row)
 let id=bins[(j+row+(s<0?2:0))%4]
 box(X,Y,Z-.254*s,.99,.047,.512,black)
 box(X,Y+.027,Z,.994,.109,.036,rail)
 for(let u of [-.477,.477])box(X+u,Y+.099,Z-.251*s,.029,.18,.5,0x174443)
 ticket(id,X,Y+.028,Z+.023*s,rot,j===1)
 for(let k=0;k<4;k++){
 if((row*5+k+j*3)%13===1)continue
 let a=X+(k-1.5)*.225
 place(id,a,Y+.037,Z-s*(.17+.029*Math.sin(k+row)),rot+.09*Math.sin(j+k),.209,.304+.024*Math.cos(k*3+j),.096,{type:'bag',tilt:-.47+.12*Math.sin(k*3+j)})
 }
 }
 }
 for(let side of [-1,1])box(x+side*.89,2.545,z,.015,1.37,.018,metal)
 box(x,2.19,z,2.22,.43,.158,0x392574)
 box(x,3.234,z,width+.093,.055,.075,0xbba779)
 for(let side of [-1,1]){
 sign('Fresh for less',x,2.19,z+.087*side,2.22,.43,'#392574','white',side===1?0:pi,'bold',.51)
 sign('Fruit & Veg',x,2.974,z+.121*side,2.94,.45,'#15564a','#faf8ec',side===1?0:pi,'bold',.91)
 }
}
produce(5.79,-2.21,4)
for(let x of [3.385,8.169]){
 box(x,.79,-2.217,.59,1.58,.465,0x645947);solid(x,-2.217,.59,.48)
 for(let j=0;j<3;j++)for(let f of [-1,1]){
 const y=.55+j*.491,u=x+f*.136
 box(u,y,-1.89,.243,.209,.211,0x957456)
 for(let n=0;n<5;n++){
 let a=u+.085*Math.cos(2.52*n)
 orb(a,y+.205,-1.87+n*.015,.133,.238,.143,0x43652e)
 orb(a,y+.328+.041*Math.sin(n),-1.89,.099,.096,.102,[0xfbd65c,0xea7460,0xeeb8d9][j])
 }
 }
}
// Long perimeter cases: produce, dairy, meat, bakery
const pane=texture(256,512,(p,w,h)=>{
 const g=p.createLinearGradient(0,0,111,453)
 for(let [t,c] of [[0,'#edfaff80'],[.19,'#dbfaff1a'],[.29,'#e2ffff62'],[.34,'#f4ffff22'],[1,'#d7e2ff1b']])g.addColorStop(t,c)
 p.fillStyle=g;p.fillRect(0,0,w,h)
 p.fillStyle='#ecffff6b';p.fillRect(19,0,3,512)
})
pane.alphaTest=0;pane.opacity=.45;pane.depthWrite=false;pane.side=T.DoubleSide
const glassGeo=new T.PlaneGeometry(1.54,2.13),handleGeo=new T.BoxGeometry(.045,.812,.054),handleMat=new T.MeshLambertMaterial({color:0x101013})
for(let side of [-1,1]){
 let angle=-side*pi/2
 for(let i=0;i<13;i++){
 let z=-1.52-i*1.665
 let veg=side===1&&i<4,meat=side===1&&i>=8,bread=side===-1&&i<8
 let cold=!bread&&!veg
 const section=veg?32:meat?28:bread?20:24
 let tint=bread?oak:black
 box(side*11.467,1.263,z,.861,2.526,1.663,tint);solid(side*11.22,z,1.44,1.665)
 box(side*10.861,.139,z,.784,.278,1.661,0x36373a)
 box(side*10.751,2.421,z,.574,.231,1.665,coal)
 if(cold)box(side*10.506,1.31,z-.811,.021,1.984,.014,light(0xb2faff))
 box(side*10.509,2.291,z,.057,.029,1.654,led)
 box(side*10.811,1.31,z-.813,.618,2.202,.036,rail)
 if(i%4===1)sign(veg?'Fresh produce':meat?'Meat & fish':bread?'Bakery':'Dairy',side*11.78,3.05,z,4.99,.731,bread?'#885137':'#f4f2ef',bread?'white':'#323539',angle,'normal',.62)
 if(cold){
 let g=new T.Group();g.position.set(side*10.479,1.27,z);g.rotation.y=angle
 g.add(new T.Mesh(glassGeo,pane))
 let bar=new T.Mesh(handleGeo,handleMat);bar.position.set(-.696,0,.056);g.add(bar)
 scene.add(g);fridges.push({g,z,side,opening:0})
 }
 for(let row=0;row<5;row++){
 let y=.278+row*.395
 box(side*10.802,y,z,.514,.039,1.59,tint)
 box(side*10.534,y,z,.032,.089,1.622,row===2&&i%2?0x432677:rail)
 box(side*10.56,y+.044,z,.008,.008,1.612,metal)
 for(let j=0;j<2;j++){
 const id=section+(row+j+i)%4,center=z+(j-.5)*.779
 ticket(id,side*10.512,y,center,angle,(row+j+i)%4===0)
 let tub=id===25||id===26
 for(let a=0;a<4;a++){
 let v=center+(a-1.5)*.184
 if((a*5+j*19+i+row*2)%23===0)continue
 let type=tub?'pot':meat||id===24||id===27?'tray':'bag'
 let height=tub?.133:meat?.244:veg?.231:id===27?.133:.221
 for(let stack=0;stack<(tub||id===27?2:1);stack++)
 place(id,side*(10.707+.019*Math.sin(i+j+a)),y+.022+stack*(height+.007),v,angle,.168,height,tub?.169:.118,{type,tilt:tub?0:-.12,cabinet:cold})
 }
 if(!bread)box(side*10.78,y+.092,center+.376,.411,.128,.009,rail)
 if(meat)box(side*10.587,y+.061,center,.022,.06,.72,0x877058)
 }
 }
 }
}
// Double-sided gondolas. Each shelf has distinct facings, depths and price rails.
for(let [index,[x,z,title,first]] of aisles.entries()){
 let fruit=first===36,drinks=first===0,h=fruit?1.298:2.097
 box(x,h/2,z,6.458,h,.158,0x484848);box(x,.1,z,6.61,.197,1.301,black);solid(x,z,6.65,1.369,h)
 for(let side of [-1,1]){
 let u=x+side*3.233
 box(u,h/2,z,.064,h,1.361,rail)
 box(u,h+.014,z,.089,.049,1.38,metal)
 box(x+(x>0?-1.117:1.117)+side*1.365,3.61,z,.017,.775,.013,metal)
 }
 let signX=x+(x>0?-1.117:1.117)
 box(signX,2.964,z,3.45,.593,.067,white)
 for(let s of [-1,1]){
 let rot=s===1?0:pi
 sign(''+(index+1),signX-1.426*s,2.964,z+.039*s,.58,.58,'#ee700f','white',rot,'bold',.656)
 sign(title,signX+.29*s,2.964,z+.039*s,2.84,.571,'#393735','white',rot,'normal',.486)
 let top=fruit?2:drinks?4:5
 for(let j=0;j<4;j++){
 let X=x+(j-1.5)*1.594
 box(X-.794,.5*h,z+s*.218,.043,h,.238,rail)
 for(let row=0;row<top;row++){
 let Y=.197+row*(fruit?.522:drinks?.448:.379)
 box(X,Y,z+s*.386,1.595,.041,.593,fruit?black:0xc8c6c1)
 box(X,Y,z+s*.677,1.595,.086,.036,fruit?0x322337:index===6?0xbc2720:rail)
 box(X,Y+.044,z+s*.692,1.595,.008,.012,metal)
 box(X,Y-.041,z+s*.692,1.595,.006,.012,metal)
 if(fruit){
 for(let f of [-1,1])box(X+f*.769,Y+.126,z+s*.413,.035,.245,.553,0x21302c)
 box(X,Y+.087,z+s*.67,1.558,.132,.027,black)
 for(let n=0;n<15;n++)box(X+(n-7)*.096,Y+.094,z+s*.686,.07,.039,.009,rail)
 }
 for(let half=0;half<2;half++){
 let id=first+(j+(row===2||fruit?0:Math.floor(row/2)+half+(s===-1?2:0)))%4
 if(index===1&&row===2)id=[50,51,2,52][j]
 if(index===7)id=50+(row*2+j+half+(s<0?3:0))%7
 if(index===2&&row!==0)id=40+(row*2+j+(s<0?1:0))%6
 if(index===4&&row>=2)id=46+(row+j)%4
 const mid=X+(half-.5)*.785
 const promo=(row+j+half)%6===1
 ticket(id,mid,Y,z+s*.698,rot,promo)
 if(id>=40){
 const tea=id>=46&&id<50
 const [w,h,d]=dimensions(id,tea?.148:id<46?(id===42?.232:.286):.288)
 const count=Math.floor(.773/(w+.004))
 for(let a=0;a<count;a++){
 const xx=mid+((a+.5)/count-.5)*.773
 const seed=(j+row*9+half*7+a*17)%29
 const front=.646-w*.02-.006*(seed%5)-(seed===6?.069:0)
 for(let layer=0;layer<2;layer++){
 let lower
 for(let stack=0;stack<(tea?2:1);stack++){
 if(!layer&&(seed===4||tea&&stack===1&&seed%7===0))continue
 const unit=place(id,xx,Y+.022+stack*(h+.002),z+s*(front-d*.5-layer*(d+.012)),rot+.008*(seed%7-3),w,h,d,{back:layer>0})
 if(lower)lower.above=unit
 lower=unit
 }
 }
 }
 continue
 }
 let bottle=drinks&&(id===2||row===1||index===7)
 let pot=first===12&&(id===13||id===14)
 let soft=first===8&&id!==11||id===5||id===7||id===16||id===18
 let kind=fruit?'fruit':bottle?'bottle':drinks?'carton':pot?'jar':soft?'bag':'box'
 let n=fruit||bottle?5:id===19?6:4
 let w=.751/n*(fruit?.945:pot?.89:bottle?.886:.977)
 let ph=fruit?.137:bottle?.356:drinks?.329:pot?.226:first===12?.218:first===16?.229+.025*(id%3):.298+.016*(id%2)
 let depth=fruit||bottle||pot?w:soft?.131:id===19?.048:.148
 if(first===16||first===8||fruit){
 box(mid,Y+.039,z+s*.624,.769,.044,.033,fruit?black:first===8?0xb58759:products[id][2])
 for(let k of [-1,1])box(mid+k*.383,Y+.064,z+s*.413,.014,.119,.421,fruit?black:0xa87a51)
 }
 for(let a=0;a<n;a++){
 let xx=mid+((a+.5)/n-.5)*.766
 let seed=(a*3+row*7+half*5+index*19+j*17+(s+1)*4)%31
 if(seed===9&&!drinks)continue
 let levels=fruit?3:(seed%4!==1?2:1)
 for(let d=0;d<levels;d++){
 if(d===0&&seed===11&&row!==2)continue
 let dz=.564-(fruit?.157:.205)*d-.012*(seed%4)
 if(seed===19||seed===7)dz-=.05
 let base=Y+.023+(fruit?.009+d*.087:0)
 let v=z+s*dz
 place(id,xx,base,v,rot+(seed%7-3)*(soft?.032:.012),w,ph,depth,{type:kind,back:d>0,tilt:soft?-.048:0})
 }
 }
 }
 }
 if(!fruit){
 box(X,h,z+s*.377,1.596,.037,.632,rail)
 box(X,h-.018,z+s*.546,1.56,.008,.054,led)
 }
 }
 }
 // Narrow merchandising shelves at each end
 for(let side of [-1,1]){
 const rot=side*pi/2,u=x+side*3.259
 box(u,h*.5,z,.084,h,1.313,coal)
 let id=fruit?32:drinks?1:first+1
 let n=fruit?3:5
 for(let row=0;row<n;row++){
 let Y=.2+.371*row
 box(u+side*.145,Y,z,.264,.031,1.283,rail)
 box(u+side*.278,Y,z,.026,.099,1.29,0x452170)
 if(index===2||index===7||index===4){
 const item=index===2?40+row:index===7?54+row%3:46+row%4
 const tea=index===4
 const [w,h,d]=dimensions(item,tea?.143:item===42?.231:.281)
 const count=Math.floor(1.25/(w+.005))
 for(let j=0;j<count;j++){
 let lower
 for(let stack=0;stack<(tea?2:1);stack++){
 const unit=place(item,u+side*(.246-d/2),Y+.017+stack*(h+.002),z+((j+.5)/count-.5)*1.25,rot,w,h,d)
 if(lower)lower.above=unit
 lower=unit
 }
 }
 ticket(item,u+.296*side,Y,z,rot,true)
 continue
 }
 for(let j=0;j<6;j++){
 let a=id+(j<3?0:1),milk=a===2
 place(a,u+side*.15,Y+.016,z+(j-2.5)*.202,rot,.157,milk?.297:.279,.139,{type:milk?'bottle':drinks?'carton':'bag'})
 }
 for(let k of [-1,1])ticket(id+(k===1?1:0),u+.296*side,Y,z+.33*k,rot,true)
 }
 solid(u+.135*side,z,.301,1.303)
 sign(fruit?'Fresh for less':index%3===2?'Low prices':'Nectar Prices',u+side*.066,h+.041,z,1.26,.291,index%3===2?'#b41f20':navy,'white',rot,'bold',.603)
 }
}
return (p,dt)=>{
 let moving=false
 for(let a of fridges){
 let target=Math.abs(p.z-a.z)<.995&&a.side*p.x>8.52?1:0
 if(a.opening===target)continue
 a.opening=T.MathUtils.damp(a.opening,target,10,dt)
 if(Math.abs(target-a.opening)<.002)a.opening=target
 a.g.position.z=a.z-1.542*a.opening;a.g.position.x=a.side*(10.479-.074*a.opening)
 moving=true
 }
 return moving
}
}

export const aisles=[
 [-4.86,-6.42,'Fresh fruit',36],[4.91,-5,'Juice & milk',0],
 [-4.86,-10.31,'Breakfast',4],[4.91,-9.17,'Pasta & rice',8],
 [-4.86,-14.16,'Tea & coffee',12],[4.91,-13.45,'Biscuits',16],
 [-4.86,-18.1,'Chocolate',16],[4.91,-17.78,'Drinks',0]]
