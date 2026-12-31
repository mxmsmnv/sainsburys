import { warmUp } from './warmUp.js'
import { keep } from './release.js'
import redBrick from '../assets/surfaces/red_brick.webp'
import redBrickNormal from '../assets/surfaces/red_brick_normal.webp'
import stock from '../assets/surfaces/yellow_brick.webp'
import stockNormal from '../assets/surfaces/yellow_brick_normal.webp'
import plum from '../assets/surfaces/brick_wall_10.webp'
import plumNormal from '../assets/surfaces/brick_wall_10_normal.webp'
import sandstone from '../assets/surfaces/large_sandstone_blocks.webp'
import sandstoneNormal from '../assets/surfaces/large_sandstone_blocks_normal.webp'
import stucco from '../assets/surfaces/white_stucco.webp'
import stuccoNormal from '../assets/surfaces/white_stucco_normal.webp'
import slates from '../assets/surfaces/roof_slates_02.webp'
import slatesNormal from '../assets/surfaces/roof_slates_02_normal.webp'
import grass from '../assets/surfaces/leafy_grass.webp'
import grassNormal from '../assets/surfaces/leafy_grass_normal.webp'
import { mobileMap, mobile } from './mobile.js'
import path from '../assets/surfaces/rectangular_paving.webp'
import * as T from 'three'
import tiles from '../assets/surfaces/terrazzo_tiles_diff_1k.webp'
import rough from '../assets/surfaces/terrazzo_tiles_rough_1k.webp'
import plaster from '../assets/surfaces/white_plaster_02_diff_1k.webp'
import timber from '../assets/surfaces/wood_table_001_diff_1k.webp'
import paving from '../assets/surfaces/smooth_concrete_floor_diff_1k.webp'
import road from '../assets/surfaces/clean_asphalt_diff_1k.webp'
import { cover, climate, beams, weather, skyLight } from './seasons.js'
import ambient from '../assets/ambient.glsl'

const photo = {
  red: [redBrick, redBrickNormal],
  london: [stock, stockNormal],
  dark: [plum, plumNormal],
  ashlar: [sandstone, sandstoneNormal],
  render: [stucco, stuccoNormal],
  slate: [slates, slatesNormal],
  lawn: [grass, grassNormal],
}

// Bevel the shared unit box in world units, whatever each instance is scaled to.
const bevel = `
  #ifdef USE_INSTANCING
  vec3 extent=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  float curve=min(.011,.24*min(extent.x,min(extent.y,extent.z)));
  transformed-=sign(position)*inset*curve/max(extent,vec3(1e-4));
  #endif`

// Photographic surfaces for the instanced boxes and cylinders of the street and the store.
// Coordinates come from world position in each part's own axes, so courses line up between
// neighbouring parts and stay square on rotated ones. Relief uses the matching normal map,
// or the slope of the photo itself where there is none.
export async function surfaces() {
  const loader = new T.TextureLoader()
  const load = async (src, color = true) => {
    const map = mobileMap(await loader.loadAsync(src), 512)
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.anisotropy = mobile ? 2 : 8
    map.userData.mean = color ? average(map.image) : null
    return map
  }
  const [stone, grain, wall, wood, concrete, asphalt, slabs] = await Promise.all(
    [tiles, rough, plaster, timber, paving, road, path].map((src) => load(src)),
  )
  const photos = Object.fromEntries(
    await Promise.all(
      Object.entries(photo).map(async ([name, [color, normal]]) => [
        name,
        await Promise.all([load(color), load(normal, false)]),
      ]),
    ),
  )
  // The parquet of the flat is painted from this photo later on.
  keep(wood)
  const finishes = []
  function finish(map, size, options = {}) {
    const { normal = null, relief = 1, contrast = 1, chroma = 0, rotate = false, gloss = 0, grass = false } = options
    const make = (round) => {
      const mat = new T.MeshLambertMaterial({ map })
      mat.defines = { ...(round && { ROUND: '' }), ...(normal && { RELIEF_MAP: '' }), ...(gloss && { GLOSS: '' }) }
      mat.onBeforeCompile = (s) => {
        s.uniforms.surface = { value: new T.Vector4(size, contrast, chroma, Number(rotate)) }
        s.uniforms.mean = { value: map.userData.mean }
        s.uniforms.relief = { value: normal ? relief : relief * 0.012 }
        s.uniforms.gloss = { value: gloss }
        s.uniforms.climate = climate
        if (normal) s.uniforms.reliefMap = { value: normal }
        s.vertexShader =
          'attribute vec3 inset; uniform vec4 surface; varying vec3 across,along,spot;\n' +
          s.vertexShader
            .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (round ? '' : bevel))
            .replace(
              '#include <uv_vertex>',
              `#include <uv_vertex>
    vec3 X=normalize(instanceMatrix[0].xyz),Y=normalize(instanceMatrix[1].xyz),Z=normalize(instanceMatrix[2].xyz);
    vec3 at=(instanceMatrix*vec4(position,1.)).xyz;
    vec3 q=vec3(dot(at,X),dot(at,Y),dot(at,Z));
    vec3 axis=abs(normal);
    vec2 coord; vec3 U,W;
    if(axis.y>.7){coord=q.xz;U=X;W=Z;}
    #ifdef ROUND
    else{
      // Unroll the side of a cylinder to a whole number of repeats.
      float girth=3.14159*length(instanceMatrix[0].xyz);
      float turns=max(1.,floor(girth/surface.x+.5));
      coord=vec2(uv.x*turns*surface.x,q.y);U=normalize(Z*normal.x-X*normal.z);W=Y;
    }
    #else
    else if(axis.x>axis.z){coord=q.zy;U=Z;W=Y;}
    else{coord=q.xy;U=X;W=Y;}
    #endif
    if(surface.w>.5){coord=coord.yx;vec3 swap=U;U=W;W=swap;}
    vMapUv=coord/surface.x;
    across=normalize(mat3(modelViewMatrix)*U);along=normalize(mat3(modelViewMatrix)*W);spot=at;`,
            )
        s.fragmentShader =
          `uniform vec4 surface,climate; uniform vec3 mean; uniform float relief,gloss; varying vec3 across,along,spot;
          #ifdef RELIEF_MAP
          uniform sampler2D reliefMap;
          #endif
          float patchy(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);
            vec4 h=fract(sin(vec4(dot(i,vec2(12.98,78.23)),dot(i+vec2(1.,0.),vec2(12.98,78.23)),dot(i+vec2(0.,1.),vec2(12.98,78.23)),dot(i+1.,vec2(12.98,78.23))))*4375.5);
            return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}\n` +
          s.fragmentShader
            .replace(
              '#include <map_fragment>',
              `
    vec3 tex=texture2D(map,vMapUv).rgb;
    float grey=dot(mean,vec3(.299,.587,.114)),luma=dot(tex,vec3(.299,.587,.114));
    // The paint colour sets the average. The photo adds its variation in tone and hue.
    vec3 vary=mix(vec3(luma/grey),tex/mean,surface.z);
    vary=clamp(1.+(vary-1.)*surface.y,.12,2.2);
    float wear=patchy(vMapUv*.37+3.)*.6+patchy(vMapUv*1.3)*.4;
    diffuseColor.rgb*=vary*(.9+.2*wear);${grass ? '\n    diffuseColor.rgb*=mix(vec3(1.),vec3(1.33,.83,.65),smoothstep(1.,2.,climate.w));' : ''}`,
            )
            .replace(
              '#include <normal_fragment_maps>',
              `#include <normal_fragment_maps>
    float seen=1.-smoothstep(14.,46.,length(vViewPosition));
    if(seen>0.){
    #ifdef RELIEF_MAP
      vec2 slope=(texture2D(reliefMap,vMapUv).xy*2.-1.)*relief;
    #else
      float texel=1.5/float(textureSize(map,0).x);
      vec2 slope=-vec2(texture2D(map,vMapUv+vec2(texel,0.)).g-texture2D(map,vMapUv-vec2(texel,0.)).g,
        texture2D(map,vMapUv+vec2(0.,texel)).g-texture2D(map,vMapUv-vec2(0.,texel)).g)*relief/(texel*surface.x*2.);
    #endif
      normal=normalize(normal+(across*slope.x+along*slope.y)*seen);
    }`,
            )
            .replace(
              '#include <opaque_fragment>',
              `#ifdef GLOSS
    // A soft grazing sheen, stronger where the surface is worn smooth.
    float graze=pow(1.-abs(dot(normalize(vViewPosition),normal)),4.);
    outgoingLight+=gloss*graze*vec3(.55,.62,.7)*(.5+.5*luma/grey);
    #endif
    #include <opaque_fragment>`,
            )
            .replace('#include <lights_lambert_pars_fragment>', '#include <lights_lambert_pars_fragment>')
      }
      const key = JSON.stringify([size, contrast, chroma, rotate, relief, gloss, grass, round, map.id])
      mat.customProgramCacheKey = () => key
      return mat
    }
    const mat = make(false)
    mat.userData.round = make(true)
    finishes.push(mat)
    return mat
  }
  // Painted parts with no photo of their own still need rounded edges and a trace of texture.
  function painted(round) {
    const mat = new T.MeshLambertMaterial({ color: 0xffffff })
    mat.onBeforeCompile = (s) => {
      s.vertexShader =
        'attribute vec3 inset; varying vec3 spot;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n spot=(instanceMatrix*vec4(position,1.)).xyz;' + (round ? '' : bevel),
        )
      s.fragmentShader =
        `varying vec3 spot;
        float speck(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);
          #define H(o) fract(sin(dot(i+o,vec3(12.98,78.23,37.71)))*4375.5)
          return mix(mix(mix(H(vec3(0,0,0)),H(vec3(1,0,0)),f.x),mix(H(vec3(0,1,0)),H(vec3(1,1,0)),f.x),f.y),
            mix(mix(H(vec3(0,0,1)),H(vec3(1,0,1)),f.x),mix(H(vec3(0,1,1)),H(vec3(1,1,1)),f.x),f.y),f.z);}\n` +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
        diffuseColor.rgb*=.93+.09*speck(spot*2.7)+.05*speck(spot*31.);`,
        )
    }
    mat.customProgramCacheKey = () => 'painted' + round
    return mat
  }
  const plain = painted(false)
  plain.userData.round = painted(true)
  const lookup = new Map()
  const apply = (m, ...colors) => colors.forEach((c) => lookup.set(c, m))
  const [red, london, dark, ashlar, render, slate, lawn] = Object.keys(photo).map((k) => photos[k])
  // Brick bonds are scaled to real courses of about 75 mm.
  apply(finish(red[0], 1.5, { normal: red[1], relief: 0.9, chroma: 0.7 }),
    0xae6849, 0xa96b55, 0xb37450, 0x9e624b, 0xb08570, 0x9f6752, 0xbd7859)
  apply(finish(dark[0], 1.7, { normal: dark[1], relief: 0.9, chroma: 0.6, contrast: 0.8 }), 0x945336)
  apply(finish(london[0], 1.65, { normal: london[1], relief: 0.9, chroma: 0.75, contrast: 0.85 }),
    0xbb8974, 0xb48063, 0xbb8466, 0xbb9375, 0xb7977a, 0xc39476, 0xc59071, 0xc59162)
  apply(finish(ashlar[0], 2.6, { normal: ashlar[1], relief: 0.8, chroma: 0.6 }), 0xe1c49d, 0xcdb995, 0xcab398, 0xd9cfb6)
  apply(finish(render[0], 1.4, { normal: render[1], relief: 0.8, contrast: 1.5 }),
    0xe8dfca, 0xebe5d7, 0xe2d6bf, 0xb7afa1, 0xc58a71, 0xfff9e8, 0xc5c2b0)
  apply(finish(slate[0], 2.4, { normal: slate[1], relief: 0.9, contrast: 0.75 }), 0x39434b, 0x39434e)
  apply(finish(lawn[0], 1.9, { normal: lawn[1], relief: 0.8, chroma: 0.35, contrast: 1.25, grass: true }), 0x75924d, 0x618446)
  apply(finish(asphalt, 1.9, { relief: 1.3, contrast: 2.3, gloss: 0.09 }), 0x55565a, 0x777976)
  apply(finish(concrete, 2.2, { relief: 0.5, contrast: 0.6 }), 0xcac4b9, 0xcac5bc, 0xb3ad9f)
  apply(finish(slabs, 3.36, { relief: 1.6, contrast: 1.25, chroma: 0.55, gloss: 0.05 }), 0xb8ae9f)
  apply(finish(wood, 1.7, { rotate: true, relief: 0.6, contrast: 0.7, gloss: 0.06 }), 0xb97a49, 0xc58958, 0xb17244, 0x87462a, 0xaf7040)
  apply(finish(wood, 1.5, { relief: 0.6, contrast: 0.7, gloss: 0.06 }), 0xad794d, 0xbba779, 0xdac9ad, 0xc5a179, 0x957456, 0xb38b53)
  apply(finish(wall, 1.6, { relief: 0.5 }), 0xebe7e3, 0xfaf9f3)
  apply(finish(wall, 0.65, { relief: 0.4, contrast: 0.8, gloss: 0.12 }), 0x48474a, 0x212326, 0x303236, 0x484848, 0xc8c6c1)
  return { lookup, plain, uniforms: { stone: { value: stone }, grain: { value: grain } }, photos, finish }
}

function average(image) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 16
  const c = canvas.getContext('2d', { willReadFrequently: true })
  c.drawImage(image, 0, 0, 16, 16)
  const { data } = c.getImageData(0, 0, 16, 16)
  const sum = [0, 0, 0]
  for (let i = 0; i < data.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += data[i + k] / 255 / 256
  return new T.Vector3(...sum)
}

// Screen-space contact shadows using the depth already rendered by the shop camera.
export function ambientPass(renderer, camera) {
  const size = new T.Vector2()
  const target = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: mobile ? 0 : 4, depthTexture: new T.DepthTexture(1, 1) })
  const uniforms = {
    climate,
    beams,
    weather,
    skyLight,
    indoors: { value: false },
    lampField: { value: null },
    invView: { value: camera.matrixWorld },
    frame: { value: target.texture },
    depthMap: { value: target.depthTexture },
    invP: { value: camera.projectionMatrixInverse },
    screen: { value: size },
  }
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: cover + ambient,
    }),
  )
  quad.frustumCulled = false
  const flat = new T.Camera()
  let shown
  const draw = (scene, view = camera) => {
    // Each place keeps its own cached shadow map. Refresh it on arrival.
    if (shown !== scene) renderer.shadowMap.needsUpdate = true
    shown = scene
    scene.userData.followSun?.(view)
    uniforms.lampField.value = scene.userData.lampField || null
    uniforms.indoors.value = !!scene.userData.apartment
    uniforms.invView.value = view.matrixWorld
    uniforms.invP.value = view.projectionMatrixInverse
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x, size.y)
    renderer.setRenderTarget(target)
    renderer.render(scene, view)
    renderer.setRenderTarget(null)
    renderer.render(quad, flat)
  }
  draw.prepare = (scene, view, pace) => warmUp(renderer, target, scene, view, pace)
  return draw
}

import street from '../assets/surfaces/urban_street_01_1k.hdr'
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js'
let sky
export function roadSky() {
  if (sky) return sky
  const { data, width, height, type } = new RGBELoader().parse(street.buffer)
  const map = new T.DataTexture(data, width, height, T.RGBAFormat, type)
  map.minFilter = map.magFilter = T.LinearFilter
  map.flipY = true
  map.needsUpdate = true
  map.mapping = T.EquirectangularReflectionMapping
  sky = map
  return sky
}
