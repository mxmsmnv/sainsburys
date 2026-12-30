// Keep the full action names for tooltips and assistive technology.
export function controls(){
 const get=id=>document.getElementById(id)
 const mode=(id,t)=>{
 if(id==='step')return /card|pay|process|approved/i.test(t)?'pay':/receipt/i.test(t)?'receipt':/bag|pack/i.test(t)?'bag':'scan'
 if(id==='route'){
 if(/stop|pause|end drive/i.test(t))return 'stop'
 if(/boot/i.test(t))return 'boot'
 if(/load|bag/i.test(t))return 'bag'
 if(/shop/i.test(t))return 'shop'
 if(/in|engine|drive|resume/i.test(t))return 'drive'
 }
 return 'walk'
 }
 for(const id of ['startShop','startDrive','audio','smallBin','bigBin','carView','roam','mapAction','route','hint','step','pay','more','back','bill']){
 const el=get(id)
 const reflect=()=>{
 const name=el.textContent.replace(/^[12](?=Take|Return)/,'').replace('↵','').trim()
 if(!name||name===el.title)return
 el.title=name;el.setAttribute('aria-label',name)
 el.dataset.mode=mode(id,name)
 el.classList.toggle('off',name==='Sound off')
 el.classList.toggle('returning',/^Return /.test(name))
 if(id==='step')el.dataset.info=name.match(/£[.\d]+/)?.[0]||''
 if(id==='route')el.dataset.info=name.match(/\d+ of \d+/)?.[0].replace(' of ','/')||''
 }
 reflect()
 new MutationObserver(reflect).observe(el,{subtree:true,childList:true,characterData:true})
 }
}
