// Only ship the glyphs used in the game. The CSS masks inherit button colours.
const fs=require('fs'),root='node_modules/remixicon/icons'
const files=new Map()
for(const group of fs.readdirSync(root)){
 const dir=root+'/'+group
 if(fs.statSync(dir).isDirectory())for(const file of fs.readdirSync(dir))files.set(file.slice(0,-4),dir+'/'+file)
}
const custom={
 'boot-open':'M3 13h18v6H3zM5 13l2-5h10l2 5M4 6l2-3h12l2 3M5 16h2m10 0h2M5 19v2m14-2v2',
 'pedal':'M8 3h8l2 18H6L8 3ZM10 7h4m-4 4h4m-5 4h6'
}
const names={
 '#sayHello':'chat-smile-2','#leaveLocal':'close','#askLocal':'message-2',
 '[data-weather="auto"]':'cloud-windy','[data-weather="dry"]':'sun','[data-weather="rain"],#timeButton[data-weather="rain"]':'rainy','[data-weather="snow"],#timeButton[data-weather="snow"]':'snowy',
 '#timeButton:not([data-weather]),[data-time="1"],[data-season="1"]':'sun','#timeButton[data-night=true]:not([data-weather]),[data-time="3"]':'moon-clear',
 '#timeClose,#closeReceipt':'close','[data-season="0"]':'flower','[data-season="2"]':'leaf','[data-season="3"]':'snowflake',
 '[data-time="0"]':'sun-foggy','[data-time="2"]':'sun-cloudy',
 '#hint.service':'customer-service-2','.exitDesk,#priceCheck button':'close','.findItem':'search','.takeBack':'arrow-go-back','.previous':'arrow-left','.findTill':'barcode-box','.showWay':'map-pin-2',
 '#helpButton':'gamepad','#helpClose':'close','#resume':'play','#shortcuts .look':'mouse','#bindings .move':'walk','#bindings .shop':'shopping-basket-2','#bindings .drive':'steering-2',
 '#aboutButton':'information','#aboutPin':'map-pin-2','#aboutCode':'github','#aboutClose':'close',
 '#about .outbound':'arrow-right-up',
 '#phaseScan,#tillTouch[data-mode=scan]':'barcode-box','#phasePay,#tillTouch[data-mode=pay]':'bank-card',
 '#phasePack,#tillTouch[data-mode=bag]':'shopping-bag-3','#phaseReceipt,#tillTouch[data-mode=receipt]':'receipt',
 '#receipt .approved':'checkbox-circle','#tillTouch[data-mode=take]':'hand-heart',
 '#hint.atTill':'barcode-box',
 '.look':'drag-move-2','.view':'camera-switch','.run':'run','.grab':'hand-heart','.goods':'shopping-basket-2',
 '#step[data-mode=scan]':'barcode-box',
 '#task[data-mode=shop]':'store-2','#task[data-mode=boot]':'boot-open','#task[data-mode=drive]':'home-4','#task[data-mode=free]':'steering-2','#task[data-mode=done]':'checkbox-circle',
 '#startShop':'shopping-basket-2','#startDrive,#roam':'steering-2',
 '#bag,#smallBin,#bagTitle':'shopping-basket-2',
 'body.cart #bag,body.cart #bagTitle,#bigBin':'shopping-cart-2',
 '#closeBag,#cancelBin':'close','.row button':'subtract','#pay':'bank-card',
 '#audio':'volume-up','#audio.off':'volume-mute','#hint':'hand-heart',
 '#mapSize span:first-child':'map-2','#mapKey':'expand-diagonal',
 '#mapSize[aria-expanded=true] #mapKey':'collapse-diagonal','#mapAction':'map-pin-2',
 '#mapAction.stop':'stop-circle','#bill':'receipt','#carView,#switchView':'camera-switch',
 '#back':'logout-box-r','#more':'shopping-bag-3','#step':'barcode-box',
 '#step[data-mode=pay]':'bank-card','#step[data-mode=bag]':'shopping-bag-3','#step[data-mode=receipt]':'receipt',
 '#route':'walk','#route[data-mode=boot]':'boot-open','#route[data-mode=bag]':'shopping-bag-3',
 '#route[data-mode=drive]':'steering-2','#route[data-mode=stop]':'stop-circle','#route[data-mode=shop]':'store-2',
 '#left':'arrow-left','#right':'arrow-right','#reverse':'arrow-go-back','#gas':'pedal','#brake':'stop-circle',
 '#streetKeys b:first-child':'walk','#keys kbd:first-of-type':'map-2','#task b':'map-pin-2',
 '#startShop:enabled kbd':'corner-down-left'
}
let css=fs.readFileSync('icons.css','utf8')
const used=new Set()
for(const [selectors,name] of Object.entries(names)){
 if(!used.has(name)){
 const path=files.get(name+'-line')
 if(!custom[name]&&!path)throw Error(name)
 const svg=custom[name]?'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="black" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" fill="none"><path d="'+custom[name]+'"/></svg>':fs.readFileSync(path,'utf8')
 css+=':root{--ri-'+name+':url("data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64')+'")}\n'
 used.add(name)
 }
 css+=selectors.split(',').map(s=>s+'::before').join(',')+'{content:"";display:inline-block;flex:none;vertical-align:-.2em;width:var(--size,1.22em);height:var(--size,1.22em);margin-right:var(--gap,.38em);background:currentColor;mask:var(--ri-'+name+') center/contain no-repeat}\n'
}
module.exports=css
