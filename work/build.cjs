require('fs').mkdirSync('../outputs',{recursive:true})
const fs=require('fs'),js=require('esbuild').buildSync({entryPoints:['shop.js'],loader:{'.gz':'binary','.svg':'text','.hdr':'binary','.jpg':'dataurl','.glsl':'text','.png':'dataurl','.mp3':'binary','.glb':'binary'},bundle:true,minify:true,write:false,legalComments:'none'}).outputFiles[0].text
fs.writeFileSync('../outputs/Sainsburys.html',fs.readFileSync('page','utf8').replace('/*DISTRICT*/',fs.readFileSync('district.css','utf8')).replace('/*OPENING*/',fs.readFileSync('opening.css','utf8').replace('ARRIVAL_IMAGE',fs.readFileSync('arrival.jpg','base64'))).replace('/*BUNDLE*/',()=>js.replace(/<\/script/gi,'<\\/script'))+'\n<!-- Three.js\n'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'\nWebXR generic-hand\n'+fs.readFileSync('HandLicense','utf8')+'\nTreeGen Studio\n'+fs.readFileSync('TreeLicense','utf8')+'-->')

// Publish the same self-contained game at the root of GitHub Pages.
fs.mkdirSync('../docs',{recursive:true})
fs.copyFileSync('../outputs/Sainsburys.html','../docs/index.html')
fs.writeFileSync('../docs/.nojekyll','')
