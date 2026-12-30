import * as T from 'three'
export function roundel(parent,x,y,z,d,front=false){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256
 const p=canvas.getContext('2d')
 function disc(r,c){
 p.fillStyle=c;p.beginPath();p.arc(128,128,r,0,Math.PI*2);p.fill()
 }
 disc(128,'#c7cdd4');disc(121,'#08090b');disc(85,'#e7eced')
 for(let i of [1,3]){
 p.fillStyle='#167fc7';p.beginPath();p.moveTo(128,128);p.arc(128,128,80,i*Math.PI/2,(i+1)*Math.PI/2);p.fill()
 }
 for(const [i,char] of [...'BMW'].entries()){
 p.save();p.translate(128,128);p.rotate((i-1)*.67);p.font='bold 34px Arial';p.textAlign='center';p.fillStyle='white';p.fillText(char,0,-91);p.restore()
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const badge=new T.Mesh(new T.CircleGeometry(d/2,48),new T.MeshBasicMaterial({map}))
 badge.position.set(x,y,z);if(front)badge.rotation.y=Math.PI
 parent.add(badge);return badge
}
export function dashboard(parent){
 const c=document.createElement('canvas');c.width=1800;c.height=350
 const p=c.getContext('2d'),map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const plane=new T.PlaneGeometry(1.036,.201,48,1),a=plane.attributes.position
 for(let i=0;i<a.count;i++)a.setZ(i,.185*(a.getX(i)-.21)**2)
 const panel=new T.Mesh(plane,new T.MeshBasicMaterial({map}))
 panel.position.set(.169,1.006,-.588);parent.add(panel)
 function line(coords,col,width){
 p.beginPath();p.moveTo(...coords[0]);for(let q of coords.slice(1))p.lineTo(...q)
 p.strokeStyle=col;p.lineWidth=width;p.stroke()
 }
 function text(s,x,y,size,color='#edf6ff',align='center'){
 p.textAlign=align;p.fillStyle=color;p.font='600 '+size+'px Arial';p.fillText(s,x,y)
 }
 function draw(str){
 let [gear,mph]=str.trim().split(/\s+/)
 p.fillStyle='#03070b';p.fillRect(0,0,1800,350)
 const gradient=p.createLinearGradient(0,0,0,345)
 gradient.addColorStop(0,'#070b13');gradient.addColorStop(.61,'#172d42');gradient.addColorStop(1,'#050708')
 p.fillStyle=gradient;p.fillRect(7,6,1786,338)
 p.fillStyle='#233646';p.fillRect(30,40,585,252)
 for(let i=0;i<8;i++)line([[34,47+i*31],[252,82+i*29],[604,54+i*30]],'#405567',6)
 for(let i=0;i<11;i++)line([[58+i*51,45],[126+i*47,286]],'#435566',7)
 line([[74,218],[372,163],[537,190]],'#8a9cab',15)
 line([[305,229],[289,184],[494,148],[468,57]],'#10c6ff',11)
 text('▲',306,233,44);text('West Ealing',66,79,25,'white','left')
 text('NAVIGATION',42,30,19,'#79cdff','left')
 text('MY BMW',777,78,27);text('X5',774,188,98,'#e0ecff')
 text('COMFORT',778,253,22,'#71ceff')
 text('21.0°     AUTO       A/C       21.0°',476,329,26)
 for(let side of [-1,1]){
 const x=1390+side*245,col=side<0?'#43c5ff':'#f05632'
 for(let offset of [0,14]){
 line([[x+side*100,60+offset],[x-side*22,119+offset],[x+side*98,270+offset]],offset?'#3275ba':col,offset?5:10)
 }
 for(let i=0;i<8;i++)text(String(side<0?i*20:i),x+side*(9+i*14),130+i*19,15)
 }
 text(mph,1390,100,78);text('mph',1506,94,25,'#bbcee2')
 text(gear,1390,270,48,'#90d5ff');text('BMW   X5',1118,38,22)
 text(' +14.5 °C',1157,315,24);text('412 mi',1627,315,24)
 map.needsUpdate=true
 }
 draw('P 0')
 return draw
}
