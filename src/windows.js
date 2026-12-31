import { loadBakeryCase } from './bakeryCase.js'
import { mobileMap, mobile } from './mobile.js'
import * as T from 'three'
import { skyShader, skyUniforms } from './sky.js'
import { sashWindows } from './sash.js'
import timber from '../assets/surfaces/wood_table_001_diff_1k.webp'
import street from '../assets/surfaces/urban_street_03.webp'
import decor from '../assets/surfaces/decor_shop.webp'

export async function panoramas() {
  const loader = new T.TextureLoader()
  const [bakeryCase, london, panorama] = await Promise.all([
    loadBakeryCase(),
    ...[street, decor].map(async (url) => {
      const t = mobileMap(await loader.loadAsync(url), 768)
      t.colorSpace = T.SRGBColorSpace
      t.wrapS = T.RepeatWrapping
      t.anisotropy = 4
      return t
    }),
  ])
  // Soft shadows from nearby people are separate from the cached sun map.
  const people = Array.from({ length: 5 }, () => new T.Vector3())
  const count = { value: 0 }
  function update(player, moving) {
    let n = 0
    const add = (x, z, h) => {
      const atEntrance = Math.abs(z) < 2.6 && Math.abs(x) < 10
      const atCase = z < -5 && Math.abs(x) > 7.9
      if (n >= people.length || !(atEntrance || atCase)) return
      people[n++].set(x, z, h)
    }
    add(player.x, player.z, 1.76)
    for (const b of moving) if (b.r !== 0.266) add(b.x, b.z, b.r < 0.25 ? 1.22 : 1.73)
    count.value = n
  }
  const vertexShader = `
 #include <shadowmap_pars_vertex>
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
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
   vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*vec4(world+axis*.018,1.);
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
  const common =
    skyShader +
    `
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
  const reflection = new T.ShaderMaterial({
    lights: true,
    vertexShader,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    uniforms: {
      ...T.UniformsUtils.clone(T.UniformsLib.lights),
      ...skyUniforms,
      london: { value: london },
      hall: { value: mobile ? panorama : null },
      people: { value: people },
      personCount: count,
    },
    fragmentShader:
      common +
      `
  #include <common>
  #include <packing>
  #include <shadowmap_pars_fragment>
  uniform ${mobile ? 'sampler2D' : 'samplerCube'} hall;
  uniform vec3 people[5];
  uniform int personCount;
  float sunShade(){
   #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    DirectionalLightShadow sun=directionalLightShadows[0];
    return 1.-getShadow(directionalShadowMap[0],sun.shadowMapSize,sun.shadowIntensity,sun.shadowBias,sun.shadowRadius,vDirectionalShadowCoord[0]);
   #else
    return 0.;
   #endif
  }
  float nearbyShade(bool cold){
   float shade=0.;
   for(int i=0;i<5;i++){
    if(i>=personCount)break;
    vec2 delta=world.xz-people[i].xy;
    float gap=abs(cold?delta.x:delta.y);
    if(gap>2.55)continue;
    float x=(cold?delta.y:delta.x)-.14*gap;
    float h=people[i].z-.14*gap;
    float blur=.055+.18*gap;
    float head=length(vec2(x,world.y-h+.155))-.155;
    float torso=max(abs(x)-.242,world.y-h+.33);
    float edge=min(head,torso);
    shade=max(shade,(1.-smoothstep(-blur,blur,edge))*(1.-smoothstep(.24,2.55,gap)));
   }
   return shade;
  }
  float glazingShade(bool cold,bool inside){
   // Pane space follows sliding doors. Shelf lips and transoms stay in building space.
   vec2 edge=min(st,1.-st);
   float jamb=1.-smoothstep(.0,.065,edge.x);
   float sill=1.-smoothstep(.0,.048,edge.y);
   float top=smoothstep(.814,1.,st.y);
   float frame=max(.45*jamb,.34*sill)+.2*top;
   if(cold){
    vec2 handle=abs(st-vec2(.066,.473))-vec2(.015,.19);
    float grip=1.-smoothstep(.0,.034,length(max(handle,0.)));
    float lip=abs(fract((world.y-.23)/.395+.5)-.5)*.395;
    float rails=(1.-smoothstep(.004,.058,lip))*step(world.y,1.89);
    return frame+.42*grip+.17*rails+.23*nearbyShade(true);
   }
   float bar=1.-smoothstep(.018,.135,abs(world.y-.981));
   float lintel=1.-smoothstep(.012,.19,abs(world.y-3.057));
   float canopy=smoothstep(1.98,3.66,world.y+.11*world.x);
   float sun=sunShade();
   return frame+.22*bar+.24*lintel+.27*nearbyShade(false)
    +(inside?.075:.17)*sun+(inside?.10:.21)*canopy;
  }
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
    vec3 reflected=normalize(local+r*(refrigerator?13.:22.));
    light=${mobile ? 'texture2D(hall,sphere(reflected,.11))' : 'textureCube(hall,reflected)'}.rgb;
   }else{
    vec3 projected=world-vec3(0.,1.7,0.)+r*20.;
    light=texture2D(london,sphere(projected,.195)).rgb;
    light*=.16+.84*climate.x;
    if(r.y>.07) light=mix(light,skyAt(r),smoothstep(.07,.32,r.y));
   }
   vec3 glass=vec3(.043,.088,.106)+light*vec3(.74,.86,.93);
   float opacity=(refrigerator?.118:inside?.17:.315)+.39*glancing;
   float shade=clamp(glazingShade(refrigerator,inside),0.,.86);
   // Combine the reflected image and shaded transmission in one transparent pass.
   float alpha=opacity+(1.-opacity)*shade;
   vec3 tint=refrigerator?vec3(.005,.013,.022):vec3(.006,.014,.019);
   gl_FragColor=vec4(mix(tint,glass,opacity*(1.-shade)/alpha),alpha);
   #include <colorspace_fragment>
  }`,
  })
  function capture(renderer, scene) {
    // Use the already decoded shop panorama on phones. A cube capture
    // would compile and upload the entire interior before the first frame.
    if (mobile) return
    const target = new T.WebGLCubeRenderTarget(384, {
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    })
    const camera = new T.CubeCamera(0.1, 39, target)
    camera.position.set(0, 1.65, -11)
    // Static shop geometry only. No per-frame environment passes.
    // Keep shadows on: materials first compiled without them would never cast or receive any.
    const { autoUpdate } = renderer.shadowMap
    reflection.visible = false
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = true
    try {
      camera.update(renderer, scene)
    } finally {
      reflection.visible = true
      renderer.shadowMap.autoUpdate = autoUpdate
    }
    reflection.uniforms.hall.value = target.texture
  }
  const displayGlass = new T.ShaderMaterial({
    vertexShader,
    transparent: true,
    depthWrite: false,
    uniforms: { ...skyUniforms, london: { value: london } },
    fragmentShader:
      common +
      `
      void main(){
        vec3 view=normalize(world-cameraPosition);
        vec3 ray=reflect(view,axis);
        float edge=pow(1.-clamp(abs(dot(view,axis)),0.,1.),3.);
        vec3 light=texture2D(london,sphere(ray,-.08)).rgb*(.2+.8*climate.x);
        gl_FragColor=vec4(light*vec3(.82,.92,1.),.15+.43*edge);
        #include <colorspace_fragment>
      }`,
  })
  const oak = await loader.loadAsync(timber)
  oak.colorSpace = T.SRGBColorSpace
  oak.wrapS = oak.wrapT = T.RepeatWrapping
  return { oak, sash: sashWindows(london), reflection, capture, update, displayGlass, bakeryCase }
}
