import * as T from 'three'
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'
import brand from './s-logo.svg'
import {climate,skyLight} from './seasons.js'
import clouds from './surfaces/clouds.hdr'

export function daylight(scene){
 const {data,width,height,type}=new RGBELoader().parse(clouds.buffer)
 const sky=new T.DataTexture(data,width,height,T.RGBAFormat,type)
 sky.flipY=true;sky.minFilter=sky.magFilter=T.LinearFilter;sky.needsUpdate=true
 const dome=new T.Mesh(new T.SphereGeometry(104,40,22),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{climate,skyLight,panorama:{value:sky}},
 vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
 fragmentShader:`varying vec3 ray;
 uniform sampler2D panorama;
 uniform vec4 climate;
 uniform vec3 skyLight;
 void main(){
 vec3 v=normalize(ray);
 vec2 uv=vec2(fract(atan(v.z,v.x)/6.283185+.67),.5+asin(clamp(v.y+.064,0.,.998))/3.141593);
 vec3 sky=texture2D(panorama,uv).rgb;
 vec3 c=sky/(sky+vec3(.62,.55,.48));
 float horizon=1.-smoothstep(-.05,.48,v.y);
 vec3 day=mix(c,vec3(.83,.86,.91),horizon*.68);
 float stars=step(.998,fract(sin(dot(floor(uv*vec2(820.,410.)),vec2(34.5,78.2)))*382.78));
 vec3 night=mix(vec3(.004,.008,.027),vec3(.048,.085,.16),horizon)+c*.019+stars*.56*(1.-horizon);
 float moon=distance(v,normalize(vec3(.32,.45,-1.)));
 night+=vec3(.78,.87,1.)*(1.-smoothstep(.036,.039,moon)+.21*exp(-moon*9.));
 vec3 dusk=mix(vec3(.155,.14,.37),mix(vec3(.98,.545,.497),vec3(1.,.314,.073),step(0.,skyLight.x)),pow(horizon,1.85))*(.6+.86*c);
 vec3 skyColor=mix(mix(night,day,climate.x),dusk,climate.y);
 float d=distance(v,skyLight);
 skyColor+=vec3(1.,.67,.32)*(exp(-d*7.)+1.-smoothstep(.031,.034,d))*smoothstep(-.08,.02,skyLight.y);
 gl_FragColor=vec4(mix(skyColor,vec3(.67,.76,.85),.39*climate.z*climate.x),1.);
 #include <colorspace_fragment>
 }`
 }))
 dome.frustumCulled=false;dome.renderOrder=-5;scene.add(dome)
}
export function frontage({scene,box,sign,cyl,solid,light,orb,contact,plant}){
 const white=0xecebe6,graphite=0x292c2e,metal=0x848a89,brick=0xae6849
 const logo=new SVGLoader().parse(brand)
 const shapes=logo.paths.flatMap(path=>SVGLoader.createShapes(path))
 const geo=new T.ExtrudeGeometry(shapes,{depth:4,bevelEnabled:true,bevelSegments:3,bevelSize:.24,bevelThickness:.29,curveSegments:8})
 geo.center()
 const letters=new T.Mesh(geo,[new T.MeshStandardMaterial({color:0xf86b09,emissive:0x9e2901,emissiveIntensity:.52}),new T.MeshStandardMaterial({color:0xb34106})])
 letters.scale.set(.033,-.033,.043);letters.position.set(-1.36,5.23,.565);letters.castShadow=true
 scene.add(letters)
 for(let i=-4;i<=4;i++){
 box(i*2.036,5.17,.36,2.036,2.466,.071,0x945336)
 box(i*2.036,4.02,.419,2.027,.034,.064,metal)
 }
 box(0,6.46,.12,24.42,.13,.98,graphite)
 box(0,6.361,.46,24.28,.069,.33,metal)
 box(0,3.895,3.117,18.68,.227,.14,graphite)
 box(0,3.872,3.194,18.56,.046,.012,light(0xffa64a))
 for(let n=-6;n<=6;n++){
 box(n*1.445,3.652,1.66,.058,.083,2.966,metal)
 for(let j=0;j<2;j++){
 cyl(n*1.445+.46,3.661,1.03+j*1.324,.164,.038,graphite)
 cyl(n*1.445+.46,3.633,1.03+j*1.324,.124,.016,light(0xfff7dc))
 }
 }
 sign('Welcome to Sainsbury’s',0,3.355,.186,3.24,.502,'#f06c00','white',0,'normal',.56)
 for(const s of [-1,1]){
 const x=s*10.64
 box(x,3.18,.02,3.08,6.34,.63,brick)
 box(x,.195,.319,3.15,.39,.124,graphite)
 for(let j=0;j<4;j++){
 const u=s*(9.21+.129*j)
 box(u,3.32,.394,.086,5.94,.193,0xb17244)
 }
 box(s*12.14,3.21,-11.9,.25,6.39,24.59,brick)
 box(s*12.14,6.413,-11.94,.39,.148,24.74,graphite)
 for(let k=0;k<5;k++){
 const u=s*(1.72+1.84*k)
 box(u,1.98,.153,.058,3.96,.11,metal)
 box(u,.17,.18,.114,.34,.11,graphite)
 }
 for(const z of [.55,2.72]){
 box(s*3.18,.38,z,.258,.76,.252,metal)
 box(s*3.18,3.56,z,.315,.19,.328,graphite)
 }
 box(s*5.4,.201,.25,7.38,.19,.312,metal)
 box(s*11.49,3.3,.42,.18,.458,.183,graphite)
 box(s*11.49,3.31,.52,.123,.265,.052,light(0xffefd1))
 // Timber benches, steel hoops and planted edges leave the trolley path open.
 const bx=s*7.41
 for(let j=0;j<6;j++)box(bx,.48,5.36+j*.087,2.08,.078,.076,0xb97a49)
 for(let j=0;j<3;j++)box(bx,.679+j*.112,5.29,2.08,.097,.07,0xb97a49)
 for(let u of [-.81,.81]){
 box(bx+u,.262,5.56,.067,.49,.423,graphite)
 box(bx+u,.62,5.265,.063,.694,.066,graphite)
 }
 contact(bx,.008,5.52,3,1.62);solid(bx,5.54,2.12,.61,1)
 for(let j=0;j<4;j++){
 const u=s*(11.55+j*.57)
 for(const z of [2.06,3.35])cyl(u,.449,z,.057,.9,metal)
 box(u,.906,2.705,.057,.057,1.353,metal)
 solid(u,2.71,.064,1.37,.91)
 }
 const tx=s*10.51
 box(tx,.234,6.69,3.16,.485,2.24,0xcac4b9)
 box(tx,.481,6.69,2.975,.037,2.062,0x443424)
 solid(tx,6.69,3.16,2.24,.6)
 for(let k=0;k<94;k++){
 const u=tx+Math.sin(k*31)*1.37,v=6.69+Math.sin(k*47)*.91
 orb(u,.564,v,.246,.196+.19*Math.sin(k*.77)**2,.235,[0x415622,0x5c7530,0x789042,0x304525][k%4])
 if(k%4===0)orb(u,.717,v,.091,.088,.087,k%8===0?0xffbf44:0xfdf1c4)
 }
 plant(scene,tx,6.69,s<0?0:2,1.05,.49)
 contact(tx,.009,6.69,5.35,4.62)
 for(let j=0;j<5;j++){
  const offset=14.65+j%2
  plant(scene,s*offset,-18+j*4.52,j%3,.94+.12*(j%3),0,offset-12.11)
 }
 }
}
