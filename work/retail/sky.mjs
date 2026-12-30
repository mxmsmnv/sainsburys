import * as T from 'three'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'
import jpeg from 'jpeg-js'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'

const {sources}=JSON.parse(fs.readFileSync('retail/sky.json','utf8'))
fs.mkdirSync('skywork',{recursive:true})
for(const [name,source] of Object.entries(sources)){
 const file='skywork/'+name+'.hdr'
 const output='surfaces/'+name+'.jpg'
 if(fs.existsSync(output)&&createHash('sha256').update(fs.readFileSync(output)).digest('hex')===source.jpegSHA256) continue
 if(!fs.existsSync(file)){
  execFileSync('curl',['-fsSL','--max-time','40',source.url,'-o',file+'.tmp'])
  fs.renameSync(file+'.tmp',file)
 }
 const input=fs.readFileSync(file)
 if(createHash('md5').update(input).digest('hex')!==source.md5) throw Error(file)
 const {data,width:w,height:h}=new RGBELoader().setDataType(T.FloatType).parse(new Uint8Array(input).buffer)
 // Retain only the sky above the horizon and normalise its exposure.
 const count=w*h/2
 let sum=0
 for(let i=0;i<count;i++) sum+=Math.log(data[i*4+1]+1e-12)
 const mean=Math.exp(sum/count)
 const pixels=Buffer.alloc(count*4)
 for(let i=0;i<pixels.length;i++){
  const v=data[i]/mean
  pixels[i]=i%4===3?255:Math.round(255*Math.pow(v/(v+1.55),1/2.2))
 }
 const jpg=jpeg.encode({data:pixels,width:w,height:h/2},94).data
 if(createHash('sha256').update(jpg).digest('hex')!==source.jpegSHA256) throw Error(output)
 fs.writeFileSync(output,jpg)
}
