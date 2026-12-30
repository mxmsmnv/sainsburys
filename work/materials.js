import * as T from 'three'
import tiles from './surfaces/terrazzo_tiles_diff_1k.jpg'
import rough from './surfaces/terrazzo_tiles_rough_1k.jpg'
import plaster from './surfaces/white_plaster_02_diff_1k.jpg'
import timber from './surfaces/wood_table_001_diff_1k.jpg'
import paving from './surfaces/smooth_concrete_floor_diff_1k.jpg'
import road from './surfaces/clean_asphalt_diff_1k.jpg'
import brick from './surfaces/brick_wall_001_diffuse_1k.jpg'
import ambient from './ambient.glsl'

// Sample the original JPEG values before applying the store's paint and finish.
export async function surfaces(){
 const loader=new T.TextureLoader()
 const [stone,grain,wall,wood,concrete,asphalt,masonry]=await Promise.all(
  [tiles,rough,plaster,timber,paving,road,brick].map(async src=>{
   const map=await loader.loadAsync(src)
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.anisotropy=4
   return map
  }))
 function finish(map,size,mean,strength,rotate=false){
  const mat=new T.MeshLambertMaterial({map})
  mat.onBeforeCompile=s=>{
   s.uniforms.surface={value:new T.Vector4(size,mean,strength,Number(rotate))}
   s.vertexShader='uniform vec4 surface;\n'+s.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    vec3 pt=(instanceMatrix*vec4(position,1.)).xyz;
    vec2 coord=abs(normal.y)>.5?pt.xz:abs(normal.x)>.5?pt.zy:pt.xy;
    vMapUv=mix(coord,coord.yx,surface.w)/surface.x;
   `)
   s.fragmentShader='uniform vec4 surface;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    vec3 tex=texture2D(map,vMapUv).rgb;
    float luma=dot(tex,vec3(.299,.587,.114));
    diffuseColor.rgb*=clamp(1.+(luma-surface.y)*surface.z,.24,1.85);
   `)
  }
  return mat
 }
 const lookup=new Map()
 const masonryMat=finish(masonry,3,.44,2.6)
 for(const c of [0xae6849,0xb08570,0xb37450,0xa96b55,0x9e624b,0xbb8974,0xb48063,0xbb8466,0xbb9375,0xb7977a,0xc39476])lookup.set(c,masonryMat)
 const apply=(m,...colors)=>colors.forEach(c=>lookup.set(c,m))
 apply(finish(asphalt,2.8,.27,3.9),0x55565a,0x777976)
 apply(finish(concrete,2.2,.254,2.7),0xc5bfb3,0xcac4b9,0xcac5bc,0xc1bdb4,0xb3ad9f)
 apply(finish(wood,1.7,.134,5.6,true),0xb97a49,0xc58958,0xb17244,0x87462a)
 apply(finish(wood,1.5,.134,5.2),0xad794d,0xbba779,0xdac9ad,0xc5a179,0x957456)
 apply(finish(wall,1.6,.533,.94),0xebe5d7,0xe8dfca,0xebe7e3,0xfaf9f3)
 apply(finish(wall,.65,.533,1.25),0x48474a,0x212326,0x303236,0x484848,0xc8c6c1)
 return {lookup,uniforms:{stone:{value:stone},grain:{value:grain}}}
}

// Screen-space contact shadows using the depth already rendered by the shop camera.
export function ambientPass(renderer,camera){
 const size=new T.Vector2()
 const target=new T.WebGLRenderTarget(1,1,{samples:2,depthTexture:new T.DepthTexture(1,1)})
 const uniforms={frame:{value:target.texture},depthMap:{value:target.depthTexture},
   invP:{value:camera.projectionMatrixInverse},screen:{value:size}}
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:ambient
 }))
 quad.frustumCulled=false
 const flat=new T.Camera()
 return (scene,view=camera)=>{
  uniforms.invP.value=view.projectionMatrixInverse
  renderer.getDrawingBufferSize(size)
  target.setSize(size.x,size.y)
  renderer.setRenderTarget(target)
  renderer.render(scene,view)
  renderer.setRenderTarget(null)
  renderer.render(quad,flat)
 }
}

import street from './surfaces/urban_street_01_1k.hdr'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'
let sky
export function roadSky(){
 if(sky)return sky
 const {data,width,height,type}=new RGBELoader().parse(street.buffer)
 const map=new T.DataTexture(data,width,height,T.RGBAFormat,type)
 map.minFilter=map.magFilter=T.LinearFilter
 map.flipY=true
 map.needsUpdate=true
 map.mapping=T.EquirectangularReflectionMapping
 sky=map;return sky
}
export function streetGlass(){
 const map=roadSky()
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{panorama:{value:map}},
  vertexShader:`
   varying vec3 point;
   void main(){
    vec4 pos=modelMatrix*instanceMatrix*vec4(position,1.);
    point=pos.xyz;
    gl_Position=projectionMatrix*viewMatrix*pos;
   }`,
  fragmentShader:`
   varying vec3 point;
   uniform sampler2D panorama;
   void main(){
    vec3 ray=normalize(point-cameraPosition);
    vec3 dir=reflect(ray,vec3(0.,0.,1.));
    vec2 uv=vec2(.5+atan(dir.x,dir.z)/6.283185,.5+asin(dir.y)/3.141593);
    vec3 hdr=texture2D(panorama,uv).rgb;
    float fresnel=pow(1.-abs(ray.z),3.);
    gl_FragColor=vec4(hdr/(hdr+.28),.21+.52*fresnel);
    #include <colorspace_fragment>
   }`
 })
}
