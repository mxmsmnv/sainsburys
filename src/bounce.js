import * as T from 'three'
import { unzip } from './unzip.js'
import { STOREY } from './spiral.js'
import packed from '../assets/home/light.bin.gz'

// Light that has already bounced around the flat, traced ahead of time. One set of values is for
// daylight at the windows, the other for the lamps, so any hour is a blend of the two.
// A coarse grid of probes covers the rooms in six directions. Each floor has its own finer map.
// Layers 0-12 belong to the ground floor and 13-25 to the upper one, with no blending between them.
const grid = [41, 26, 47],
  floorSize = [250, 576]
const probes = grid[0] * grid[1] * grid[2],
  tiles = floorSize[0] * floorSize[1]
const peak = 9
let codes

export async function loadBounce() {
  const delta = new Uint8Array(await unzip(packed))
  // Undo the row by row differences.
  let at = 0
  for (const [count, length, row] of [
    [36, probes, grid[0]],
    [6, tiles, floorSize[0]],
  ])
    for (let k = 0; k < count; k++, at += length)
      for (let i = 0; i < length; i++) if (i % row) delta[at + i] += delta[at + i - 1]
  codes = delta
}

export function bounce(scene) {
  const [w, h, d] = grid
  const air = new Uint8Array(w * h * d * 6 * 4).fill(255),
    ground = new Uint8Array(tiles * 4).fill(255)
  const volume = new T.Data3DTexture(air, w, h, d * 6)
  const floor = new T.DataTexture(ground, ...floorSize)
  for (const t of [volume, floor]) {
    t.minFilter = t.magFilter = T.LinearFilter
    t.unpackAlignment = 1
    t.needsUpdate = true
  }
  const uniforms = { bounceAir: { value: volume }, bounceFloor: { value: floor }, bounceGain: { value: 1 } }
  const square = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2)
  let last = ''
  // day and lamps are tints: how much of each traced set reaches the rooms now.
  function mix(day, lamps) {
    const key = [...day, ...lamps].map((v) => v.toFixed(2)).join()
    if (key === last) return false
    last = key
    const blend = (a, b, n) => 255 * Math.sqrt(Math.min(1, square[a] * day[n] + square[b] * lamps[n]))
    for (let side = 0; side < 6; side++)
      for (let n = 0; n < 3; n++) {
        const a = (side * 6 + n) * probes,
          b = a + 3 * probes
        for (let i = 0, o = side * probes * 4 + n; i < probes; i++, o += 4) air[o] = blend(codes[a + i], codes[b + i], n)
      }
    for (let n = 0; n < 3; n++) {
      const a = 36 * probes + n * tiles,
        b = a + 3 * tiles
      for (let i = 0, o = n; i < tiles; i++, o += 4) ground[o] = blend(codes[a + i], codes[b + i], n)
    }
    volume.needsUpdate = floor.needsUpdate = true
    return true
  }
  const fragment = `
    varying vec3 bounceAt;
    uniform highp sampler3D bounceAir;
    uniform sampler2D bounceFloor;
    uniform float bounceGain;
    vec3 bounceSide(vec3 cell,float side){
      vec3 c=texture(bounceAir,vec3(cell.xy,(cell.z+side*${d}.)/${d * 6}.)).rgb;
      return c*c;
    }
    vec3 bounced(vec3 n){
      // Step off the surface, so that a wall never picks up light from the next room.
      float up=step(3.19,bounceAt.y);
      vec3 p=(bounceAt+n*.13-vec3(-5.,.04+up*${STOREY},-3.96))/vec3(10.,3.,11.4);
      vec3 cell=clamp(p,0.,1.)*vec3(${w - 1}.,12.,${d - 1}.)+.5;
      cell.y+=up*13.;
      cell.xy/=vec2(${w}.,${h}.);
      vec3 s=n*n;
      vec3 sum=s.x*bounceSide(cell,n.x>0.?0.:1.)+s.y*bounceSide(cell,n.y>0.?2.:3.)+s.z*bounceSide(cell,n.z>0.?4.:5.);
      if(bounceAt.y-up*${STOREY}<.075&&n.y>.7){
        vec2 q=vec2((bounceAt.x+5.)/10.,((bounceAt.z+4.)/11.5*288.+up*288.)/576.);
        vec3 f=texture2D(bounceFloor,q).rgb;
        sum=f*f;
      }
      return sum*${peak.toFixed(1)}*bounceGain;
    }
    float bounceInside(){
      vec3 a=step(vec3(-5.12,-.06,-4.05),bounceAt)*step(bounceAt,vec3(5.12,6.5,7.55));
      // The stairs are outside the traced rooms.
      return a.x*a.y*a.z*(1.-step(bounceAt.x,bounceAt.y>3.19?9.:1.03)*step(-1.03,bounceAt.x)*step(4.18,bounceAt.z));
    }
    `
  const done = new WeakSet()
  function patch(mat) {
    if (!mat.isMeshStandardMaterial || done.has(mat)) return
    done.add(mat)
    const before = mat.onBeforeCompile,
      key = mat.customProgramCacheKey.call(mat)
    mat.onBeforeCompile = (s, r) => {
      before?.call(mat, s, r)
      Object.assign(s.uniforms, uniforms)
      s.vertexShader =
        'varying vec3 bounceAt;\n' +
        s.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>
          #ifdef USE_INSTANCING
            bounceAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
          #else
            bounceAt=(modelMatrix*vec4(transformed,1.)).xyz;
          #endif`,
        )
      s.fragmentShader =
        fragment +
        s.fragmentShader.replace(
          '#include <lights_fragment_maps>',
          `float traced=bounceInside();
          vec3 nearby=vec3(0.);
          if(traced>.5){
            nearby=bounced(inverseTransformDirection(geometryNormal,viewMatrix));
            irradiance=nearby;
          }
          #include <lights_fragment_maps>
          #if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
          if(traced>.5){
            iblIrradiance=vec3(0.);
            // Reflections dim along with the corner they are seen from.
            radiance*=clamp(.25+dot(nearby,vec3(.3,.5,.2))*.55,.12,1.6);
          }
          #endif`,
        )
    }
    mat.customProgramCacheKey = () => key + 'bounce'
    mat.needsUpdate = true
  }
  return {
    mix,
    gain(v) {
      uniforms.bounceGain.value = v
    },
    // Parts added later, such as a cooked meal or the player, are picked up on the next call.
    cover() {
      scene.traverse((o) => {
        if (o.isMesh) for (const m of [o.material].flat()) patch(m)
      })
    },
  }
}

// The sitting room as seen from its middle, for polished wood, glass, marble and metal.
// Taken again only when the lamps are switched or the daylight has moved on.
export function roomReflections(scene) {
  let day = 0,
    lamps = true,
    taken = null,
    busy = false,
    room
  const outside = scene.environment
  const before = scene.onBeforeRender
  scene.onBeforeRender = (renderer, ...args) => {
    before.call(scene, renderer, ...args)
    const now = Math.round(day * 5) + (lamps ? 10 : 0)
    // The six views of the room would build every shader at once. See warmUp.js.
    if (busy || taken === now || scene.userData.warming) return
    busy = true
    taken = now
    // As large as the filtered sky (a quarter of its 1024 pixels). Any other size would make
    // every material in the flat build a second set of shaders.
    const cube = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType })
    const eye = new T.CubeCamera(0.05, 60, cube)
    eye.position.set(2.15, 1.35, 1.1)
    scene.environment = outside
    scene.environmentIntensity = 0.25 * day
    const filter = new T.PMREMGenerator(renderer)
    try {
      eye.update(renderer, scene)
      const next = filter.fromCubemap(cube.texture)
      room?.dispose()
      room = next
    } finally {
      filter.dispose()
      cube.dispose()
      if (room) scene.environment = room.texture
      scene.environmentIntensity = 1
      busy = false
    }
  }
  return {
    refresh(value, on) {
      day = value
      lamps = on
    },
  }
}
