import { changeSeason } from './wardrobe.js'
import * as T from 'three'
export const cover = `// Share roof footprints between precipitation and ground accumulation.
bool sheltered(vec3 p){
 return (p.y<4.&&abs(p.x)<9.4&&p.z>0.&&p.z<3.3)
   || (p.y<2.55&&abs(p.x-7.)<2.25&&abs(p.z-53.32)<.785)
   || (p.y<3.7&&distance(p.xz,vec2(-7.5,92.))<3.7)
   || (p.y<3.&&abs(p.x-83.05)<2.84&&abs(p.z-89.425)<1.375)
   || (p.y<3.1&&abs(p.x+20.5)<2.05&&abs(p.z-14.1)<.88);
}
`

// Rain strength, snow strength and animation time.
export const weather = { value: new T.Vector3() }

// Daylight, twilight, snow cover, season index.
export const climate = { value: new T.Vector4(1, 0, 0, 1) }
export const skyLight = { value: new T.Vector3(-15, 18, 11).normalize() }
export const busCover = { value: [new T.Vector4(),new T.Vector4()] }
export const beams = { value: new T.Vector4(0, 0, 0, 0) }
const names = ['Spring', 'Summer', 'Autumn', 'Winter']
const format = (m) =>
  [Math.floor(m / 60), Math.floor(m % 60)].map((n) => String(n).padStart(2, '0')).join(':')
const $ = (id) => document.getElementById(id)

export function precipitation(scene) {
  const g = new T.BufferGeometry(),
    data = new Float32Array(13500 * 3)
  for (let i = 0; i < data.length; i++) data[i] = Math.random()
  g.setAttribute('position', new T.BufferAttribute(data, 3))
  const mode = { value: 0 }
  const points = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms: { climate, weather, mode, beams, busCover },
      transparent: true,
      depthWrite: false,
      vertexShader: `
  uniform vec4 climate;
  uniform vec3 weather;
  uniform vec4 beams,busCover[2];
  ${cover}
  uniform float mode;
  varying float fade;
  varying float spin;
  void main(){
   bool snow=mode==2.;
   bool rain=mode==1.;
   float time=weather.z;
   float t=time*(.7+position.z);
   vec3 span=vec3(34.,13.,34.);
   vec3 motion=vec3(.29*time+sin(t+position.x*15.)*.67,-time*(.61+position.x*.52),cos(t)*.38);
   if(rain)motion=vec3(1.4+weather.x,-9.-position.x*4.,.45)*time;
   vec3 origin=vec3(cameraPosition.x-17.,0.,cameraPosition.z-17.);
   vec3 p=origin+mod(position*span+motion-origin,span);
   float radius=length(p.xz-cameraPosition.xz);
   fade=(1.-smoothstep(12.,17.,radius))*smoothstep(.1,.55,p.y);
   if((abs(p.x)<12.25&&p.z<.35&&p.z> -24.5)||sheltered(p))fade=0.;
   for(int i=0;i<2;i++){
   vec2 offsetBus=p.xz-busCover[i].xy;
   if(p.y<4.3&&dot(busCover[i].zw,busCover[i].zw)>.5&&abs(dot(offsetBus,busCover[i].zw))<5.7
      &&abs(dot(offsetBus,vec2(busCover[i].w,-busCover[i].z)))<1.22)fade=0.;
   }
   // The headlight pose follows the car. While parked it is unset.
   vec4 car=dot(beams.zw,beams.zw)>.5?beams:vec4(-5.4,16.,0.,1.);
   vec2 rel=p.xz-car.xy;
   if(p.y<1.93&&abs(dot(rel,car.zw))<2.52&&abs(dot(rel,vec2(car.w,-car.z)))<1.08)fade=0.;
   fade*=smoothstep(.5,1.25,length(p-cameraPosition));
   if(mode==0. && min(abs(p.x-10.5),abs(p.x+10.5))>6.&&p.z<28.)fade=0.;
   spin=t*2.+position.x*42.;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   if(rain){
    vec3 velocity=mat3(viewMatrix)*vec3(1.4+weather.x,-11.,.45);
    vec2 dir=velocity.xy*gl_Position.w+velocity.z*(viewMatrix*vec4(p,1.)).xy;
    spin=atan(dir.x,-dir.y);
    gl_PointSize=clamp((68.+86.*weather.x)/max(.3,gl_Position.w),3.,34.);
   }else gl_PointSize=clamp((snow?22.:44.)/max(.3,gl_Position.w),1.,snow?7.:14.);
  }`,
      fragmentShader: `
  uniform vec4 climate;
  uniform float mode;
  varying float fade;
  varying float spin;
  void main(){
   if(fade<=0.)discard;
   vec2 d=gl_PointCoord-.5;
   if(mode==1.){
    vec2 drop=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*d;
    drop.x*=clamp(1./max(fwidth(drop.x)*1.6,.001),1.5,16.);
    float alpha=(1.-smoothstep(.08,.5,length(drop)))*fade;
    gl_FragColor=vec4(mix(vec3(.32,.46,.67),vec3(.78,.89,.98),climate.x),alpha*.56);
    #include <colorspace_fragment>
    return;
   }
   bool snow=mode==2.;
   if(!snow)d=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*d*vec2(1.,2.);
   float alpha=fade*(1.-smoothstep(.18,.5,length(d)));
   vec3 color=snow?vec3(.86,.93,1.):climate.w<.5?vec3(1.,.58,.71):vec3(.98,.27,.035);
   gl_FragColor=vec4(color,alpha*.93);
   #include <colorspace_fragment>
  }`,
    }),
  )
  points.frustumCulled = false
  points.name = 'London weather'
  scene.add(points)
  return { points, mode }
}

export function seasons(scene, sun, renderer, pause, refresh) {
  const panel = $('timePanel'),
    button = $('timeButton'),
    slider = $('hourSlider'),
    auto = $('cycleTime')
  const { points, mode } = precipitation(scene)
  const options = [...panel.querySelectorAll('[data-weather]')],
    strength = $('strength')
  let choice = 'auto'
  let season = 1,
    minutes = 720,
    cycling = false,
    previous = -1,
    shadow = -1
  try {
    const s = JSON.parse(localStorage.getItem('grocery.sky'))
    if (
      s &&
      names[s.season] &&
      Number.isInteger(s.season) &&
      Number.isFinite(s.minutes) &&
      s.minutes >= 0 &&
      s.minutes < 1440
    ) {
      season = s.season
      minutes = s.minutes
      cycling = s.cycling === true
      if (options.some((b) => b.dataset.weather === s.choice)) choice = s.choice
      if (Number.isFinite(s.strength)) strength.value = s.strength
    }
  } catch {}
  const presets = () => [
    720 - [360, 480, 330, 240][season],
    720,
    720 + [360, 480, 330, 240][season],
    1380,
  ]
  const controls = [...panel.querySelectorAll('[data-season]')],
    times = [...panel.querySelectorAll('[data-time]')]
  function apply() {
    const h = minutes / 60,
      half = [6, 8, 5.5, 4][season]
    const altitude = half - Math.abs(h - 12)
    const day = Math.min(1,
      T.MathUtils.smoothstep(altitude, -0.94, 1.6) +
      0.25 * Number(h < 12) * (1 - T.MathUtils.smoothstep(Math.abs(altitude), 0, 1.6)))
    const glow = 1 - T.MathUtils.smoothstep(Math.abs(altitude), 0, 1.9)
    changeSeason(scene, season)
    climate.value.set(day, glow, season === 3 ? 1 : 0, season)
    const a = (((h - 12) / half) * Math.PI) / 2
    skyLight.value.set(Math.sin(a), Math.cos(a) * [0.98, 1.35, 0.83, 0.52][season], -0.44).normalize()
    const key = season * 96 + Math.floor(minutes / 15)
    if (key !== shadow) {
      shadow = key
      sun.position
        .set(Math.sin(a), Math.max(0.31, Math.cos(a) * [0.98, 1.35, 0.83, 0.52][season]), 0.62)
        .normalize()
        .multiplyScalar(27)
      renderer.shadowMap.needsUpdate = true
    }
    sun.color.setHex(season === 3 ? 0xe4efff : 0xffedd0).lerp(new T.Color(0xff9e58), glow)
    const rain = choice === 'rain',
      snow = choice === 'snow' || (choice === 'auto' && season === 3)
    const amount = Number(strength.value) / 100
    mode.value = rain ? 1 : snow ? 2 : 0
    weather.value.x = rain ? amount : 0
    weather.value.y = snow ? amount : 0
    const cloud = rain ? 0.35 + 0.65 * amount : snow ? 0.25 + 0.5 * amount : 0
    scene.userData.streetLeds?.color.setHex(0xfff1c9).multiplyScalar(1 - .64 * day * (1 - cloud))
    sun.intensity = (0.12 + 3.26 * day) * (1 - 0.68 * cloud)
    scene.fog.color
      .setHex(0x25344d)
      .lerp(new T.Color(0xe1e7e9), day)
      .lerp(new T.Color(0xf0a274), glow * 0.72)
    scene.fog.density = 0.009 + (season === 3 ? 0.006 : 0) + 0.003 * (1 - day)
    scene.fog.density += cloud * 0.012
    const count = rain ? 13500 * amount : snow ? 7000 * amount : [560, 0, 800, 0][season]
    points.visible = count > 0
    points.geometry.setDrawRange(0, Math.round(count))
    options.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.weather === choice)))
    $('strengthRow').hidden = !rain && !snow
    strength.style.setProperty('--level', (Number(strength.value) - 10) / 90 * 100 + '%')
  $('strengthValue').textContent = strength.value + '%'
    if (rain || snow) button.dataset.weather = rain ? 'rain' : 'snow'
    else delete button.dataset.weather
    previous = Math.floor(minutes)
    const label = format(minutes)
    button.textContent = $('currentHour').textContent = label
    button.dataset.night = String(day < 0.5)
    button.title =
      names[season] +
      ' · ' +
      label +
      ' · ' +
      (rain ? 'Rain' : snow ? 'Snow' : 'Dry') +
      ' · Time & weather (T)'
    button.setAttribute('aria-label', button.title)
    slider.value = previous
    slider.setAttribute('aria-valuetext', label)
    auto.checked = cycling
    controls.forEach((b, i) => b.setAttribute('aria-pressed', String(i === season)))
    times.forEach((b, i) => b.setAttribute('aria-pressed', String(Math.abs(minutes - presets()[i]) < 1)))
    refresh()
  }
  function save() {
    try {
      localStorage.setItem(
        'grocery.sky',
        JSON.stringify({ season, minutes, cycling, choice, strength: Number(strength.value) }),
      )
    } catch {}
  }
  function manual(m) {
    minutes = m
    cycling = false
    apply()
  }
  controls.forEach(
    (b, i) =>
      (b.onclick = () => {
        const preset = presets().indexOf(minutes)
        season = i
        if (preset !== -1) minutes = presets()[preset]
        shadow = -1
        apply()
      }),
  )
  times.forEach((b, i) => (b.onclick = () => manual(presets()[i])))
  options.forEach(
    (b) =>
      (b.onclick = () => {
        choice = b.dataset.weather
        apply()
      }),
  )
  strength.oninput = apply
  slider.oninput = () => manual(Number(slider.value))
  auto.onchange = () => {
    cycling = auto.checked
    apply()
  }
  button.onclick = () => {
    pause()
    panel.showModal()
  }
  panel.onclick = (e) => {
    if (e.target === panel) panel.close()
  }
  $('timeDone').onclick = () => panel.close()
  $('timeClose').onclick = () => panel.close()
  panel.onclose = () => {
    save()
    button.blur()
    refresh()
  }
  apply()
  return (dt) => {
    weather.value.z += dt
    scene.userData.crossingBeacons?.color.setHex(weather.value.z % 1 < .5 ? 0xffb321 : 0xa96209)
    if (!cycling) return
    minutes += dt
    if (minutes >= 1440) {
      minutes -= 1440
      season = (season + 1) % 4
    }
    if (Math.floor(minutes) !== previous) {
      apply()
      if (previous % 10 === 0) save()
    }
  }
}
