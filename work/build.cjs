require('fs').mkdirSync('../outputs',{recursive:true})
const fs=require('fs')
const eric=fs.existsSync('eric/player.gz')&&!process.env.DEFAULT_PLAYER
const js=require('esbuild').buildSync({entryPoints:['shop.js'],define:{ERIC_PLAYER:String(eric)},loader:{'.gz':'binary','.svg':'text','.hdr':'binary','.jpg':'dataurl','.glsl':'text','.png':'dataurl','.mp3':'binary','.glb':'binary'},bundle:true,minify:true,write:false,legalComments:'none'}).outputFiles[0].text
const mark=fs.readFileSync('s-logo.svg','utf8').split('<svg')[1].replace('width="306" height="58"','viewBox="0 0 306 58"').replace('#f47320','currentColor')
const font=fs.readFileSync('Nunito.ttf','base64')
fs.writeFileSync('../outputs/Sainsburys.html',fs.readFileSync('page','utf8').replace('/*DISTRICT*/',fs.readFileSync('district.css','utf8')).replace('/*OPENING*/',fs.readFileSync('opening.css','utf8').replace('ARRIVAL_IMAGE',fs.readFileSync('arrival.jpg','base64'))).replace('/*LUNA*/',fs.readFileSync('luna.css','utf8')).replace('/*TILL*/',fs.readFileSync('till.css','utf8')).replace('/*ICONS*/',()=>require('./icons.cjs')).replace('NUNITO_FONT',font).replace('<!--MARK-->', '<svg role="img" aria-label="Sainsbury’s" '+mark).replace('/*BUNDLE*/',()=>js.replace(/<\/script/gi,'<\\/script'))+'\n<!-- Three.js\n'+fs.readFileSync('node_modules/three/LICENSE','utf8')+(eric?'\nEric Rigged 001 © Renderpeople, integrated for in-game use only.':'')+'\nCasual Walker, Hiker, Dog Walker and Cyclist v1 by tevy, CC0 1.0 https://tevy.dev/models\nMeshoptimizer\n'+fs.readFileSync('MeshoptLicense','utf8')+'\nWebXR generic-hand\n'+fs.readFileSync('HandLicense','utf8')+'\nTreeGen Studio\n'+fs.readFileSync('TreeLicense','utf8')+'\nNunito\n'+fs.readFileSync('NunitoLicense','utf8')+ '\n'+fs.readFileSync('node_modules/remixicon/License','utf8')+'-->')

// Publish the same self-contained game at the root of GitHub Pages.
fs.mkdirSync('../docs',{recursive:true})
fs.copyFileSync('../outputs/Sainsburys.html','../docs/index.html')
fs.writeFileSync('../docs/.nojekyll','')
