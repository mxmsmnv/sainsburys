import * as T from 'three'
import { unzip } from './unzip.js'
import { climate } from './seasons.js'
import packed from '../assets/trees.gz'

export const chaseFoliage = { value: false }

// Read the six compact mesh buffers baked by TreeGen. Keep alpha-cutout foliage
// in the depth pass so the sun shines through gaps between individual leaves.
export async function woodland() {
  const bytes = await unzip(packed)
  let cursor = 0
  function take(type, n) {
    const end = cursor + type.BYTES_PER_ELEMENT * n
    const chunk = new type(bytes.slice(cursor, end))
    cursor = end
    return chunk
  }
  const clock = { value: 0 },
    models = []
  for (let i = 0; i < 6; i++) {
    const leaf = i % 2 === 1
    const [n, count, w, h] = take(Uint32Array, 4)
    const map = new T.DataTexture(take(Uint8Array, w * h * 4), w, h)
    map.colorSpace = T.SRGBColorSpace
    if (!leaf) map.wrapT = map.wrapS = T.RepeatWrapping
    map.generateMipmaps = true
    map.magFilter = T.LinearFilter
    map.minFilter = T.LinearMipmapLinearFilter
    map.needsUpdate = true
    const geo = new T.BufferGeometry()
    geo.setAttribute(
      'position',
      new T.BufferAttribute(
        Float32Array.from(take(Int16Array, n * 3), (v) => v / 1700),
        3,
      ),
    )
    geo.setAttribute(
      'uv',
      new T.BufferAttribute(
        Float32Array.from(take(Int16Array, n * 2), (v) => v / (leaf ? 30000 : 800)),
        2,
      ),
    )
    geo.setIndex(new T.BufferAttribute(take(Uint16Array, count), 1))
    geo.setAttribute('normal', new T.BufferAttribute(take(Int8Array, n * 3), 3, true))
    geo.setAttribute('color', new T.BufferAttribute(take(Uint8Array, n * 3), 3, true))
    const mat = new T.MeshLambertMaterial({
      map,
      vertexColors: true,
      side: leaf ? T.DoubleSide : T.FrontSide,
      alphaTest: leaf ? 0.33 : 0,
    })
    if (leaf) {
      mat.color.setRGB(1.38, 1.26, 1.09)
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.climate = climate
        shader.uniforms.chaseFoliage = chaseFoliage
        shader.fragmentShader =
          'uniform bool chaseFoliage; uniform vec4 climate;\n' +
          shader.fragmentShader.replace(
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
  if(climate.w<.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.97,1.71,.38)*leaf,.64);
  if(climate.w>1.5)diffuseColor.rgb=mix(vec3(2.56,.39,.044),vec3(2.9,1.45,.095),smoothstep(.027,.26,leaf))*leaf;
  if(climate.w>2.5)diffuseColor.rgb=mix(vec3(.025,.042,.061),vec3(.83,.91,.97),smoothstep(.005,.19,leaf));
 `,
          )
        shader.uniforms.windTime = clock
        shader.vertexShader =
          'uniform float windTime;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            `
 #include <begin_vertex>
 float phase=position.x*1.7+position.z*1.15+modelMatrix[3].x;
 transformed.x+=sin(phase+windTime*1.5)*.039+sin(windTime*.81+phase*.25)*.061;
 transformed.z+=.034*sin(windTime*2.2+position.y*3.+phase);
 `,
          )
      }
    }
    models.push([geo, mat])
  }
  let seed = 317
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function plant(scene, x, z, variant, scale, y = 0, wallClearance = Infinity) {
    const tree = new T.Group()
    tree.position.set(x, y, z)
    tree.rotation.y = rand() * 6.28
    tree.scale.set(scale * (0.58 + 0.19 * rand()), scale, scale * (0.63 + 0.17 * rand()))
    for (const [geo, mat] of models.slice(2 * variant, 2 * variant + 2)) {
      const mesh = new T.Mesh(geo, mat)
      mesh.castShadow = mesh.receiveShadow = true
      tree.add(mesh)
    }
    // Fit the rotated canopy and trunk inside the setback from the shop wall.
    // Reserve enough space for the wind displacement in the foliage shader.
    if (Number.isFinite(wallClearance)) {
      const a = tree.rotation.y,
        c = Math.cos(a) * tree.scale.x,
        s = Math.sin(a) * tree.scale.z
      let reach = 0
      for (const mesh of tree.children) {
        const v = mesh.geometry.attributes.position
        for (let i = 0; i < v.count; i++)
          reach = Math.max(reach, -Math.sign(x) * (c * v.getX(i) + s * v.getZ(i)))
      }
      const fit = Math.min(1, (wallClearance - 0.22) / Math.max(0.001, reach))
      tree.scale.x *= fit
      tree.scale.z *= fit
    }
    scene.add(tree)
    return tree
  }
  return { plant, clock }
}
