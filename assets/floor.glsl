uniform sampler2D stone,grain;
varying vec3 v;
float noise(vec2 p){return fract(sin(dot(p,vec2(12.331,77.45)))*41554.39);}
float block(vec2 p,vec2 width){return exp(-length(max(abs(p)-width,0.))*4.4);}
void main(){
 vec2 uv=v.xz;
 vec2 d=uv-cameraPosition.xz;
 vec2 reflection=uv+d*3.806/cameraPosition.y;

 float zone=step(2.89,uv.x)*step(-7.1,uv.y)*step(uv.y,-.67);
 float tiles=mix(.905,.361,zone);
 vec2 tex=uv/(8.*tiles);
 vec3 sampleColor=texture2D(stone,tex).rgb;
 float mineral=dot(sampleColor,vec3(.3,.59,.11))-.446;
 float roughness=texture2D(grain,tex).r;
 vec2 cell=abs(fract(uv/tiles)-.5);
 float seam=smoothstep(.496-zone*.011,.5,max(cell.x,cell.y));
 float x=abs(mod(reflection.x+1.15,2.3)-1.15);
 float z=abs(mod(reflection.y+1.5,3.)-1.5);
 float light=exp(-x*x*mix(38.,6.,roughness))*(1.-smoothstep(1.32,1.66,z)*.37);
 #ifdef HALL
 x=abs(mod(reflection.x+10.35,2.3));x=min(x,2.3-x);
 z=abs(mod(reflection.y+26.1+1.7,3.4)-1.7);
 light=exp(-x*x*mix(30.,6.,roughness))*(1.-smoothstep(1.1,1.4,z)*.6)*smoothstep(24.2,25.,-reflection.y)*(1.-smoothstep(40.,41.4,-reflection.y));
 #else
 light*=smoothstep(0.,1.,-reflection.y)*(1.-smoothstep(21.,24.,-reflection.y))*(1.-smoothstep(10.,12.,abs(reflection.x)));
 #endif
 float ao=0.;
 #ifndef HALL
 for(int i=0;i<4;i++){
 float a=float(i);
 ao=max(ao,block(uv-vec2(-4.86,-6.42-3.89*a),vec2(3.46,.687)));
 ao=max(ao,block(uv-vec2(4.91,-5.-4.22*a),vec2(3.46,.687)));
 }
 ao=max(ao,block(uv-vec2(5.79,-2.21),vec2(2.28,.66)));
 ao=max(ao,block(uv-vec2(-6.98,-2.82),vec2(2.81,.55)));
 ao=max(ao,block(vec2(abs(uv.x)-11.2,uv.y+11.4),vec2(.716,10.87)));
 ao=max(ao,block(uv-vec2(0.,-21.86),vec2(4.,.51)));
 #endif
 vec3 c=mix(vec3(.815,.788,.716),vec3(.646,.591,.534),zone);
 c+=.022*(noise(floor(uv/tiles))-.5)+mineral*mix(.58,.78,zone);
 c-=seam*(.115+.194*zone)+.305*ao;
 c+=light*(.29-.34*roughness)*(1.-ao)*(1.-zone*.62);
 c+=exp(-abs(uv.y)*.65)*.08;
 gl_FragColor=vec4(pow(max(c,vec3(0.)),vec3(2.2)),1.);
 #include <colorspace_fragment>
}
