import * as T from 'three'
import { unzip } from './unzip.js'
import { climate } from './seasons.js'
import { mobile } from './mobile.js'
import packed from '../assets/trees.gz'

export const chaseFoliage = { value: false }

// Undo the difference and byte-plane packing used by the baked plant meshes.
function unpack(bytes, [start, length], Type, size) {
  const wide = Type.BYTES_PER_ELEMENT === 2,
    count = length / Type.BYTES_PER_ELEMENT,
    rows = count / size
  const out = new (wide ? Uint16Array : Uint8Array)(count)
  let at = start
  for (let c = 0; c < size; c++) {
    let last = 0
    for (let i = 0; i < rows; i++) {
      last += wide ? bytes[at + i] | (bytes[at + rows + i] << 8) : bytes[at + i]
      out[i * size + c] = last
      last = out[i * size + c]
    }
    at += rows * (wide ? 2 : 1)
  }
  return new Type(out.buffer)
}

async function picture(bytes, [start, length], colour, repeat) {
  const blob = new Blob([bytes.subarray(start, start + length)], { type: 'image/webp' })
  const image = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
  const map = new T.Texture(image)
  map.flipY = false
  if (colour) map.colorSpace = T.SRGBColorSpace
  if (repeat) map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

// Leaves from both sides take the light of the crown they belong to, not of the single card.
const crownNormal = 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'

function leafMaterial(map, clock, name) {
  const evergreen = name === 'box' || name === 'hydrangea'
  const mat = new T.MeshLambertMaterial({ map, vertexColors: true, side: T.DoubleSide, alphaTest: 0.36 })
  mat.color.setScalar(1.12)
  mat.customProgramCacheKey = () => 'leaf' + evergreen + (name === 'cherry')
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.climate = climate
    shader.uniforms.chaseFoliage = chaseFoliage
    shader.uniforms.windTime = clock
    shader.fragmentShader =
      'uniform bool chaseFoliage; uniform vec4 climate;\n' +
      shader.fragmentShader
        .replace('#include <normal_fragment_begin>', crownNormal)
        .replace(
          '#include <color_fragment>',
          `
  #include <color_fragment>
  // Fade only nearby leaves between the chase camera and the car.
  if(chaseFoliage){
    float depth=1./gl_FragCoord.w;
    float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    if(depth<5.5+noise*1.7)discard;
  }
  float leaf=dot(diffuseColor.rgb,vec3(.26,.65,.09));
  ${name === 'cherry' ? 'if(climate.w>.5&&diffuseColor.r>diffuseColor.g)diffuseColor.rgb=vec3(.4,.62,.17)*leaf*.62;' : ''}
  ${
    evergreen
      ? 'if(climate.w>2.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.91,.97),.55*smoothstep(.02,.2,leaf));'
      : `
  if(climate.w<.5&&diffuseColor.g>diffuseColor.r)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,1.5,.36)*leaf,.5);
  if(climate.w>1.5)diffuseColor.rgb=mix(vec3(2.3,.42,.05),vec3(2.4,1.35,.12),smoothstep(.03,.24,leaf))*leaf;
  if(climate.w>2.5)diffuseColor.rgb=mix(vec3(.025,.042,.061),vec3(.83,.91,.97),smoothstep(.005,.19,leaf));`
  }`,
        )
    shader.vertexShader =
      'uniform float windTime;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
 #include <begin_vertex>
 float phase=position.x*1.7+position.z*1.15+modelMatrix[3].x;
 float sway=smoothstep(.2,3.4,position.y);
 transformed.x+=sway*(sin(phase+windTime*1.5)*.03+sin(windTime*.81+phase*.25)*.05);
 transformed.z+=sway*.03*sin(windTime*2.2+position.y*3.+phase);
 `,
      )
  }
  return mat
}

// Read the plants baked by TreeGen. Alpha-cutout foliage stays in the depth pass so the
// sun shines through gaps between individual leaves.
export async function woodland() {
  const bytes = new Uint8Array(await unzip(packed))
  const head = new DataView(bytes.buffer).getUint32(0, true)
  const body = bytes.subarray(4 + head)
  const clock = { value: 0 },
    models = {}
  await Promise.all(
    JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + head))).map(async (plant) => {
      const [bark, relief, leaf] = await Promise.all([
        picture(body, plant.maps.bark, true, true),
        mobile ? null : picture(body, plant.maps.barkNormal, false, true),
        picture(body, plant.maps.leaf, true, false),
      ])
      const materials = [
        new T.MeshLambertMaterial({ map: bark, normalMap: relief, vertexColors: true }),
        leafMaterial(leaf, clock, plant.name),
      ]
      // Phones begin with the middle level.
      const levels = mobile && plant.levels.length > 2 ? plant.levels.slice(1) : plant.levels
      models[plant.name] = levels.map((parts) =>
        parts.map((part, i) => {
          const g = new T.BufferGeometry()
          const floats = (v, scale) => Float32Array.from(v, (n) => n * scale)
          g.setAttribute('position', new T.BufferAttribute(floats(unpack(body, part.position, Int16Array, 3), part.pm / 32767), 3))
          g.setAttribute('uv', new T.BufferAttribute(floats(unpack(body, part.uv, Int16Array, 2), part.um / 32767), 2))
          g.setAttribute('normal', new T.BufferAttribute(unpack(body, part.normal, Int8Array, 3), 3, true))
          g.setAttribute('color', new T.BufferAttribute(floats(unpack(body, part.color, Uint8Array, 3), part.cm / 255), 3))
          g.setIndex(new T.BufferAttribute(unpack(body, part.index, Uint16Array, 1), 1))
          g.computeBoundingSphere()
          return [g, materials[i]]
        }),
      )
    }),
  )
  let seed = 317
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function grow(scene, name, x, y, z, distances) {
    const plant = new T.LOD()
    plant.name = name
    plant.position.set(x, y, z)
    plant.rotation.y = rand() * 6.28
    models[name].forEach((parts, i) => {
      const level = new T.Group()
      for (const [geo, mat] of parts) {
        const mesh = new T.Mesh(geo, mat)
        mesh.castShadow = mesh.receiveShadow = true
        level.add(mesh)
      }
      plant.addLevel(level, distances[i], 0.08)
    })
    scene.add(plant)
    return plant
  }
  // Street trees keep a high, narrow crown so buses and cars pass underneath.
  const kinds = ['plane', 'birch', 'lime', 'maple', 'cherry']
  const width = { plane: 0.5, birch: 0.92, lime: 0.62, maple: 0.62, cherry: 1 }
  function plant(scene, x, z, variant, scale, y = 0, wallClearance = Infinity) {
    const name = typeof variant === 'string' ? variant : variant === 0 && rand() > 0.5 ? 'maple' : kinds[variant]
    const tree = grow(scene, name, x, y, z, mobile ? [0, 26] : [0, 19, 46])
    const h = scale < 0.7 ? scale : 0.92 + (scale - 0.8) * 0.4
    tree.scale.set(h * width[name] * (0.92 + 0.16 * rand()), h, h * width[name] * (0.92 + 0.16 * rand()))
    // Fit the rotated canopy and trunk inside the setback from the shop wall.
    // Reserve enough space for the wind displacement in the foliage shader.
    if (Number.isFinite(wallClearance)) {
      const a = tree.rotation.y,
        c = Math.cos(a) * tree.scale.x,
        s = Math.sin(a) * tree.scale.z
      let reach = 0
      for (const level of models[name])
        for (const [g] of level) {
          const v = g.attributes.position
          for (let i = 0; i < v.count; i++)
            reach = Math.max(reach, -Math.sign(x) * (c * v.getX(i) + s * v.getZ(i)))
        }
      const fit = Math.min(1, (wallClearance - 0.22) / Math.max(0.001, reach))
      tree.scale.x *= fit
      tree.scale.z *= fit
    }
    return tree
  }
  function shrub(scene, name, x, y, z, scale, wide = scale) {
    const bush = grow(scene, name, x, y, z, mobile ? [0, 9] : [0, 15])
    bush.scale.set(wide * (0.9 + rand() * 0.2), scale * (0.9 + rand() * 0.2), wide * (0.9 + rand() * 0.2))
    bush.addLevel(new T.Object3D(), mobile ? 34 : 62)
    return bush
  }
  return { plant, shrub, clock }
}
