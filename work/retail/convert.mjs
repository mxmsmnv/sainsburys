import * as T from 'three'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'
import jpeg from 'jpeg-js'
import fs from 'node:fs'
for(const key of ['urban_street_03','gear_store','decor_shop','comfy_cafe']){
 const {data,width,height}=new RGBELoader().setDataType(T.FloatType).parse(new Uint8Array(fs.readFileSync('pano/'+key+'.hdr')).buffer)
 const rgba=Buffer.alloc(width*height*4)
 let sum=0
 for(let j=0;j<data.length;j+=4)sum+=Math.log(.0001+data[j+1])
 const exposure=.21/Math.exp(sum/(width*height))
 for(let j=0;j<data.length;j++){
  const x=data[j]*exposure
  rgba[j]=j%4===3?255:Math.round(255*Math.pow(Math.min(1,x*(2.51*x+.03)/(x*(2.43*x+.59)+.14)),1/2.2))
 }
 fs.writeFileSync('surfaces/'+key+'.jpg',jpeg.encode({data:rgba,width,height},92).data)
}
