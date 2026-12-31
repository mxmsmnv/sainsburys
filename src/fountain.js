import * as T from 'three'
import { climate } from './seasons.js'
import { skyShader, skyUniforms } from './sky.js'
import { mobile } from './mobile.js'
import stucco from '../assets/surfaces/white_stucco.webp'

const centre = [-64, 87]
const water = 0.223
const bowls = { low: [1.36, 1.5], high: [0.62, 2.3] }

// Turned Portland stone: a stepped plinth, a baluster, two fluted bowls and a finial.
function stonework() {
  const at = (...p) => p.map(([r, y]) => new T.Vector2(r, y))
  const lathe = (points) => {
    const g = new T.LatheGeometry(points, mobile ? 40 : 72)
    const p = g.attributes.position, uv = g.attributes.uv
    let run = 0
    for (let i = 0; i < uv.count; i++) {
      const j = i % points.length
      run = j ? run + points[j].distanceTo(points[j - 1]) : 0
      uv.setXY(i, uv.getX(i) * 5, run * 0.8)
    }
    p.needsUpdate = true
    return g
  }
  // Lobes run around the outside of each bowl.
  const flute = (g, n, depth, from) => {
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z)
      if (r < from) continue
      const k = 1 - depth * Math.abs(Math.sin((Math.atan2(z, x) * n) / 2)) ** 3
      p.setX(i, x * k)
      p.setZ(i, z * k)
    }
    g.computeVertexNormals()
    return g
  }
  const plinth = lathe(at([1.32, 0.02], [1.32, 0.31], [1.28, 0.35], [1.12, 0.37], [1.1, 0.46], [1.02, 0.5], [0.5, 0.52],
    [0.42, 0.56], [0.36, 0.64], [0.34, 0.7], [0.4, 0.8], [0.42, 0.9], [0.36, 1.02], [0.25, 1.12], [0.23, 1.18], [0.3, 1.23], [0.34, 1.26]))
  const [r, y] = bowls.low
  const low = flute(lathe(at([0.3, 1.2], [0.62, 1.22], [0.98, 1.28], [1.22, 1.38], [r - 0.03, y - 0.05], [r, y - 0.02],
    [r, y + 0.02], [r - 0.04, y + 0.04], [r - 0.1, y + 0.01], [1.14, 1.42], [0.8, 1.36], [0.2, 1.34])), 24, 0.045, 0.7)
  const [R, Y] = bowls.high
  const column = lathe(at([0.3, 1.34], [0.29, 1.5], [0.2, 1.56], [0.15, 1.7], [0.19, 1.84], [0.18, 1.94], [0.11, 2.04], [0.12, 2.1], [0.18, 2.13]))
  const high = flute(lathe(at([0.14, 2.1], [0.36, 2.13], [0.52, 2.2], [R - 0.02, Y - 0.04], [R, Y - 0.01], [R, Y + 0.015], [R - 0.04, Y + 0.03],
    [0.5, 2.25], [0.3, 2.21], [0.08, 2.2])), 16, 0.05, 0.36)
  const finial = lathe(at([0.13, 2.2], [0.1, 2.32], [0.06, 2.37], [0.08, 2.42], [0.14, 2.48], [0.16, 2.56], [0.13, 2.65], [0.06, 2.72], [0.03, 2.8], [0.001, 2.83]))
  return [plinth, low, column, high, finial]
}

function surface(radius, basin) {
  const mat = new T.ShaderMaterial({
    fog: true,
    transparent: !basin,
    depthWrite: basin,
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...skyUniforms, time: { value: 0 } },
    vertexShader: `varying vec3 world; varying vec2 local;
      #include <fog_pars_vertex>
      void main(){local=position.xz;world=(modelMatrix*vec4(position,1.)).xyz;
      vec4 mvPosition=viewMatrix*vec4(world,1.);gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader:
      skyShader +
      `varying vec3 world; varying vec2 local; uniform float time;
      #include <fog_pars_fragment>
      vec2 rings(vec2 p,vec2 c,float phase){
        vec2 d=p-c;float r=length(d)+.001;
        float t=fract(time*.62+phase),R=t*1.25;
        return d/r*sin((r-R)*21.)*exp(-pow((r-R)*3.8,2.))*(1.-t);
      }
      void main(){
        vec2 p=local,slope=vec2(0.);
        slope+=.018*vec2(cos(p.x*3.1+time*1.1+p.y),cos(p.y*3.7-time*1.3+p.x*.6));
        slope+=.012*vec2(cos(p.x*8.3-time*2.1+p.y*5.),cos(p.y*9.1+time*2.4-p.x*4.));
        ${
          basin
            ? `for(int i=0;i<8;i++){float a=float(i)*.7853982;
          slope+=.11*rings(p,vec2(cos(a),sin(a))*3.35,float(i)*.37);
          a+=.3926991;slope+=.07*rings(p,vec2(cos(a),sin(a))*2.05,float(i)*.61);}`
            : 'slope+=.03*vec2(cos(p.x*26.+time*7.),cos(p.y*24.-time*8.));'
        }
        vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
        vec3 view=normalize(cameraPosition-world);
        float facing=clamp(dot(n,view),0.,1.);
        float fresnel=.03+.97*pow(1.-facing,4.2);
        vec3 ray=reflect(-view,n);ray.y=abs(ray.y);
        // Terraces and trees hide the lowest part of the sky.
        vec3 sky=skyAt(ray)*mix(.42,1.,smoothstep(.08,.42,ray.y));
        vec2 floorAt=p-view.xz/max(view.y,.2)*.24+slope*1.4;
        vec2 cell=fract(floorAt*3.3);
        float joint=smoothstep(0.,.05,min(min(cell.x,cell.y),min(1.-cell.x,1.-cell.y)));
        float web=pow(.5+.5*sin(floorAt.x*4.3+time*.9+2.*sin(floorAt.y*3.1-time*.7)),6.)
          +pow(.5+.5*sin(floorAt.y*4.9-time*.8+2.*sin(floorAt.x*2.7+time*.6)),6.);
        vec3 tile=mix(vec3(.035,.075,.075),vec3(.065,.135,.13),joint);
        float edge=smoothstep(4.6,6.6,length(p));
        vec3 bed=tile*(1.+.5*edge)+vec3(.035,.06,.05)*web*(1.-climate.z*.7);
        bed*=.12+.88*climate.x;
        vec3 color=mix(bed,sky,clamp(fresnel,0.,1.));
        float sun=pow(max(0.,dot(reflect(-view,n),normalize(skyLight))),240.);
        color+=vec3(1.4,1.2,.9)*sun*climate.x*(1.-weather.x);
        gl_FragColor=vec4(color,${basin ? '1.' : '.86'});
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  })
  const mesh = new T.Mesh(new T.CircleGeometry(radius, 72).rotateX(-Math.PI / 2), mat)
  return mesh
}

// Each droplet follows its own ballistic arc in the vertex shader.
function jets() {
  const per = mobile ? 90 : 240
  const nozzles = []
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    nozzles.push([a, 0.5, 2.36, 1.95, 2.3, 3.35], [a + Math.PI / 8, 0.95, 1.5, 1.7, 1.55, 2.05])
  }
  const count = nozzles.length * per + per
  const drop = new T.InstancedBufferGeometry()
  const shape = new T.SphereGeometry(1, 6, 4)
  drop.index = shape.index
  drop.setAttribute('position', shape.attributes.position)
  const jet = new Float32Array(count * 4),
    path = new Float32Array(count * 3)
  let n = 0
  const random = (i) => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v) }
  for (const [a, r, y, up, , end] of nozzles)
    for (let i = 0; i < per; i++, n++) {
      jet.set([a, r, y, (i + random(n) * 0.8) / per], n * 4)
      path.set([up * 1.45, end, random(n + 9)], n * 3)
    }
  for (let i = 0; i < per; i++, n++) {
    jet.set([random(n) * 6.28, 0.01, 2.82, i / per], n * 4)
    path.set([2.7 + random(n + 3) * 0.5, 0.36, random(n + 7)], n * 3)
  }
  drop.setAttribute('jet', new T.InstancedBufferAttribute(jet, 4))
  drop.setAttribute('path', new T.InstancedBufferAttribute(path, 3))
  drop.instanceCount = count
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: true,
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), climate, time: { value: 0 }, flow: { value: 1 } },
    vertexShader: `attribute vec4 jet; attribute vec3 path; uniform float time,flow; varying float clear; varying float lit;
      #include <fog_pars_vertex>
      void main(){
        float up=path.x*flow,drop=jet.z-${water.toFixed(3)};
        if(path.y<.5)drop=.55;
        float life=(up+sqrt(up*up+19.62*drop))/9.81;
        float t=fract(time/life+jet.w),s=t*life;
        float r=mix(jet.y,jet.y+(path.y-jet.y)*flow,t);
        float spread=t*t*(.05+.09*path.z);
        float a=jet.x+spread*sin(path.z*41.)/max(r,.3);
        vec3 dir=vec3(cos(a),0.,sin(a));
        vec3 at=dir*(r+spread*cos(path.z*71.));
        at.y=jet.z+up*s-4.905*s*s+spread*(path.z-.5);
        vec3 v=normalize(dir*(path.y-jet.y)*flow/life+vec3(0.,up-9.81*s,0.));
        vec3 side=normalize(cross(v,vec3(.31,.2,.93))),other=cross(side,v);
        float size=mix(.0055,.0095,path.z)*(1.+t*.7);
        at+=side*position.x*size+other*position.z*size+v*position.y*size*mix(6.5,2.4,t);
        lit=.72+.28*normalize(side*position.x+other*position.z).y;clear=mix(.72,.34,t);
        vec4 mvPosition=modelViewMatrix*vec4(at,1.);gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform vec4 climate; varying float clear,lit;
      #include <fog_pars_fragment>
      void main(){gl_FragColor=vec4(vec3(.8,.9,.96)*lit*(.16+.84*climate.x),clear);
      #include <colorspace_fragment>
      #include <fog_fragment>
      }`,
  })
  const mesh = new T.Mesh(drop, mat)
  mesh.frustumCulled = false
  return mesh
}

export function fountain(scene, at = centre, size = 1) {
  const group = new T.Group()
  group.name = at === centre ? 'Lennox fountain' : 'Courtyard fountain'
  group.position.set(at[0], at[2] || 0, at[1])
  group.scale.setScalar(size)
  scene.add(group)
  const map = new T.TextureLoader().load(stucco)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  const stone = new T.MeshLambertMaterial({ map, color: 0xe6dccb })
  for (const g of stonework()) {
    const mesh = new T.Mesh(g, stone)
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
  }
  const pool = surface(6.62, true),
    low = surface(1.27, false),
    high = surface(0.56, false),
    spray = jets()
  pool.position.y = water
  low.position.y = 1.485
  high.position.y = 2.29
  group.add(pool, low, high, spray)
  return (time, p) => {
    group.visible = Math.hypot(p.x - at[0], p.z - at[1]) < 60
    if (!group.visible) return
    for (const part of [pool, low, high, spray]) part.material.uniforms.time.value = time
    spray.material.uniforms.flow.value = climate.value.w === 3 ? 0.72 : 1
  }
}
