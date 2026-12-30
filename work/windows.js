import * as T from 'three'
import street from './surfaces/urban_street_03.jpg'
import cafe from './surfaces/comfy_cafe.jpg'
import decor from './surfaces/decor_shop.jpg'
import stores from './surfaces/gear_store.jpg'

export async function panoramas(){
 const loader=new T.TextureLoader()
 const [london,...rooms]=await Promise.all([street,cafe,decor,stores].map(async url=>{
  const t=await loader.loadAsync(url)
  t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=4
  return t
 }))
 const vertexShader=`
 varying vec3 world;
 varying vec3 axis;
 varying vec2 st;
 void main(){
  vec4 p=vec4(position,1.);
  vec3 n=normal;
  #ifdef USE_INSTANCING
   p=instanceMatrix*p;
   n=mat3(instanceMatrix)*n;
  #endif
  world=(modelMatrix*p).xyz;
  axis=normalize(mat3(modelMatrix)*n);
  st=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
 const common=`
 varying vec3 world;
 varying vec3 axis;
 varying vec2 st;
 uniform sampler2D london;
 vec2 sphere(vec3 ray,float yaw){
  vec3 d=normalize(ray);
  return vec2(.5+yaw+atan(d.x,d.z)/6.2831853,.5+asin(clamp(d.y,-1.,1.))/3.14159265);
 }
 float border(){
  vec2 edge=min(st,1.-st);
  return smoothstep(0.,.036,min(edge.x,edge.y));
 }
 `
 const reflection=new T.ShaderMaterial({
  vertexShader,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{london:{value:london},hall:{value:null}},
  fragmentShader:common+`
  uniform samplerCube hall;
  void main(){
   vec3 view=normalize(world-cameraPosition);
   vec3 normal=normalize(axis);
   vec3 r=reflect(view,normal);
   float glancing=pow(1.-abs(dot(view,normal)),3.);
   bool refrigerator=world.z < -1.;
   bool inside=refrigerator||cameraPosition.z<world.z;
   vec3 light;
   if(inside){
    vec3 local=vec3(world.x,world.y-1.65,world.z+11.);
    light=textureCube(hall,normalize(local+r*(refrigerator?13.:22.))).rgb;
   }else{
    vec3 projected=world-vec3(0.,1.7,0.)+r*20.;
    light=texture2D(london,sphere(projected,.195)).rgb;
    light*=1.-.65*smoothstep(.54,.68,r.y);
   }
   vec3 glass=vec3(.043,.088,.106)+light*vec3(.74,.86,.93);
   float opacity=inside?.135:.36;
   gl_FragColor=vec4(glass,opacity+.41*glancing+.19*(1.-border()));
   #include <colorspace_fragment>
  }`
 })
 const fronts=new Map()
 function windowFor(index){
  if(fronts.has(index))return fronts.get(index)
  const room=[1,2,0,1,2,2,0][index]
  const window=new T.ShaderMaterial({
   vertexShader,uniforms:{london:{value:london},shop:{value:rooms[room]},turn:{value:[.09,-.29,.17,-.21,.2,.06,-.08][index]}},
   fragmentShader:common+`
   uniform sampler2D shop;
   uniform float turn;
   void main(){
    vec3 v=normalize(world-cameraPosition);
    vec3 dir=vec3(dot(v,vec3(axis.z,0.,-axis.x)),v.y,-dot(v,axis));
    // Project the viewing ray from the window onto a virtual room behind it.
    vec3 origin=vec3((st.x-.5)*mix(5.38,7.6,abs(axis.x)),(st.y-.56)*2.42,-.12);
    vec3 probe=origin+dir*3.45;
    vec3 interior=texture2D(shop,sphere(probe,turn)).rgb;
    vec3 sky=texture2D(london,sphere(reflect(v,axis),-.08)).rgb;
    float fresnel=pow(1.-abs(dot(v,axis)),3.);
    vec3 color=mix(interior*vec3(.69,.63,.58),sky*vec3(.74,.87,.94),.19+.59*fresnel);
    gl_FragColor=vec4(color*(.52+.48*border()),1.);
    #include <colorspace_fragment>
   }`
  })
  fronts.set(index,window)
  return window
 }
 function capture(renderer,scene){
  const target=new T.WebGLCubeRenderTarget(384,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const camera=new T.CubeCamera(.1,39,target)
  camera.position.set(0,1.65,-11)
  // Static shop geometry only. No per-frame environment passes.
  const shadows=renderer.shadowMap.enabled
  reflection.visible=false;renderer.shadowMap.enabled=false
  try{camera.update(renderer,scene)}
  finally{reflection.visible=true;renderer.shadowMap.enabled=shadows}
  reflection.uniforms.hall.value=target.texture
 }
 return {reflection,windowFor,capture}
}
