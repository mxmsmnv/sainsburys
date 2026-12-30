// Offline preparation for tevy Casual Walker v1, CC0.
// curl -fsSL https://tevy.dev/models/casual-walker/v1/lod0.glb -o walker.glb
// node prepareWalker.cjs
const fs=require('node:fs'),jpeg=require('jpeg-js'),crypto=require('node:crypto')
const base='node_modules/three/examples/jsm/libs/basis/basis_transcoder.'
// Download https://tevy.dev/models/<name>/v1/lod1.glb to people/<name>.glb
// and run node prepareWalker.cjs <name> for each additional CC0 pedestrian.
const hashes={
 cyclist:'004d368ae5c3933b77eb159f338b1023cac50eebdffc0f94ef449b940c00b3bb',
 hiker:'bbf5f07bf23991a967cd29ef6c692d852047f1fc0d6860f689108e8e485b2f6e',
 'dog-walker':'a5408cf77434f9a74b112bc4924f07e1f86191edfac7f11eb4bb29b7d28b0ef4'
}
const name=process.argv[2]
if(name&&!Object.hasOwn(hashes,name))throw Error('Unknown model')
const bytes=fs.readFileSync(name?'people/'+name+'.glb':'walker.glb')
if(crypto.createHash('sha256').update(bytes).digest('hex')!==(hashes[name]||'60f7fec2c35fc46b848d99da4c67f43213eea6d8464aa05ac683ffacf2a576d7'))throw Error('Unexpected model version')
const headerEnd=20+bytes.readUInt32LE(12)
const g=JSON.parse(bytes.subarray(20,headerEnd)),data=bytes.subarray(headerEnd+8)
const parts=[]
function align(b,pad=0){return Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,pad)])}
function u32(n){const b=Buffer.alloc(4);b.writeUInt32LE(n);return b}
async function build(){
 const BASIS=new Function('require','__dirname',fs.readFileSync(base+'js','utf8')+'\nreturn BASIS')(require,__dirname)
 const engine=await BASIS({wasmBinary:fs.readFileSync(base+'wasm')})
 engine.initializeBasis()
 let old=0,offset=0
 for(const image of g.images){
 const view=g.bufferViews[image.bufferView]
 const k=new engine.KTX2File(data.subarray(view.byteOffset,view.byteOffset+view.byteLength))
 const width=k.getWidth(),height=k.getHeight(),raw=Buffer.alloc(width*height*4)
 if(!k.startTranscoding()||!k.transcodeImage(raw,0,0,0,13,0,-1,-1))throw Error(image.name)
 k.close();k.delete()
 const jpg=jpeg.encode({width,height,data:raw},92).data
 old=view.byteOffset+view.byteLength
 view.byteOffset=offset;view.byteLength=jpg.length;image.mimeType='image/jpeg'
 parts.push(align(jpg));offset+=parts.at(-1).length
 }
 old=Math.ceil(old/4)*4
 for(const v of g.bufferViews.slice(g.images.length)){
 const source=v.extensions?.EXT_meshopt_compression||v
 if(source.buffer===0)source.byteOffset+=offset-old
 }
 parts.push(data.subarray(old))
 for(const t of g.textures){t.source=t.extensions.KHR_texture_basisu.source;delete t.extensions}
 for(const key of ['extensionsUsed','extensionsRequired'])g[key]=g[key].filter(s=>s!=='KHR_texture_basisu')
 const chunk=Buffer.concat(parts);g.buffers[0].byteLength=chunk.length
 const json=align(Buffer.from(JSON.stringify(g)),32)
 fs.writeFileSync(name?name+'.glb':'shopper.glb',Buffer.concat([bytes.subarray(0,8),u32(chunk.length+json.length+28),u32(json.length),Buffer.from('JSON'),json,u32(chunk.length),Buffer.from('BIN\0'),chunk]))
}
build().catch(e=>{console.error(e);process.exitCode=1})
