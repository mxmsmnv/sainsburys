import * as T from 'three'

// Daylight, twilight, snow cover, season index.
export const climate={value:new T.Vector4(1,0,0,1)}
export const skyLight={value:new T.Vector3(-15,18,11).normalize()}
export const beams={value:new T.Vector4(0,0,0,0)}
const names=['Spring','Summer','Autumn','Winter']
const format=m=>[Math.floor(m/60),Math.floor(m%60)].map(n=>String(n).padStart(2,'0')).join(':')
const $=id=>document.getElementById(id)

function precipitation(scene){
 const g=new T.BufferGeometry(),data=new Float32Array(4200*3)
 for(let i=0;i<data.length;i++)data[i]=Math.random()
 g.setAttribute('position',new T.BufferAttribute(data,3))
 const time={value:0}
 const points=new T.Points(g,new T.ShaderMaterial({
  uniforms:{climate,time},transparent:true,depthWrite:false,
  vertexShader:`
  uniform vec4 climate;
  uniform float time;
  varying float fade;
  varying float spin;
  void main(){
   bool snow=climate.w>2.5;
   float t=time*(.7+position.z);
   vec3 span=vec3(34.,13.,34.);
   vec3 motion=vec3(.29*time+sin(t+position.x*15.)*.67,-time*(.61+position.x*.52),cos(t)*.38);
   vec3 origin=vec3(cameraPosition.x-17.,0.,cameraPosition.z-17.);
   vec3 p=origin+mod(position*span+motion-origin,span);
   float radius=length(p.xz-cameraPosition.xz);
   fade=(1.-smoothstep(12.,17.,radius))*smoothstep(.1,.55,p.y);
   if(abs(p.x)<12.2&&p.z<.2||abs(p.x)<9.3&&p.z<3.4&&p.y<4.)fade=0.;
   if(!snow && min(abs(p.x-10.5),abs(p.x+10.5))>6.&&p.z<28.)fade=0.;
   spin=t*2.+position.x*42.;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   gl_PointSize=clamp((snow?22.:44.)/max(.3,gl_Position.w),1.,snow?7.:14.);
  }`,
  fragmentShader:`
  uniform vec4 climate;
  varying float fade;
  varying float spin;
  void main(){
   vec2 d=gl_PointCoord-.5;
   bool snow=climate.w>2.5;
   if(!snow)d=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*d*vec2(1.,2.);
   float alpha=fade*(1.-smoothstep(.18,.5,length(d)));
   vec3 color=snow?vec3(.86,.93,1.):climate.w<.5?vec3(1.,.58,.71):vec3(.98,.27,.035);
   gl_FragColor=vec4(color,alpha*.93);
   #include <colorspace_fragment>
  }`
 }))
 points.frustumCulled=false;scene.add(points)
 return {points,time}
}

export function seasons(scene,sun,renderer,pause,refresh){
 const panel=$('timePanel'),button=$('timeButton'),slider=$('hourSlider'),auto=$('cycleTime')
 const {points,time}=precipitation(scene)
 let season=1,minutes=720,cycling=false,previous=-1,shadow=-1
 try{
  const s=JSON.parse(localStorage.getItem('grocery.sky'))
  if(s&&names[s.season]&&Number.isInteger(s.season)&&Number.isFinite(s.minutes)&&s.minutes>=0&&s.minutes<1440){
   season=s.season;minutes=s.minutes;cycling=s.cycling===true
  }
 }catch{}
 const presets=()=>[720-[360,480,330,240][season],720,720+[360,480,330,240][season],1380]
 const controls=[...panel.querySelectorAll('[data-season]')],times=[...panel.querySelectorAll('[data-time]')]
 function apply(){
  const h=minutes/60,half=[6,8,5.5,4][season]
  const altitude=(half-Math.abs(h-12))
  const day=T.MathUtils.smoothstep(altitude,-.94,1.6)+.25*Number(h<12)*(1-T.MathUtils.smoothstep(Math.abs(altitude),0,1.6))
  const glow=1-T.MathUtils.smoothstep(Math.abs(altitude),0,1.9)
  climate.value.set(day,glow,season===3?1:0,season)
  const a=(h-12)/half*Math.PI/2
  skyLight.value.set(Math.sin(a),Math.cos(a)*[.98,1.35,.83,.52][season],-.44).normalize()
  const key=season*96+Math.floor(minutes/15)
  if(key!==shadow){
   shadow=key
   sun.position.set(Math.sin(a),Math.max(.31,Math.cos(a)*[.98,1.35,.83,.52][season]),.62).normalize().multiplyScalar(27)
   renderer.shadowMap.needsUpdate=true
  }
  sun.color.setHex(season===3?0xe4efff:0xffedd0).lerp(new T.Color(0xff9e58),glow)
  sun.intensity=.12+3.26*day
  scene.fog.color.setHex(0x25344d).lerp(new T.Color(0xe1e7e9),day).lerp(new T.Color(0xf0a274),glow*.72)
  scene.fog.density=.009+(season===3?.006:0)+.003*(1-day)
  points.visible=season!==1
  points.geometry.setDrawRange(0,[560,0,800,4200][season])
  previous=Math.floor(minutes)
  const label=format(minutes)
  button.textContent=$('currentHour').textContent=label
  button.dataset.night=String(day<.5)
  button.title=names[season]+' · '+label+' · Time & season (T)'
  button.setAttribute('aria-label',button.title)
  slider.value=previous;slider.setAttribute('aria-valuetext',label)
  auto.checked=cycling
  controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===season)))
  times.forEach((b,i)=>b.setAttribute('aria-pressed',String(Math.abs(minutes-presets()[i])<1)))
  refresh()
 }
 function save(){
  try{localStorage.setItem('grocery.sky',JSON.stringify({season,minutes,cycling}))}catch{}
 }
 function manual(m){minutes=m;cycling=false;apply()}
 controls.forEach((b,i)=>b.onclick=()=>{
  const preset=presets().indexOf(minutes)
  season=i
  if(preset!==-1)minutes=presets()[preset]
  shadow=-1;apply()
 })
 times.forEach((b,i)=>b.onclick=()=>manual(presets()[i]))
 slider.oninput=()=>manual(Number(slider.value))
 auto.onchange=()=>{cycling=auto.checked;apply()}
 button.onclick=()=>{pause();panel.showModal()}
 panel.onclick=e=>{if(e.target===panel)panel.close()}
 $('timeDone').onclick=()=>panel.close()
 $('timeClose').onclick=()=>panel.close()
 panel.onclose=()=>{save();button.blur();refresh()}
 apply()
 return dt=>{
  time.value+=dt
  if(!cycling)return
  minutes+=dt
  if(minutes>=1440){minutes-=1440;season=(season+1)%4}
  if(Math.floor(minutes)!==previous){apply();if(previous%10===0)save()}
 }
}
