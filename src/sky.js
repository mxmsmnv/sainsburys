import { mobileMap } from './mobile.js'
import * as T from 'three'
import { climate, skyLight, weather } from './seasons.js'
import skyDay from '../assets/surfaces/kloppenheim_03_puresky.webp'
import skyGrey from '../assets/surfaces/kloofendal_overcast_puresky.webp'
import skyRise from '../assets/surfaces/qwantani_dawn_puresky.webp'
import skySet from '../assets/surfaces/belfast_sunset_puresky.webp'
import skyNight from '../assets/surfaces/qwantani_night_puresky.webp'

export const cloudTime = { value: 0 }
export const skyUniforms = { climate, skyLight, weather, cloudTime }
export async function loadSky() {
  const loader = new T.TextureLoader()
  await Promise.all(
    Object.entries({ skyDay, skyGrey, skyRise, skySet, skyNight }).map(async ([key, url]) => {
      const map = mobileMap(await loader.loadAsync(url), 1024)
      map.colorSpace = T.SRGBColorSpace
      map.wrapS = T.RepeatWrapping
      skyUniforms[key] = { value: map }
    }),
  )
}

// Both the dome and glazing sample the same upper hemisphere in world space.
export const skyShader = `
uniform sampler2D skyDay,skyGrey,skyRise,skySet,skyNight;
uniform vec4 climate;
uniform vec3 skyLight,weather;
uniform float cloudTime;
vec3 skyAt(vec3 v){
 float longitude=atan(v.z,v.x)/6.2831853;
 float elevation=asin(clamp(v.y,0.,1.))*.63661977;
 float horizon=1.-smoothstep(0.,.55,v.y);
 vec2 uv=vec2(longitude+.85-.17*skyLight.x+cloudTime*.00037,elevation);
 vec3 color=vec3(0.);
 // Explicit LOD avoids a blurred stripe where longitude wraps.
 if(climate.x>0.){
  vec3 day=textureLod(skyDay,uv,0.).rgb*vec3(.87,1.,1.12);
  float cover=climate.z>.5?.84:climate.w>1.5?.25:climate.w<.5?.1:0.;
  if(cover>0.) day=mix(day,textureLod(skyGrey,uv,0.).rgb,cover);
  color=day*climate.x;
 }
 if(climate.x<1.){
  vec3 stars=textureLod(skyNight,vec2(longitude+.62,elevation),0.).rgb;
  vec3 night=pow(stars,vec3(3.8))*vec3(.28,.55,1.)+vec3(.002,.005,.018);
  night+=.35*smoothstep(.42,.77,stars.r);
  float moon=distance(v,normalize(vec3(.32,.45,-1.)));
  night+=vec3(.78,.87,1.)*(1.-smoothstep(.022,.024,moon)+.14*exp(-moon*10.));
  color+=night*(1.-climate.x);
 }
 if(climate.y>0.){
  vec3 twilight=skyLight.x<0.
   ? textureLod(skyRise,uv,0.).rgb*mix(vec3(.62,.66,1.),vec3(1.55,.83,.54),horizon)
   : textureLod(skySet,uv,0.).rgb*mix(vec3(.45,.38,.92),vec3(1.6,.55,.26),horizon);
  color=mix(color,twilight,climate.y);
 }
 if(weather.x+weather.y>0.){
  float cover=max(.35+.65*weather.x,.25+.5*weather.y);
  vec3 grey=textureLod(skyGrey,uv,0.).rgb;
  color=mix(color,grey*mix(vec3(.035,.055,.105),vec3(.55,.66,.77),climate.x),cover);
 }
 return color;
}`

export function daylight(scene) {
  const dome = new T.Mesh(
    new T.SphereGeometry(104, 40, 22),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: skyUniforms,
      vertexShader:
        'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
      fragmentShader:
        skyShader +
        `
  varying vec3 ray;
  void main(){
   gl_FragColor=vec4(skyAt(normalize(ray)),1.);
   #include <colorspace_fragment>
  }`,
    }),
  )
  dome.frustumCulled = false
  dome.renderOrder = -5
  scene.add(dome)
}
