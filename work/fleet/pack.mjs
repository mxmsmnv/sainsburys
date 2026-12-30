// Run from work/ with the four original GLBs in carwork/. No originals ship.
import * as T from 'three'
import {mergeGeometries,mergeVertices,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {gzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import {read,bounds} from './read.mjs'
global.FileReader=class{
 async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
}
const sources=JSON.parse(fs.readFileSync('fleet/sources.json'))
const v=(...a)=>new T.Vector3(...a)
const textures=new Map()
const root=new T.Group()
function bmw(i,c){
 if(i<36&&![1,8].includes(i)||i>=110&&i<=119||i>=141&&i<=150||[75,89,90,91,92].includes(i))return
 if(i>=151)return ['disc','caliper','chrome','steel','rubber'][(i-151)%5]
 if([47,58,59,65,72,121,140].includes(i))return 'window'
 if(i===123)return 'lens'
 if([49,100,106].includes(i))return 'tail'
 if([99,105,107,124,125,126,127,128,129,130,131].includes(i))return 'light'
 if([37,40,43,50,74,80,96,101,137].includes(i))return 'chrome'
 if(i===104)return 'indicator'
 if(c==='dedede')return 'paint'
 if(c==='f2e0bb')return 'trim'
 return 'dark'
}
function ford(m){
 if(m==='body1')return 'paint'
 if(/window1|black_glass/.test(m))return 'privacy'
 if(/detail_glass_red|tail_light/.test(m))return 'tail'
 if(/glass/.test(m))return 'lens'
 if(/rim1|chrome|metal|reflect|emblem/.test(m))return 'chrome'
 if(/light/.test(m))return 'light'
 if(/tire|rubber/.test(m))return 'rubber'
 return 'dark'
}
for(const [name,source] of Object.entries(sources)){
 const file='carwork/'+name+'.glb'
 if(!fs.existsSync(file))execFileSync('curl',['-fsSL','--max-time','45',source.url,'-o',file])
 const input=fs.readFileSync(file)
 if(createHash('sha256').update(input).digest('hex')!==source.sha256)throw Error(name)
 const size=input.readUInt32LE(12),data=JSON.parse(input.subarray(20,20+size).toString())
 const scene=await read(name)
 const box=bounds(scene),center=box.getCenter(v()),span=box.getSize(v())
 const scale={bmw:[.0277,.0254,.0267],ford:[2.01/span.x,1.48/span.y,4.3/span.z],mini:[1.92/span.x,1.43/span.y,3.79/span.z],audi:[2.02/span.x,1.59/span.y,4.44/span.z]}[name]
 const matrix=new T.Matrix4().makeScale(...scale).multiply(new T.Matrix4().makeRotationY(name==='bmw'?-Math.PI/2:name==='audi'?Math.PI:0)).multiply(new T.Matrix4().makeTranslation(-center.x,-box.min.y,-center.z))
 let index=0
 const buckets=new Map()
 scene.traverse(o=>{
  if(!o.isMesh)return
  const i=index++,m=o.material.name
  let part='body',style
  if(name==='bmw'){
   style=bmw(i,o.material.color.getHexString())
   if(!style)return
   if(i>=151)part='wheel'+Math.floor((i-151)/5)
   else if(i>=66&&i<=74)part='door'
   else if(i>=45&&i<=52||i>=98&&i<=101)part='hatch'
  }else if(name==='ford')style=ford(m)
  else{
   const id=data.materials.findIndex(a=>a.name===m)
   if(id<0)throw Error(m)
   style=name+id
   if(!textures.has(style)){
    const idx=data.materials[id].pbrMetallicRoughness.baseColorTexture.index
    const img=data.images[data.textures[idx].source],b=data.bufferViews[img.bufferView]
    const start=28+size+(b.byteOffset||0),src='carwork/'+style
    fs.writeFileSync(src+'.bin',input.subarray(start,start+b.byteLength))
    execFileSync('sips',['-Z',id===0||id===2?'1024':'512','-s','format','jpeg','-s','formatOptions','89',src+'.bin','--out',src+'.jpg'])
    textures.set(style,fs.readFileSync(src+'.jpg'))
   }
  }
  const g=o.geometry.clone()
  for(const key of Object.keys(g.attributes))if(!['position','normal'].includes(key)&&!(key==='uv'&&textures.has(style)))g.deleteAttribute(key)
  const transform=matrix.clone().multiply(o.matrixWorld)
  g.applyMatrix4(transform)
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  if(transform.determinant()<0){
   const a=g.index.array
   for(let j=0;j<a.length;j+=3)[a[j],a[j+2]]=[a[j+2],a[j]]
  }
  if(!g.attributes.normal)g.computeVertexNormals()
  // The original static body includes the number-plate recess. Attach that
  // island and its chrome strip to the moving tailgate, leaving the bumper.
  if(name==='bmw'&&(i===76||i===80)){
   const fixed=[],moving=[]
   for(let j=0;j<g.index.count;j+=3){
    const tri=Array.from(g.index.array.subarray(j,j+3))
    const center=tri.reduce((p,k)=>p.add(v().fromBufferAttribute(g.attributes.position,k)),v()).divideScalar(3)
    const onHatch=center.z>2.2&&Math.abs(center.x)<.57&&center.y>.756&&center.y<1.105
    ;(onHatch?moving:fixed).push(...tri)
   }
   const key='bmw_hatch_'+style
   if(!buckets.has(key))buckets.set(key,[])
   buckets.get(key).push(g.clone().setIndex(moving))
   g.setIndex(fixed)
  }
  const key=name+'_'+part+'_'+style
  if(!buckets.has(key))buckets.set(key,[])
  buckets.get(key).push(g)
 })
 for(const [key,parts] of buckets){
  let joined=mergeGeometries(parts)
  if(key.endsWith('_paint'))joined=toCreasedNormals(joined,Math.PI/5)
  const g=mergeVertices(joined,.00001)
  const material=new T.MeshStandardMaterial()
  material.name=key.split('_')[2]
  const mesh=new T.Mesh(g,material);mesh.name=key
  root.add(mesh)
 }
 console.log(name,buckets.size)
}
const glb=Buffer.from(await new GLTFExporter().parseAsync(root,{binary:true}))
const length=glb.readUInt32LE(12),json=JSON.parse(glb.subarray(20,20+length))
json.asset.extras=sources
let binary=glb.subarray(length+28)
json.textures=[];json.images=[]
for(const [name,jpg] of textures){
 const bufferView=json.bufferViews.push({buffer:0,byteOffset:binary.length,byteLength:jpg.length})-1
 binary=Buffer.concat([binary,jpg,Buffer.alloc((4-jpg.length%4)%4)])
 const image=json.images.push({bufferView,mimeType:'image/jpeg'})-1
 const index=json.textures.push({source:image})-1
 json.materials.find(m=>m.name===name).pbrMetallicRoughness.baseColorTexture={index}
}
json.buffers[0].byteLength=binary.length
let header=Buffer.from(JSON.stringify(json))
header=Buffer.concat([header,Buffer.alloc((4-header.length%4)%4,32)])
const int=x=>{const v=Buffer.alloc(4);v.writeUInt32LE(x);return v}
fs.writeFileSync('fleet/cars.glb.gz',gzipSync(Buffer.concat([glb.subarray(0,8),int(28+header.length+binary.length),int(header.length),Buffer.from('JSON'),header,int(binary.length),Buffer.from('BIN\0'),binary]),{level:9}))
