import { mobileMap, mobile } from './mobile.js'
import red from '../assets/surfaces/red_brick_03.webp'
import path from '../assets/surfaces/rectangular_paving.webp'
import * as T from 'three'
import tiles from '../assets/surfaces/terrazzo_tiles_diff_1k.webp'
import rough from '../assets/surfaces/terrazzo_tiles_rough_1k.webp'
import plaster from '../assets/surfaces/white_plaster_02_diff_1k.webp'
import timber from '../assets/surfaces/wood_table_001_diff_1k.webp'
import paving from '../assets/surfaces/smooth_concrete_floor_diff_1k.webp'
import road from '../assets/surfaces/clean_asphalt_diff_1k.webp'
import brick from '../assets/surfaces/brick_wall_001_diffuse_1k.webp'
import { cover, climate, beams, weather, skyLight } from './seasons.js'
import ambient from '../assets/ambient.glsl'

// Sample the original JPEG values before applying the store's paint and finish.
export async function surfaces() {
  const loader = new T.TextureLoader()
  const [stone, grain, wall, wood, concrete, asphalt, masonry, facade, slabs] = await Promise.all(
    [tiles, rough, plaster, timber, paving, road, brick, red, path].map(async (src) => {
      const map = mobileMap(await loader.loadAsync(src), 512)
      map.wrapS = map.wrapT = T.RepeatWrapping
      map.anisotropy = 4
      return map
    }),
  )
  function finish(map, size, mean, strength, rotate = false) {
    const mat = new T.MeshLambertMaterial({ map })
    mat.onBeforeCompile = (s) => {
      s.uniforms.surface = { value: new T.Vector4(size, mean, strength, Number(rotate)) }
      s.vertexShader =
        'uniform vec4 surface;\n' +
        s.vertexShader.replace(
          '#include <uv_vertex>',
          `
    #include <uv_vertex>
    vec3 pt=(instanceMatrix*vec4(position,1.)).xyz;
    vec3 axis=abs(normalize(mat3(instanceMatrix)*normal));
    vec2 coord=axis.y>.7?pt.xz:axis.x>axis.z?pt.zy:pt.xy;
    vMapUv=mix(coord,coord.yx,surface.w)/surface.x;
   `,
        )
      s.fragmentShader =
        'uniform vec4 surface;\n' +
        s.fragmentShader.replace(
          '#include <map_fragment>',
          `
    vec3 tex=texture2D(map,vMapUv).rgb;
    float luma=dot(tex,vec3(.299,.587,.114));
    diffuseColor.rgb*=clamp(1.+(luma-surface.y)*surface.z,.24,1.85);
   `,
        )
    }
    return mat
  }
  const lookup = new Map()
  const masonryMat = finish(masonry, 3, 0.44, 2.6)
  for (const c of [
    0xae6849, 0xb08570, 0xb37450, 0xa96b55, 0x9e624b, 0xbb8974, 0xb48063, 0xbb8466, 0xbb9375, 0xb7977a,
    0xc39476,
  ])
    lookup.set(c, masonryMat)
  const apply = (m, ...colors) => colors.forEach((c) => lookup.set(c, m))
  apply(finish(asphalt, 2.8, 0.27, 3.9), 0x55565a, 0x777976)
  apply(finish(concrete, 2.2, 0.254, 2.7), 0xcac4b9, 0xcac5bc, 0xb3ad9f)
  apply(finish(slabs, 3.36, 0.37, 2.7), 0xb8ae9f)
  apply(finish(facade, 1.92, 0.35, 3.1), 0xae6849, 0x945336)
  apply(finish(wood, 1.7, 0.134, 5.6, true), 0xb97a49, 0xc58958, 0xb17244, 0x87462a)
  apply(finish(wood, 1.5, 0.134, 5.2), 0xad794d, 0xbba779, 0xdac9ad, 0xc5a179, 0x957456)
  apply(finish(wall, 1.6, 0.533, 0.94), 0xebe5d7, 0xe8dfca, 0xebe7e3, 0xfaf9f3)
  apply(finish(wall, 0.65, 0.533, 1.25), 0x48474a, 0x212326, 0x303236, 0x484848, 0xc8c6c1)
  return { lookup, uniforms: { stone: { value: stone }, grain: { value: grain } } }
}

// Screen-space contact shadows using the depth already rendered by the shop camera.
export function ambientPass(renderer, camera) {
  const size = new T.Vector2()
  const target = new T.WebGLRenderTarget(1, 1, { samples: mobile ? 0 : 2, depthTexture: new T.DepthTexture(1, 1) })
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
  return (scene, view = camera) => {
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
