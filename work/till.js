import {wordmark} from './branding.js'
import {carrier,bagSlot} from './carriers.js'
import {foley} from './sound.js'
import * as T from 'three'
import {rounded} from './hands.js'
import {say,fx,quiet} from './sound.js'
const $=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a),pi=Math.PI
const mat=c=>new T.MeshStandardMaterial({color:c}),lit=c=>new T.MeshBasicMaterial({color:c}),coal=mat(0x26272a),steel=mat(0xbcc3c5),dark=mat(0x464748),orange=mat(0xeb6402),paper=lit(0xfffef5)
const price=v=>'£'+(v/100).toFixed(2),total=a=>a.reduce((n,o)=>n+o.price,0)
const ease=t=>(t=T.MathUtils.clamp(t,0,1),t*t*(3-2*t))
function group(parent,x=0,y=0,z=0,rx=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.x=rx;return g}
function display(parent,w,h,x,y,z,width,rx=0){
 let canvas=document.createElement('canvas');canvas.width=width;canvas.height=Math.round(width*h/w)
 let ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 let panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 parent.add(panel);panel.position.set(x,y,z);panel.rotation.x=rx
 return (fn)=>{ctx.save();fn(ctx,canvas.width,canvas.height);ctx.restore();map.needsUpdate=true}
}
function word(p,s,x,y,px,color='#2c2623',align='left',weight='bold',maxWidth=4096){
 p.fillStyle=color;p.textAlign=align;p.font=weight+' '+px+'px Nunito,Arial';p.fillText(s,x,y,maxWidth)
}
function rect(p,x,y,w,h,c){p.fillStyle=c;p.fillRect(x,y,w,h)}
function waves(p,x,y,c){
 p.strokeStyle=c;p.lineWidth=6;p.lineCap='round'
 for(let i=1;i<=4;i++){p.beginPath();p.arc(x,y,i*13,-.71,.71);p.stroke()}
}
export function makeTill(x,n){
 let root=new T.Group();root.position.set(x,.98,-21.86)
 const B=(...v)=>rounded(root,...v)
 B(0,-.51,0,1.66,.94,.78,dark,.048);B(0,-.51,.393,1.56,.81,.022,coal)
 B(0,-.12,.413,1.57,.041,.025,orange)
 B(0,-.046,0,1.79,.085,.87,steel,.021)
 for(let s of [-1,1]){
 B(s*.538,.001,0,.656,.019,.782,coal)
 for(let j=0;j<18;j++)B(s*.538,.013,.368-j*.043,.64,.017,.04,steel)
 B(s*.876,.04,0,.026,.114,.84,dark)
 }
 B(0,.016,0,.425,.044,.783,dark,.014)
 B(0,.043,.103,.336,.023,.406,coal)
 B(0,.056,.103,.276,.007,.337,mat(0x18222a))
 let laser=lit(0xf03736)
 for(let j=-1;j<=1;j++)B(0,.061,.098+j*.029,.249,.002,.003,laser).rotation.y=j*.24
 B(0,.127,-.21,.399,.235,.16,coal,.027)
 B(0,.14,-.125,.27,.102,.014,mat(0x351417));B(0,.14,-.115,.255,.004,.007,laser)
 B(0,.343,-.309,.127,.687,.107,coal)
 let kiosk=group(root,0,.471,-.246,-.20)
 rounded(kiosk,0,0,0,.685,.427,.059,coal,.025)
 let screen=display(kiosk,.63,.378,0,0,.031,1000)
 B(.453,.172,-.254,.083,.33,.113,coal)
 let pin=group(root,.454,.296,-.176,-.55)
 rounded(pin,0,0,0,.201,.297,.068,coal,.022)
 const pinScreen=display(pin,.17,.133,0,.058,.036,320)
 for(let j=0;j<4;j++)for(let i=0;i<3;i++)rounded(pin,(i-1)*.052,-.032-j*.029,.036,.044,.021,.008,j===3?mat([0xc33e29,0xfacc3e,0x42b369][i]):dark)
 B(-.461,.217,-.271,.217,.426,.18,coal,.016)
 B(-.461,.432,-.27,.183,.009,.017,dark)
 let slip=group(root,-.461,.433,-.27,-.16)
 rounded(slip,0,.108,0,.151,.217,.002,paper)
 let print=display(slip,.148,.215,0,.108,.002,320)
 slip.visible=false
 B(.768,.799,-.35,.031,1.59,.031,steel)
 B(.768,1.577,-.35,.092,.212,.092,lit(0x50e398),.032)
 let marker=display(root,.455,.154,.767,1.36,-.319,480)
 marker((p,w,h)=>{rect(p,0,0,w,h,'#343336');word(p,'Card only',20,102,63,'white');word(p,'0'+n,w-18,102,63,'#ff892f','right')})
 let card=group(root);card.visible=false
 rounded(card,0,0,0,.161,.102,.004,mat(0x123746))
 let bank=display(card,.157,.097,0,0,.0025,480)
 bank((p,w,h)=>{
 let grad=p.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#0c3142');grad.addColorStop(1,'#11747b');rect(p,0,0,w,h,grad)
 word(p,'DEBIT',26,53,29,'#f8f8ed');waves(p,371,51,'white')
 rect(p,32,101,75,56,'#dfc07f')
 for(let i=1;i<3;i++)rect(p,32,100+i*19,75,2,'#9e864e')
 word(p,'••••  0348',28,252,33,'white')
 for(let i=0;i<2;i++){p.fillStyle=i?'#ff9f26':'#fb5739';p.beginPath();p.arc(376+i*43,231,36,0,2*pi);p.fill()}
 })
 function refresh(items=[],all=0,phase='idle'){
 let paid=phase==='paid',sum=price(total(items)),tap=phase==='tap',idle=phase==='idle'
 screen((p,w,h)=>{
 rect(p,0,0,w,h,'#fffcf7');rect(p,0,0,w,105,'#e96208')
 wordmark(p,39,18,370);word(p,'Self checkout    0'+n,956,68,35,'white','right')
 if(idle||paid){word(p,paid?'Payment accepted':'Welcome',500,283,82,paid?'#19744d':'#39271f','center')
 word(p,paid?'Thank you for shopping with us':'Scan your first item to start',500,378,44,'#574d47','center','normal')}
 else{
 word(p,items.length+' of '+all+' scanned',40,174,43)
 word(p,tap?'Tap your card':phase==='ready'?'Ready to pay':'Your items',958,174,42,'#965100','right')
 items.slice(-4).forEach((o,i,a)=>{let y=249+i*60;let latest=i===a.length-1
 if(latest)rect(p,21,y-43,w-42,57,'#ffebd5')
 word(p,o.name,43,y,40,'#2c2623','left','bold',705);word(p,price(o.price),954,y,40,'#2b2420','right')})
 }
 rect(p,0,483,w,117,paid?'#1f784f':'#3b3030')
 word(p,idle?'Card payments only':paid?'Paid':'Total',40,562,55,'white')
 if(!idle)word(p,sum,951,565,68,'white','right')
 })
 pinScreen((p,w,h)=>{
 rect(p,0,0,w,h,paid?'#137558':'#edf6f8')
 word(p,paid?'APPROVED':tap?'TAP CARD':'CARD ONLY',160,52,36,paid?'white':'#192e3d','center')
 waves(p,129,132,paid?'white':'#223948')
 word(p,(tap||paid)?sum:'Contactless',160,227,40,paid?'white':'#1a333c','center')
 })
 if(paid)print((p,w,h)=>{
 rect(p,0,0,w,h,'#fffef8')
 wordmark(p,35,13,250,'#151515')
 word(p,'SELF CHECKOUT  0'+n,160,97,23,'#252525','center')
 items.slice(-5).forEach((o,i)=>{word(p,o.name,12,145+34*i,20,'#2c2623','left','bold',216);word(p,price(o.price),303,145+34*i,22,'black','right')})
 word(p,'Total   '+sum,15,342,32);word(p,'CARD APPROVED',15,380,22)
 for(let i=0;i<91;i++)rect(p,18+i*3,400,i%3===0?2:1,42,'black')
 })
 }
 refresh()
 return {root,refresh,laser,pin,card,slip}
}
const receiptMark=document.querySelector('#opening .wordmark').innerHTML
export function checkout(rig,cam,getBag,done){
 let till,stage,t,rest,dirty,origin,selected,piece,from,rot,scanned=[],before,paid,hit=false
 const {arms,bin,left,right,stored}=rig
 const handHome=V(.42,-.31,.676),elbow=V(.545,-.19,.96),basketPos=V(-.55,.226,.055)
 const startBin=V(-.32,.41,.64),endBin=V(-.55,.226,.055)
 const scannedTotal=()=>price(total(scanned))
 const remaining=()=>getBag().filter(o=>!scanned.includes(o))
 function change(s,label,locked=false){
 stage=s;t=0;dirty=true;hit=false;$('more').hidden=true
 $('step').textContent=label;$('step').disabled=locked;$('back').disabled=locked;$('back').hidden=paid||s==='paying'
 }
 function begin(k){
 if(till||!k)return
 bags=[];packed=[];activeBag=null;oldBag=null;till=k;scanned=[];paid=false;before=cam.position.clone();origin=cam.quaternion.clone()
 rest=cam.fov;document.body.classList.add('checkout');$('controls').hidden=false
 till.root.add(arms);bin.visible=true
 const cart=rig.kind==='trolley'
 bin.scale.setScalar(cart?.77:1)
 endBin.set(cart?-.65:-.55,cart?.284:.226,cart?.22:.055)
 change('entry',cart?'Parking trolley…':'Setting down basket…',true)
 till.refresh([],getBag().length,'scan');say(0)
 }
 function pose(){
 let width=1
 let pos=V(0,.78*width,.994*width).add(till.root.position)
 let orient=new T.Quaternion().setFromEuler(new T.Euler(-.514,0,0))
 let a=stage==='entry'?ease(t/.64):1
 cam.position.lerpVectors(before,pos,a);cam.quaternion.copy(origin).slerp(orient,a)
 cam.fov=T.MathUtils.lerp(rest,2*Math.atan(Math.tan(55*pi/360)*Math.max(1,1.44/cam.aspect))*180/pi,a);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function ready(){
 const rem=remaining()
 if(rem.length)change('scan','Scan '+rem.at(-1).name+'  ·  E')
 else {change('pay','Pay '+scannedTotal()+' by card');till.refresh(scanned,getBag().length,'ready')}
 }
 function step(o){
 if(!till||$('step').disabled)return
 if(stage==='scan'){
 let rem=remaining()
 selected=rem.includes(o)?o:rem.findLast(item=>stored.get(item).visible);piece=stored.get(selected);arms.attach(piece)
 from=piece.position.clone();rot=piece.quaternion.clone()
 change('moving','Taking '+selected.name+'…',true)
 }else if(stage==='pay'){
 change('tap','Tap card  ·  E');till.refresh(scanned,getBag().length,'tap');say(2)
 }else if(stage==='tap'){
 change('paying','Reading card…',true);till.card.visible=true
 }else if(paid)postStep(o)
 }
 function leave(finished=false){
 if(!till||(paid&&finished!==true)||(!paid&&$('back').disabled))return
 if(!paid)quiet();document.body.classList.remove('checkout');$('controls').hidden=true;$('receipt').hidden=true
 cam.position.copy(before);cam.quaternion.copy(origin);cam.fov=cam.aspect<1?81:60;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 rig.detach();till.card.visible=false;till.slip.visible=false;till.laser.color.set(0xf03736);till.refresh()
 till=null;done(paid,bags);scanned=[]
 }
 function receipt(){
 $('receipt').innerHTML='<h2 class="wordmark">'+receiptMark+'</h2><b>Self checkout · Demo receipt</b><p></p>'+scanned.map(o=>'<div><span>'+o.name+'</span><span>'+price(o.price)+'</span></div>').join('')+'<p><b>Paid by card · '+scannedTotal()+'</b></p>Contactless •••• 0348<p>Thank you for shopping with us.</p>'
 nextStage()
 }
 function scan(){
 let reach=ease(t/.47),grab=ease((t-.29)/.22),lift=ease((t-.46)/.42),across=ease((t-.86)/.53),sweep=ease((t-1.35)/.47),move=ease((t-1.77)/.48),lower=ease((t-2.23)/.3),release=ease((t-2.41)/.23),withdraw=ease((t-2.53)/.46)
 let i=hit?scanned.length-1:scanned.length
 let dest=V(.343+(i%4)*.133,.033+(selected.fruit?.049:.079),.027+Math.floor(i%12/4)*.14)
 let a=from.clone().lerp(V(-.45,.444,.094),lift).lerp(V(-.135,.213,.13),across).lerp(V(.127,.195,.127),sweep).lerp(dest.clone().setY(.38),move).lerp(dest,lower)
 const q=new T.Quaternion().setFromAxisAngle(V(0,1,0),-selected.angle)
 piece.position.copy(a);piece.quaternion.copy(rot).slerp(q,lift)
 piece.rotateX(-.13*lift-.17*across+.30*move);piece.rotateZ(-.18*across+.18*move)
 let grip=grab*(1-release)
 let wrist=a.clone().add(V((selected.fruit?.056:.074)+.03*(1-grip),.017,.078))
 wrist.lerp(handHome,1-reach);wrist.y+=.29*Math.sin(reach*pi)
 wrist.lerp(handHome,withdraw);wrist.y+=.29*Math.sin(withdraw*pi)
 right(wrist,elbow,grip,1.05,-.09*grip)
 if(t>=.46&&t<2.46&&!piece.userData.lifted){piece.userData.lifted=true;fx('lift');$('step').textContent='Scanning…'}
 if(t>=1.57&&!hit){
 hit=true;scanned.push(selected);fx('scan');till.laser.color.set(0x54ff76);till.refresh(scanned,getBag().length,'scan')
 $('step').textContent=selected.name+'  ·  '+price(selected.price)
 if(scanned.length===1&&getBag().length>1)say(1)
 }
 if(t>=1.83)till.laser.color.set(0xf03736)
 if(t>=2.46&&piece.userData.lifted){piece.userData.lifted=false;fx('place')
 if(i>=12)stored.get(scanned[i-12]).visible=false}
 
 if(t>=3){
 const pool=remaining(),free=from.clone()
 const next=pool.findLast(o=>!stored.get(o).visible)
 if(next){const g=stored.get(next);g.position.copy(bin.worldToLocal(arms.localToWorld(free)));g.position.y=rig.kind==="trolley"?(next.fruit?-.29:-.19):(next.fruit?-.136:-.106);g.visible=true}
 ready()
 }
 }
 function payment(){
 let card=till.card
 let up=ease(t/.59),tap=ease((t-.55)/.58),away=ease((t-1.66)/.83)
 let pos=V(.25,-.14,.75).lerp(V(.145,.351,.44),up).lerp(V(.455,.379,-.109),tap).lerp(V(.435,-.14,.76),away)
 card.position.copy(pos);card.rotation.set(-.14-.41*tap,-.22*(1-tap),.09*(1-tap))
 right(pos.clone().add(V(.081,-.009,.073)),elbow,.885,1.035,-.18)
 if(t>=1.13&&!hit){hit=true;fx('tap');$('step').textContent='Processing…'}
 if(t>=2.05&&!paid){
 paid=true;fx('ok');say(3);till.refresh(scanned,scanned.length,'paid');$('step').textContent='Payment accepted'
 }
 if(t>=2.52&&!till.slip.visible){card.visible=false;till.slip.visible=true;fx('print')}
 till.slip.scale.y=Math.max(.001,ease((t-2.52)/.8))
 if(t>=3.91){say(4);receipt()}
 }
 let bags=[],packed=[],activeBag,slipStart,slipRot,oldBag
 const bagPos=V(-.274,.067,.201),leftElbow=V(-.64,-.17,.93)
 const unpacked=()=>scanned.filter(o=>!packed.includes(o)&&stored.get(o).visible)
 function nextStage(){
 let rem=unpacked()
 if(packed.length===scanned.length)change('takeReceipt','Take receipt  ·  E')
 else if(!activeBag||activeBag.userData.goods.length===6)change('open','Open bag '+(bags.length+1)+'  ·  E')
 else change('pack','Pack '+rem[0].name+'  ·  E')
 $('more').hidden=!(stage==='pack'&&activeBag.userData.goods.length)
 $('place').textContent=packed.length+' / '+scanned.length+' packed'
 }
 function openBag(){
 oldBag=activeBag;activeBag=carrier(arms);bags.push(activeBag)
 activeBag.scale.set(.86,.04,.08);activeBag.position.copy(bagPos)
 change('opening','Opening bag…',true);foley('open')
 }
 function postStep(o){
 if(stage==='open')openBag()
 else if(stage==='pack'){
 const rem=unpacked()
 selected=rem.includes(o)?o:rem[0];piece=stored.get(selected);from=piece.position.clone()
 change('packing','Packing '+selected.name+'…',true)
 }else if(stage==='takeReceipt'){
 slipStart=till.slip.position.clone();slipRot=till.slip.quaternion.clone()
 change('pulling','Taking receipt…',true)
 }else if(stage==='collect'){
 $('receipt').hidden=true;change('lifting','Picking up bags…',true);foley('liftBag')
 }
 }
 function postFrame(){
 if(!bags.length)return
 bin.visible=false
 let b=activeBag
 let hold=V(-.477,.274,.28)
 left(hold,leftElbow,.86,1,-.32)
 if(stage==='opening'){
 let open=ease((t-.19)/.89),lift=ease(t/.52),drop=ease((t-.58)/.58)
 if(oldBag){
 oldBag.position.lerpVectors(bagPos,V(-.644,.029,.026),open)
 oldBag.rotation.y=-.18*open;oldBag.scale.setScalar(1-.17*open)}
 if(bags.length>2)bags[bags.length-3].visible=false
 if(bags.length===1){
 bin.visible=t<.66;bin.position.lerpVectors(endBin,V(-1.32,-.05,-.06),ease(t/.65))
 }
 b.position.copy(bagPos);b.position.y+=.15*(lift-drop)
 b.scale.set(.74+.26*open,.05+.95*open,.08+.92*open)
 let wrist=V(-.065,b.position.y+.038+.18*open,.24+.1*open)
 wrist.lerp(handHome,1-ease(t/.29));wrist.lerp(handHome,ease((t-1.09)/.48))
 right(wrist,elbow,.76,1,-.25)
 left(V(-.71,.365,.128).lerp(hold,ease(t/.81)),leftElbow,.85,1,-.24)
 if(t>1.62)nextStage()
 }else if(stage==='packing'){
 let a=ease(t/.41),up=ease((t-.4)/.41),cross=ease((t-.77)/.64),down=ease((t-1.38)/.39),back=ease((t-1.76)/.51)
 let dest=bagSlot(b.userData.goods.length,selected.fruit).add(bagPos)
 let pt=from.clone().lerp(from.clone().setY(.423),up).lerp(dest.clone().setY(.473),cross).lerp(dest,down)
 pt.y+=.04*Math.sin(cross*pi);piece.position.copy(pt);piece.rotation.z=-.13*Math.sin(pi*cross)
 let wrist=pt.clone().add(V(selected.fruit?.062:.075,.032,.079))
 wrist.lerp(handHome,1-a);wrist.lerp(handHome,back);wrist.y+=.29*Math.sin(a*pi)+.38*Math.sin(back*pi)
 right(wrist,elbow,ease((t-.23)/.2)*(1-ease((t-1.66)/.23)),1.04,-.08)
 if(t>=.4&&!piece.userData.lifted){piece.userData.lifted=true;fx('lift')}
 if(t>=1.65&&!hit){hit=true;foley('drop');foley('brush')}
 if(t>2.3){
 b.attach(piece);b.userData.goods.push(selected);packed.push(selected)
 let next=scanned.find(o=>!packed.includes(o)&&!stored.get(o).visible)
 if(next){let g=stored.get(next);g.position.x=from.x;g.position.z=from.z;g.visible=true}
 nextStage()
 }
 }else if(stage==='pulling'){
 let slip=till.slip,a=ease(t/.59),pull=ease((t-.57)/.33),read=ease((t-.83)/.58),pocket=ease((t-2.09)/.68)
 slip.position.copy(slipStart);slip.position.y+=pull*.101
 slip.position.lerp(V(.062,.223,.5),read).lerp(V(.266,-.31,.602),pocket)
 slip.rotation.set(-.16-.36*read,-.08*read,.14*pull-.23*read)
 let grip=V(.077,.144,.014).applyQuaternion(slip.quaternion).add(slip.position)
 let wrist=grip.add(V(.069,.005,.064)).lerp(handHome,1-a)
 wrist.y+=.145*Math.sin(pi*a)
 right(wrist,elbow,ease((t-.36)/.24),1.05,-.12)
 if(t>.58&&!hit){foley('tear');hit=true}
 if(t>2.08&&slip.userData.stowing!==true){slip.userData.stowing=true;foley('paper')}
 if(t>2.84){
 slip.visible=false;slip.position.copy(slipStart);slip.quaternion.copy(slipRot);slip.userData.stowing=false
 $('receipt').hidden=false;change('collect','Pick up '+(bags.length===1?'bag':'bags')+'  ·  E')
 }
 }else if(stage==='lifting'){
 let a=ease(t/.5),up=ease((t-.46)/.63),turn=ease((t-1.02)/.87)
 let first=bags.length===1?bagPos:V(-.644,.029,.026)
 let positions=[first,bagPos]
 for(let i=0;i<Math.min(2,bags.length);i++){
 const g=bags[i],s=i?1:-1
 g.position.lerpVectors(positions[i],V(s*.31,.164,.309),up);g.position.y+=.064*Math.sin(pi*up)
 g.scale.setScalar(i===0&&bags.length>1?.83+.17*up:1);g.rotation.y=-s*.12*up
 let handle=g.position.clone().add(V(0,.322*g.scale.y,0))
 if(i===0)left(hold.clone().lerp(handle.add(V(-.088,.032,.018)),a),leftElbow,.9,1,-.12)
 else rig.gripRight(handHome.clone().lerp(handle.add(V(.088,.032,.018)),a),elbow)
 }
 if(t>1.06){
 rig.detach()
 cam.fov=T.MathUtils.lerp(cam.fov,cam.aspect<1?81:60,turn);cam.updateProjectionMatrix()

 cam.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-.06,pi,0,'YXZ')),turn)
 cam.position.lerp(before,turn);cam.updateMatrixWorld()
 }
 if(t>=1.91)leave(true)
 }
 }
 $('more').onclick=()=>{if(stage==='pack')openBag()}

 function frame(dt){
 let size=cam.aspect+":"+innerHeight+":"+cam.fov
 if(!dirty&&!$('step').disabled&&size===lastSize)return false
 lastSize=size;dirty=false;t+=dt;pose()
 let a=stage==='entry'?ease((t-.18)/.78):1
 bin.position.lerpVectors(startBin,endBin,a);bin.rotation.set(.3*(1-a),-.1*(1-a),0)
 const wrist=bin.position.clone().add(rig.kind==='trolley'?V(-.157,.07,.398):V(-.25,.148,.02))
 left(wrist,V(-.7,-.24,.92),1,1,-.09)
 right(handHome,elbow,.28,1)
 if(stage==='entry'&&t>=.98){fx('place');ready()}
 else if(stage==='moving')scan()
 else if(stage==='paying')payment()
 else if(paid)postFrame()
 return true
 }
 let lastSize=''
 function click(e){
 if($('step').disabled)return
 let ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 if(stage==='scan'){
 for(let o of remaining().reverse()){
 let g=stored.get(o)
 if(g.visible&&ray.intersectObject(g,true).length)return step(o)
 }
 if(ray.intersectObject(bin,true).length)return step()
 }
 if(stage==='pack'){
 const pick=unpacked().flatMap(o=>ray.intersectObject(stored.get(o),true).map(h=>({o,d:h.distance}))).sort((a,b)=>a.d-b.d)[0]
 if(pick)return step(pick.o)
 }
 if(stage==='takeReceipt'&&ray.intersectObject(till.slip,true).length)return step()
 if(stage==='collect'&&bags.some(b=>b.visible&&ray.intersectObject(b,true).length))return step()
 if(stage==='tap'&&ray.intersectObject(till.pin,true).length)return step()
 if(stage==='pay'&&ray.intersectObject(till.root,true).length)step()
 }
 $('step').onclick=()=>step();$('back').onclick=leave
 return {overlay(){if(till&&stage==="lifting"&&t>1.06)rig.carry(bags,0,1-ease((t-1.06)/.85))},get active(){return !!till},begin,step,leave,frame,click}
}
