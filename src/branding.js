import * as T from 'three'
import svg from '../assets/s-logo.svg'

// The same outlines drive the 3D frontage, flat signs and printed artwork.
const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
const lettering = new Path2D(doc.querySelector('path').getAttribute('d'))
export function wordmark(ctx, x, y, width, ink = '#fff') {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(width / 306, width / 306)
  ctx.fillStyle = ink
  ctx.fill(lettering)
  ctx.restore()
}
export async function shopFonts(){
 // Local equivalents of the 400 / 500 / 700 faces in Luna's stylesheet.
 const names=[[400,'MaryAnn','Mary Ann Regular'],[500,'MaryAnn-Medium','Mary Ann Medium Regular'],[700,'MaryAnn-ExtraBold','Mary Ann ExtraBold Regular']]
 await Promise.all(names.map(async ([weight,postscript,full])=>{
 const font=new FontFace('MaryAnn','local("'+postscript+'"),local("'+full+'")',{weight:String(weight),display:'swap'})
 try{await font.load();document.fonts.add(font)}catch{/* Optional local face. */}
 }))
 await Promise.all(['Nunito', 'Mona Sans'].flatMap(family =>
   [400,700,900].map(weight => document.fonts.load(weight+' 24px '+family))))
}
let plate
export function badge(parent, x, y, z, width, angle = 0) {
  if (!plate) {
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 160
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#f06c00'
    ctx.fillRect(0, 0, 640, 160)
    wordmark(ctx, 40, 27, 560)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    plate = new T.Mesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({ map }))
  }
  const label = plate.clone()
  label.scale.set(width, width / 4, 1)
  label.position.set(x, y, z)
  label.rotation.x = angle
  parent.add(label)
}
