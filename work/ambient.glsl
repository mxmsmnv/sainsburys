uniform sampler2D frame,depthMap;
uniform vec2 screen;
uniform mat4 invP;
vec3 viewAt(vec2 st){
 vec4 p=invP*vec4(st*2.-1.,texture2D(depthMap,st).r*2.-1.,1.);
 return p.xyz/p.w;
}
void main(){
 vec2 st=gl_FragCoord.xy/screen;
 vec3 p=viewAt(st);
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 float occlusion=0.;
 if(p.z> -24.){
  float radius=clamp(screen.y*.31/-p.z,3.,95.);
  vec2 dir=vec2(.816,.578);
  for(int i=0;i<16;i++){
   float t=(float(i)+.5)/16.;
   vec3 delta=viewAt(st+dir*(1.5+t*t*radius)/screen)-p;
   float dist=length(delta);
   occlusion+=max(0.,dot(n,delta)/max(dist,.0001)-.065)*(1.-smoothstep(.025,.42,dist));
   dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  }
 }
 vec3 c=texture2D(frame,st).rgb*exp(-.178*occlusion);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}
