import * as T from 'three'
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import fs from 'node:fs'
globalThis.window={URL};globalThis.self=globalThis;T.TextureLoader.prototype.load=()=>new T.Texture()
globalThis.createImageBitmap=async()=>({})
const raw=file=>new Uint8Array(fs.readFileSync(file)).buffer
const f=new FBXLoader().parse(raw('eric/rp_eric_rigged_001_yup_t.fbx'),'')
const g=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(raw('shopper.glb'),'' )).scene
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {gzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
// Use the Y-up T-pose FBX and tex/ from Renderpeople Eric Rigged 001.
// Remap bind positions from centimetres to the gameplay skeleton's A-pose.
f.updateMatrixWorld(true);g.updateMatrixWorld(true)
const mesh=f.getObjectByProperty('isSkinnedMesh',true)
const target=g.getObjectByProperty('isSkinnedMesh',true).skeleton.bones
const geo=mergeVertices(mesh.geometry,.000001)
const {position,normal,uv,skinWeight,skinIndex}=geo.attributes
const point=o=>o.getWorldPosition(new T.Vector3())
const names={hip:'hips',root:'hips',spine_01:'spine',spine_02:'spine1',spine_03:'chest',lowerarm:'forearm',upperleg:'thigh',lowerleg:'calf',ball:'toe'}
const mapping=mesh.skeleton.bones.map(b=>{
 const side=b.name.match(/_[lr]$/)?.[0]||''
 const id=b.name.replace(/_twist|_[lr]$/g,'')
 const name=/^(eye|mouth|head|jaw)/.test(id)?'head':(names[id]||id.replace('foot_end','toe').replace('_end','_03'))+side.toUpperCase()
 const index=target.findIndex(o=>o.name===name)
 if(index<0)throw Error(name)
 // Keep each finger's original offset in the palm when lowering the arm.
 const link=id==='upperarm'?'upperarm':id==='lowerarm'?'forearm':/hand|thumb|index|middle|ring|pinky/.test(id)?'hand':null
 if(!link)return {index}
 const dest=n=>point(g.getObjectByName(n+side.toUpperCase()))
 const origin=point(f.getObjectByName((link==='forearm'?'lowerarm':link)+side)).multiplyScalar(.0095)
 const start=dest(link),end=dest(link==='upperarm'?'forearm':link==='forearm'?'hand':'middle_01')
 const axis=link==='hand'?point(f.getObjectByName('middle_01'+side)).multiplyScalar(.0095).sub(origin).normalize():new T.Vector3(side==='_l'?1:-1,0,0)
 const rotation=new T.Quaternion().setFromUnitVectors(axis,end.sub(start).normalize())
 return {index,rotation,origin,start}
})
const p=new T.Vector3(),n=p.clone(),out=p.clone(),norm=p.clone(),tmp=p.clone()
for(let i=0;i<position.count;i++){
 p.fromBufferAttribute(position,i).multiplyScalar(.0095);n.fromBufferAttribute(normal,i)
 out.setScalar(0);norm.setScalar(0)
 for(let j=0;j<4;j++){
 const k=i*4+j,w=skinWeight.array[k],{index,rotation,origin,start}=mapping[skinIndex.array[k]]
 skinIndex.array[k]=index
 if(!w)continue
 out.addScaledVector(rotation?tmp.copy(p).sub(origin).applyQuaternion(rotation).add(start):p,w)
 norm.addScaledVector(rotation?tmp.copy(n).applyQuaternion(rotation):n,w)
 }
 norm.normalize()
 position.setXYZ(i,...out);normal.setXYZ(i,...norm)
}
const chunks=[]
function push(array){const b=Buffer.from(array.buffer,array.byteOffset,array.byteLength);chunks.push(b,Buffer.alloc((-b.length)&3))}
function texture(kind,size){
 const dst='eric/'+kind+'.jpg'
 execFileSync('sips',['-Z',String(size),'-s','formatOptions','90','eric/tex/rp_eric_rigged_001_'+kind+'.jpg','--out',dst])
 return fs.readFileSync(dst)
}
const color=texture('dif',2048),detail=texture('norm',1024)
push(new Uint32Array([position.count,geo.index.count,color.length,detail.length]))
for(const attr of [position,normal,uv])push(attr.array)
push(Uint8Array.from(skinIndex.array));push(Uint8Array.from(skinWeight.array,w=>Math.round(w*255)))
push(Uint16Array.from(geo.index.array));push(color);push(detail)
fs.writeFileSync('eric/player.gz',gzipSync(Buffer.concat(chunks)))
console.log(position.count,geo.index.count)
