import { mobileMap } from './mobile.js'
import * as T from 'three'
import { unzip } from './unzip.js'
import packed from '../assets/people/crowd.gz'

// Adults from the VALID avatar library and three Microsoft Rocketbox children, rebound to the walker's skeleton. Bone names and rest
// orientations match shopper.glb, so its clips and the game's inverse kinematics work unchanged.
const V = (...v) => new T.Vector3(...v)

async function texture(bytes, color) {
  const url = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }))
  try {
    const map = await new T.TextureLoader().loadAsync(url)
    mobileMap(map, 256)
    if (color) map.colorSpace = T.SRGBColorSpace
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.anisotropy = 4
    return map
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function loadFigures(asset) {
  const data = await unzip(packed)
  let offset = 0
  function read(Type, count) {
    const values = new Type(data, offset, count)
    offset = (offset + values.byteLength + 3) & ~3
    return values
  }
  const [length] = read(Uint32Array, 1)
  const { bones, people } = JSON.parse(new TextDecoder().decode(read(Uint8Array, length)))
  const rest = restPose(asset, bones)
  const figures = {}
  await Promise.all(
    people.map(async (info) => {
      const n = info.vertices
      const geometry = new T.BufferGeometry()
      const position = Float32Array.from(read(Int16Array, n * 3), (v) => v / 16000)
      geometry.setAttribute('position', new T.BufferAttribute(position, 3))
      geometry.setAttribute('normal', new T.BufferAttribute(read(Int8Array, n * 3), 3, true))
      const uv = Float32Array.from(read(Int16Array, n * 2), (v) => v * info.uv)
      geometry.setAttribute('uv', new T.BufferAttribute(uv, 2))
      geometry.setAttribute('skinIndex', new T.BufferAttribute(read(Uint8Array, n * 4), 4))
      geometry.setAttribute('skinWeight', new T.BufferAttribute(read(Uint8Array, n * 4), 4, true))
      const total = info.groups.reduce((a, b) => a + b)
      geometry.setIndex(new T.BufferAttribute(read(Uint16Array, total), 1))
      let start = 0
      info.groups.forEach((count, i) => {
        if (count) geometry.addGroup(start, count, i)
        start += count
      })
      const images = Object.entries(info.images).map(([name, size]) => [name, read(Uint8Array, size)])
      const maps = Object.fromEntries(
        await Promise.all(
          images.map(async ([name, bytes]) => [name, await texture(bytes, name !== 'bump')]),
        ),
      )
      const material = [
        new T.MeshStandardMaterial({ map: maps.body, normalMap: maps.bump, roughness: 0.86 }),
        new T.MeshStandardMaterial({ map: maps.head, roughness: 0.68 }),
      ]
      if (maps.hair)
        material.push(
          new T.MeshStandardMaterial({
            map: maps.hair,
            roughness: 0.74,
            alphaTest: 0.42,
            side: T.DoubleSide,
          }),
        )
      figures[info.name] = assemble(asset, bones, rest, info, geometry, material)
    }),
  )
  return figures
}

function restPose(asset, names) {
  asset.scene.updateMatrixWorld(true)
  return new Map(
    names.map((name) => {
      const bone = asset.scene.getObjectByName(name)
      return [
        name,
        {
          parent: bone.parent.name,
          position: bone.getWorldPosition(V()),
          turn: bone.getWorldQuaternion(new T.Quaternion()),
        },
      ]
    }),
  )
}

function assemble(asset, names, rest, info, geometry, material) {
  const scene = new T.Group(),
    joints = new Map(names.map((name, i) => [name, V(...info.joints[i])])),
    bones = new Map()
  for (const name of names) {
    const bone = new T.Bone(),
      { parent, turn } = rest.get(name)
    bone.name = name
    const above = bones.get(parent)
    if (above) {
      const undo = rest.get(parent).turn.clone().invert()
      bone.position.copy(joints.get(name)).sub(joints.get(parent)).applyQuaternion(undo)
      bone.quaternion.copy(undo).multiply(turn)
      above.add(bone)
    } else {
      bone.position.copy(joints.get(name))
      bone.quaternion.copy(turn)
      scene.add(bone)
    }
    bones.set(name, bone)
  }
  const skin = new T.SkinnedMesh(geometry, material)
  skin.name = info.name
  scene.add(skin)
  scene.updateMatrixWorld(true)
  skin.bind(new T.Skeleton([...bones.values()]))
  // Joint angles transfer directly. Scale only the hip travel to this character's leg length.
  const ankle = (at) => at('thigh_L').y - at('foot_L').y
  const stride = ankle((n) => joints.get(n)) / ankle((n) => rest.get(n).position)
  const from = rest.get('hips').position,
    to = joints.get('hips')
  const animations = asset.animations.map((clip) => {
    const tracks = []
    for (const track of clip.tracks) {
      if (track.name.endsWith('.quaternion')) tracks.push(track)
      if (track.name !== 'hips.position') continue
      const hips = track.clone()
      for (let i = 0; i < hips.values.length; i++) {
        const axis = i % 3
        hips.values[i] =
          to.getComponent(axis) + (hips.values[i] - from.getComponent(axis)) * stride
      }
      tracks.push(hips)
    }
    return new T.AnimationClip(clip.name, clip.duration, tracks)
  })
  return { scene, animations, height: info.height }
}

// Shop uniform. Dye the garment above its hem and leave skin, trousers and shoes alone.
export function uniform(skin, color, hem) {
  const cloth = skin.material[0].clone()
  // Hands beyond the cuff are never dyed, whatever the skin tone.
  const at = (name) => {
    const { bones, boneInverses } = skin.skeleton
    return V().setFromMatrixPosition(boneInverses[bones.findIndex((b) => b.name === name)].clone().invert())
  }
  const wrist = at('hand_L')
  const sleeve = wrist.clone().sub(at('forearm_L')).normalize()
  cloth.onBeforeCompile = (shader) => {
    shader.uniforms.dye = { value: new T.Color(color) }
    shader.uniforms.cuff = { value: new T.Vector4(...sleeve, wrist.dot(sleeve) - 0.012) }
    shader.vertexShader =
      'varying float rise; varying float hand; uniform vec4 cuff;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
 rise=position.y; hand=dot(vec3(abs(position.x),position.yz),cuff.xyz)-cuff.w;`,
      )
    shader.fragmentShader =
      'varying float rise; varying float hand; uniform vec3 dye;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
 vec3 base=diffuseColor.rgb;
 float flesh=smoothstep(.1,.22,base.r-base.b)*smoothstep(.22,.4,base.r);
 float weave=.55+1.1*dot(base,vec3(.299,.587,.114));
 diffuseColor.rgb=mix(base,dye*weave,step(${hem.toFixed(3)},rise)*(1.-flesh)*step(hand,0.));`,
      )
  }
  skin.material = [cloth, ...skin.material.slice(1)]
}

export function helmet(color) {
  const shell = new T.MeshStandardMaterial({ color, roughness: 0.32 }),
    dark = new T.MeshStandardMaterial({ color: 0x17191c, roughness: 0.7 })
  const root = new T.Group()
  const part = (geometry, material) => {
    const mesh = new T.Mesh(geometry, material)
    root.add(mesh)
    return mesh
  }
  const profile = new T.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.53)
  part(profile, shell).scale.set(0.103, 0.112, 0.138)
  part(profile.clone(), dark).scale.set(0.099, 0.118, 0.13)
  // Five raised ribs leave dark ventilation channels between them.
  for (let i = -2; i <= 2; i++) {
    const points = []
    for (let k = 0; k <= 12; k++) {
      const a = T.MathUtils.lerp(-1.22, 1.22, k / 12)
      const width = i * 0.037 * Math.cos(a * 0.55)
      const drop = Math.sqrt(Math.max(0.05, 1 - (width / 0.112) ** 2))
      points.push(V(width, 0.123 * Math.cos(a) * drop, 0.146 * Math.sin(a)))
    }
    part(new T.TubeGeometry(new T.CatmullRomCurve3(points), 24, 0.0105, 8), shell)
  }
  for (const s of [-1, 1]) {
    const strap = new T.CatmullRomCurve3([
      V(s * 0.094, 0.005, 0.03),
      V(s * 0.083, -0.09, 0.045),
      V(s * 0.03, -0.152, 0.068),
      V(0, -0.158, 0.071),
    ])
    part(new T.TubeGeometry(strap, 16, 0.0035, 6), dark)
  }
  return root
}
