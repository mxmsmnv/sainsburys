// Optional regeneration: unpack the MIT TreeGen Studio 2.33.0 release
// threejs-tree-gen-2.33.0.tgz in work/grove/ before running this script.
import {ThreeJSTreeGen,createMeshLOD} from './grove/package/src/index.js'
import {gzipSync} from 'node:zlib'
import {writeFileSync} from 'node:fs'
const data=[]
function append(a){data.push(Buffer.from(a.buffer,a.byteOffset,a.byteLength))}
for(const [species,seed,branches,leaf] of [['English Oak',334,17,'#668934'],['Silver Birch',134,20,'#86a842'],['English Oak',82,13,'#486d29']]){
 const tree=new ThreeJSTreeGen({species,seed,height:8,branches,density:1.17,branchCards:'crossed',resolution:256,leafSize:.24,leaf})
 const model=createMeshLOD(tree,.45)
 for(const m of model.children){
 const g=m.geometry,a=g.attributes,im=m.material.map.image
 g.computeBoundingBox()
 console.log(species,m.name,a.position.count,g.index.count/3,im.width,im.height,g.boundingBox.max.y)
 append(new Uint32Array([a.position.count,g.index.count,im.width,im.height]))
 append(im.data)
 append(Int16Array.from(a.position.array,f=>Math.round(f*1700)))
 append(Int16Array.from(a.uv.array,f=>Math.round(f*(m.name==='leaf'?30000:800))))
 append(Uint16Array.from(g.index.array))
 append(Int8Array.from(a.normal.array,f=>Math.round(127*f)))
 append(Uint8Array.from(a.color.array,f=>Math.min(255,Math.round(210*f))))
 }
}
writeFileSync('trees.gz',gzipSync(Buffer.concat(data),{level:9}))
