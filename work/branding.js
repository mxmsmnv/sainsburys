import * as T from 'three'
import svg from './s-logo.svg'

// The same outlines drive the 3D frontage, flat signs and printed artwork.
const doc=new DOMParser().parseFromString(svg,'image/svg+xml')
const lettering=new Path2D(doc.querySelector('path').getAttribute('d'))
export function wordmark(ctx,x,y,width,ink='#fff'){
 ctx.save()
 ctx.translate(x,y);ctx.scale(width/306,width/306)
 ctx.fillStyle=ink;ctx.fill(lettering);ctx.restore()
}
export function shopFonts(){
 return Promise.all([400,700,900].map(weight=>document.fonts.load(weight+' 24px Nunito')))
}
let plate
export function badge(parent,x,y,z,width,angle=0){
 if(!plate){
 const canvas=document.createElement('canvas')
 canvas.width=640;canvas.height=160
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#f06c00';ctx.fillRect(0,0,640,160)
 wordmark(ctx,40,27,560)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 plate=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map}))
 }
 const label=plate.clone()
 label.scale.set(width,width/4,1);label.position.set(x,y,z);label.rotation.x=angle
 parent.add(label)
}
