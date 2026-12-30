require('fs').mkdirSync('../outputs',{recursive:true})
const fs=require('fs'),js=require('esbuild').buildSync({entryPoints:['shop.js'],loader:{'.glsl':'text','.png':'dataurl','.mp3':'binary','.glb':'binary'},bundle:true,minify:true,write:false,legalComments:'none'}).outputFiles[0].text
fs.writeFileSync('../outputs/Sainsburys.html',fs.readFileSync('page','utf8').replace('/*BUNDLE*/',()=>js.replace(/<\/script/gi,'<\\/script'))+'\n<!-- Three.js\n'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'\nWebXR generic-hand\n'+fs.readFileSync('HandLicense','utf8')+'-->')
