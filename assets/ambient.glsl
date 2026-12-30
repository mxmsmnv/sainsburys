uniform bool indoors;
uniform sampler2D frame,depthMap;
uniform vec2 screen;
uniform mat4 invP,invView;
uniform vec4 climate,beams;
uniform vec3 skyLight,weather;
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
 // Preserve the lit interior while adapting outdoor surfaces to the sky.
 if(!indoors && p.z> -109.8){
  vec3 w=(invView*vec4(p,1.)).xyz;
  bool store=abs(w.x)<12.15&&w.z<.18&&w.z> -24.4&&w.y<5.6;
  float night=1.-climate.x;
  if(store){
   c*=1.+night*.27;
  }else{
   float ground=1.-smoothstep(.18,.34,w.y);
   float pavement=max(1.-smoothstep(8.8,9.55,w.z),smoothstep(.02,.08,w.y));
   float level=smoothstep(.88,.99,(mat3(invView)*n).y);
   float frost=climate.z*ground*level*mix(.145,.78,pavement)*(1.-smoothstep(.12,.155,w.y));
   c=mix(c,vec3(.71,.8,.92)*(.48+.74*c.g),frost);
   c*=mix(vec3(1.),mix(vec3(1.09,.94,1.19),vec3(1.26,.75,.53),step(0.,skyLight.x)),climate.y*.69);
   if(weather.x>0.&&ground*level>0.&&(abs(w.x)>9.4||w.z>3.3||w.z< -24.5)){
    // World-space rings expand and fade at independent phases on wet paving.
    vec2 tile=w.xz*3.2;
    float seed=fract(sin(dot(floor(tile),vec2(31.71,89.37)))*4375.13);
    vec2 centre=.26+.48*fract(seed*vec2(24.53,9.43));
    float t=fract(weather.z*(1.55+seed*.75)+seed*13.);
    float ring=abs(length(fract(tile)-centre)-.24*t);
    float ripple=(1.-smoothstep(.0,.045,ring))*(1.-t)*step(seed,weather.x)*(1.-smoothstep(5.,13.,-p.z));
    float sheen=pow(1.-abs(dot(normalize(p),n)),3.);
    c=mix(c,c*.57+vec3(.19,.25,.31)*sheen+vec3(.18)*ripple,ground*level*sqrt(weather.x));
   }
   if(night>.001){
    float entry=(1.-smoothstep(3.3,9.,w.z))*(1.-smoothstep(7.8,11.,abs(w.x)));
    float lit=step(.5,w.y)*smoothstep(.56,.99,max(c.r,max(c.g,c.b)));
    // Match the actual lamp positions on both pavements and the car park.
    float poleX=min(abs(w.x+39.42),abs(w.x-24.52));
    float poleZ=min(abs(w.z-27.),min(abs(w.z-37.),abs(w.z-48.)));
    float farZ=min(min(abs(w.z-54.),abs(w.z-69.)),min(abs(w.z-83.),min(abs(w.z-99.),abs(w.z-110.))));
    float parkX=min(abs(w.x-clamp(5.*floor(w.x/5.+.5),-30.,-10.)),min(abs(w.x+40.),abs(w.x+45.)));
    float parkZ=min(abs(w.z-19.51),abs(w.z-27.87));
    float pool=exp(-.069*poleX*poleX-.103*pow(min(poleZ,farZ),2.));
    pool+=exp(-.29*parkX*parkX-.23*parkZ*parkZ);
    pool*=1.-smoothstep(2.2,5.2,w.y);
    // Warm spill from the glazed fronts on both sides of each retail street.
    float crossStreet=abs(abs(w.z-35.34)-4.57);
    float retailRow=step(-28.5,w.x)*step(w.x,13.5)*step(3.,abs(w.x+1.5));
    float sideStreet=abs(abs(w.x+7.5)-34.55);
    float sideRow=step(54.,w.z)*step(w.z,114.);
    float shops=(retailRow*exp(-.57*crossStreet*crossStreet)
      +sideRow*exp(-.72*sideStreet*sideStreet))*(1.-smoothstep(2.54,3.48,w.y));
    // Warm pools below the paired lanterns on each residential entrance.
    float doorX=abs(mod(w.x+8.75,6.)-3.);
    float porch=exp(-1.35*doorX*doorX-1.2*pow(abs(w.z-54.18),2.));
    pool+=porch*(1.-smoothstep(2.4,3.4,w.y))*step(-28.,w.x)*step(w.x,14.);
    float lamp=entry*.78+pool*.69+shops*.97;
    vec2 rel=w.xz-beams.xy;
    float f=dot(rel,beams.zw),s=abs(dot(rel,vec2(beams.w,-beams.z)));
    float headlight=smoothstep(2.3,3.6,f)*(1.-smoothstep(6.,17.,f))*(1.-smoothstep(.45+.094*f,2.5+.29*f,s))*(1.-smoothstep(.35,1.67,w.y));
    vec3 dark=c*(vec3(.15,.207,.34)+lamp*vec3(1.06,.79,.55)+headlight*vec3(1.4,1.41,1.36));
    dark+=ground*(lamp*vec3(.11,.067,.027)+headlight*vec3(.13,.14,.152));
    c=mix(c,mix(dark,c*vec3(1.,.91,.78),lit),night);
   }
  }
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}
