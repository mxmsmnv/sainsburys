// Draw original product illustrations in a fixed design space, independent of texture resolution.
const detail = {
  Orange:['Smooth juice','1 litre'], Apple:['Cloudy juice','1 litre'], Cherry:['Juice drink','1 litre'], Milk:['British whole milk','1 litre'],
  Flakes:['Golden corn','500g'], Muesli:['Fruit & nut','750g'], Oats:['Scottish porridge','1kg'], Granola:['Honey & almond','500g'],
  Penne:['Rigate','500g'], Rice:['Basmati','1kg'], Couscous:['Wholewheat','500g'], Lasagne:['Italian pasta sheets','500g'],
  Tea:['English breakfast','80 bags'], Coffee:['Rich roast','227g'], Cocoa:['Drinking chocolate','300g'], Mint:['Peppermint infusion','40 bags'],
  Cookies:['Chocolate chip','200g'], Crackers:['Sea salt','250g'], Wafers:['Vanilla cream','125g'], Choco:['Milk chocolate','180g'],
  Bread:['Farmhouse white','800g'], Roll:['Stonebaked','4 pack'], Muffin:['Blueberry','4 pack'], Brioche:['All butter','6 pack'], Cake:['Lemon drizzle','350g'],
  Cheese:['Mature Cheddar','350g'], Yogurt:['Greek style','500g'], Cream:['Double','300ml'], Butter:['Lightly salted','250g'], Kefir:['Natural','500ml']
}
export function drawPack(p,w,h,t,c,k){
  p.save()
  p.scale(w/256,h/384)
  const [subtitle,weight]=detail[t]||['Fresh produce','1 pack']
  const paper='#fff9e9', deep='#35231f',tau=2*Math.PI
  let seed=t.charCodeAt(0)*97+t.length
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const rect=(x,y,a,b,f)=>{p.fillStyle=f;p.fillRect(x,y,a,b)}
  const ellipse=(x,y,a,b,f,r=0)=>{p.beginPath();p.ellipse(x,y,a,b,r,0,tau);p.fillStyle=f;p.fill()}
  function line(x,y,X,Y,f,width=1){p.beginPath();p.moveTo(x,y);p.lineTo(X,Y);p.strokeStyle=f;p.lineWidth=width;p.stroke()}
  function text(s,y,size,f,font='Arial',max=225,x=128,style='bold'){
    p.textAlign='center';p.font=style+' '+size+'px '+font;p.fillStyle=f;p.fillText(s,x,y,max)
  }
  function gradient(x,y,X,Y,...colors){
    const g=p.createLinearGradient(x,y,X,Y)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  function leaf(x,y,l,r){
    p.save();p.translate(x,y);p.rotate(r)
    p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(.42*l,-.46*l,l,0);p.quadraticCurveTo(.45*l,.35*l,0,0)
    p.fillStyle=gradient(0,-l*.24,0,l*.2,'#c6d940','#73962b','#235120');p.fill()
    line(0,0,l*.91,0,'#d2df87',1.3);p.restore()
  }
  function berry(x,y,a,hi,lo){
    const g=p.createRadialGradient(x-.35*a,y-.42*a,1,x,y,a)
    g.addColorStop(0,hi);g.addColorStop(1,lo);ellipse(x,y,a,a,g)
    ellipse(x-.39*a,y-.45*a,.26*a,.11*a,'#ffffff9c',-.68)
  }
  const drink=k===1, dairy=['Cheese','Cream','Yogurt','Butter','Kefir','Milk'].includes(t), biscuit=k===5
  const onPaper=dairy||drink||k===2
  rect(0,0,256,384,c)
  rect(0,0,256,384,gradient(0,0,210,384,'#00000051','#ffffff00','#10000952'))
  if(onPaper){
    ellipse(126,2,265,177,paper)
    rect(0,0,256,10,c)
    if(dairy)for(let j=0;j<16;j++)rect(j*16,10,8,7,c)
  }else if(k===4){
    for(let i=0;i<12;i++)for(let j=0;j<20;j++)ellipse(i*24+(j%2?12:0),j*22,3,7,'#ffffff16',j%2?.6:-.6)
    p.strokeStyle='#f6db91';p.lineWidth=1.5;p.strokeRect(10,10,236,363)
  }else if(biscuit){
    for(let i=0;i<16;i++)line(i*27-160,340,27*i,0,'#fff9e90d',12)
    ellipse(128,30,98,29,paper)
  }else{
    for(let i=0;i<34;i++)line(i*8,0,i*8,384,'#ffffff0a',3)
    rect(0,0,256,6,'#ead797')
  }
  const ink=onPaper?deep:paper
  text('Sainsbury’s',43,25,onPaper||biscuit?'#da5500':paper)
  if(k===3||k===4)line(75,56,181,56,'#f6d695',1.5)
  text(t,111,61,onPaper?(dairy?c:'#33241c'):ink,k===3||k===4||biscuit?'Georgia':'Arial',224,128,biscuit?'bold italic':'bold')
  text(subtitle.toUpperCase(),140,16,ink,'Arial',212)
  ellipse(128,308,99,16,'#200a073b')
  // Fruit cutaways, leaves and reflected light.
  if(t==='Orange'){
    berry(163,231,65,'#ffdb58','#b63802')
    leaf(160,177,62,-.55);leaf(157,179,53,-2.69)
    ellipse(99,253,68,68,'#e66503');ellipse(99,253,64,64,'#fff6cd')
    for(let i=0;i<10;i++){
      p.beginPath();p.moveTo(99,253);p.arc(99,253,58,i*tau/10+.028,(i+1)*tau/10-.028);p.closePath()
      p.fillStyle=i%2?'#ff9b00':'#ffb517';p.fill()
    }
    for(let i=0;i<110;i++){
      let a=rnd()*tau,r=8+48*rnd();ellipse(99+Math.cos(a)*r,253+Math.sin(a)*r,3,1,'#fffcc75c',a)
    }
    ellipse(99,253,6,6,'#fffadd')
  }else if(t==='Apple'||t==='Cherry'){
    const apple=t==='Apple'
    for(let a of [-1,1]){
      const x=128+a*(apple?27:39),y=apple?244:261+a*8
      line(x-5,y-26,137,161,'#66441d',4)
      berry(x,y,apple?65:48,apple?'#dff145':'#ff4862',apple?'#53801f':'#610c23')
    }
    line(128,191,137,161,'#493114',5);leaf(136,166,71,.14);leaf(132,178,64,3.47)
  }else if(t==='Cheese'||t==='Butter'){
    ellipse(129,287,110,30,paper)
    rect(42,222,166,65,gradient(42,222,208,222,'#ffca4a','#fff1a2','#eda32e'))
    p.beginPath();p.moveTo(42,222);p.lineTo(101,180);p.lineTo(225,190);p.lineTo(208,222);p.fillStyle='#ffeb9a';p.fill()
    if(t==='Cheese')for(let i=0;i<9;i++)ellipse(56+rnd()*143,233+rnd()*47,4+rnd()*6,5,'#ce792c6e')
    leaf(135,293,62,-.26);leaf(131,294,44,2.8)
  }else if(dairy||k===4){
    const hot=!dairy
    const liquid={Coffee:'#371c12',Tea:'#9d360c',Cocoa:'#744025',Mint:'#bcce52'}[t]||'#fffef7'
    ellipse(128,288,111,28,'#eee3cd');ellipse(128,282,100,22,paper)
    if(hot){ellipse(204,237,36,33,paper);ellipse(204,237,24,20,c)}
    const porcelain=gradient(41,219,210,244,'#b4b4ab','#fff','#fffdf8','#c6c2b7')
    ellipse(123,215,86,78,porcelain);ellipse(123,210,86,36,paper);ellipse(123,212,77,29,liquid)
    ellipse(110,204,53,17,'#ffffff20')
    if(hot){
      for(let i=0;i<25;i++){let a=rnd()*tau;ellipse(123+70*Math.cos(a),212+24*Math.sin(a),1+rnd()*3,1.7,'#fad68799')}
      if(t==='Mint'||t==='Tea'){leaf(133,291,87,-.28);leaf(136,294,57,.19)}
      else for(let i=0;i<4;i++){let x=135+20*i,y=285+10*rnd();ellipse(x,y,13,8,'#562817',-.65);line(x-8,y+6,x+8,y-6,'#c28756',1.8)}
    }else{
      ellipse(92,213,44,11,'#ddd9c9');ellipse(94,215,43,10,'#fff')
      text('BRITISH DAIRY',267,12,c,'Arial',110,123)
    }
  }else if(['Flakes','Oats','Granola','Muesli','Penne','Rice','Couscous','Lasagne'].includes(t)){
    ellipse(128,236,108,84,'#d1c6b6');ellipse(128,232,109,82,paper);ellipse(128,232,98,70,'#af732f')
    let oats=t==='Oats'||t==='Rice', pasta=t==='Penne'||t==='Lasagne'
    for(let i=0;i<(pasta?58:360);i++){
      let a=rnd()*tau,r=Math.sqrt(rnd()),x=128+90*r*Math.cos(a),y=232+60*r*Math.sin(a),angle=rnd()*Math.PI
      p.save();p.translate(x,y);p.rotate(angle)
      if(pasta){
        rect(-19,-6,38,13,gradient(0,-6,0,7,'#ac5a14','#fed464','#ffec91','#c87516'))
        ellipse(18,0,2,6,'#99420d')
      }else{
        let l=t==='Couscous'?4:t==='Rice'?7:10
        ellipse(0,0,l,l*(oats?.4:.7),oats?['#f0d494','#fff0bf','#fffade'][i%3]:['#e49724','#ffd571','#c76c0c'][i%3])
        line(-l*.65,0,l*.65,0,'#fff8cc88',1.2)
      }
      p.restore()
    }
    if(k===3){leaf(121,241,72,-.77);leaf(122,240,56,3.56);leaf(120,235,56,1.19)}
    else if(!oats)for(let i=0;i<7;i++)berry(92+rnd()*88,205+55*rnd(),11,i%2?'#bd5060':'#879cce',i%2?'#901523':'#1c274a')
  }else if(t==='Wafers'||t==='Choco'||t==='Crackers'){
    for(let j=0;j<3;j++){
      p.save();p.translate(128,261-j*22);p.rotate((j-1)*.23)
      let choc=t==='Choco'
      rect(-75,-40,150,91,choc?'#431c12':'#a86429')
      rect(-75,-40,150,79,gradient(0,-40,0,39,...(choc?['#985135','#57271a']:['#f8c26c','#ffe1a5'])))
      for(let i=-68;i<69;i+=choc?36:12)for(let y=-32;y<34;y+=choc?34:12){
        if(choc){rect(i,y,32,30,'#441a14');rect(i+1,y+1,30,27,'#86452c');line(i+1,y+1,i+30,y+1,'#ce8363',2)}
        else if(t==='Crackers')ellipse(i,y,1.7,1.7,'#b57331')
        else rect(i,y,9,9,'#c48949')
      }
      p.restore()
    }
  }else{
    const cookie=t==='Cookies', muffin=t==='Muffin'
    for(let j=0;j<2;j++){
      let x=161-j*70,y=219+j*40
      if(muffin)rect(x-44,y,88,59,'#804327')
      ellipse(x,y,64,55,'#80330d');ellipse(x,y-6,64,54,gradient(x,y-65,x,y+48,'#ffe09a','#dc8e35','#af571a'))
      for(let i=0;i<85;i++){
        let a=rnd()*tau,r=Math.sqrt(rnd())
        ellipse(x+55*r*Math.cos(a),y-7+44*r*Math.sin(a),2,1.7,'#87431573')
      }
      if(cookie||muffin)for(let i=0;i<15;i++){
        let a=rnd()*tau,r=Math.sqrt(rnd())
        ellipse(x+55*r*Math.cos(a),y-7+43*r*Math.sin(a),6,4.5,muffin?'#322343':'#472218',a)
      }
      else for(let i=-1;i<=1;i++)ellipse(x+i*24,y-13,5,34,'#ffe5ac',.38)
    }
  }
  rect(14,333,228,1,'#fffbdf9e')
  text(weight,363,21,paper,'Arial',100,67)
  for(let i=0;i<4;i++){
    let x=132+i*26
    rect(x,342,23,26,paper)
    rect(x+1,354,21,13,[c,'#beb48f',c,'#beb48f'][i])
    text(['FAT','SAT','SUGAR','SALT'][i],351,6.5,deep,'Arial',21,x+11)
    text('•',365,13,paper,'Arial',18,x+11)
  }
  // Light catches the folded carton seams and printed surface.
  for(let i=0;i<1500;i++)rect(rnd()*256,rnd()*384,1,1,i%2?'#fff4d719':'#1b0e0911')
  rect(0,0,256,384,gradient(0,0,256,0,'#35120d33','#ffffff08','#ffffff00','#ffffff00','#170b0d24'))
  rect(3,0,2,384,'#ffffff35');rect(250,0,2,384,'#17090324')
  rect(0,0,256,4,'#ffffff43');rect(0,379,256,5,'#24151b43')
  p.restore()
}
