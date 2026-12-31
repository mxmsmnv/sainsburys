import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { unzip } from './unzip.js'
import appliances from '../assets/home/appliances.glb.gz'
import furniture from '../assets/home/furniture.glb.gz'
import decor from '../assets/home/decor.glb.gz'
import toys from '../assets/home/toys.glb.gz'

// Scanned and modelled household appliances, furniture and toys. Each stands on y = 0 with its front facing +z.
// Built-in units have the front plane at z = 0, small ones are centred on their footprint.
const parts = new Map()
export async function loadAppliances() {
  await Promise.all([appliances, furniture, decor, toys].map(unpack))
}
async function unpack(packed) {
  const { scene } = await new GLTFLoader().parseAsync(await unzip(packed), '')
  scene.traverse((mesh) => {
    if (!mesh.isMesh) return
    const [name, part] = mesh.name.split('__')
    const m = mesh.material
    if (packed === appliances) m.envMapIntensity = m.metalness > 0.4 ? 1.5 : 1
    for (const map of [m.map, m.normalMap, m.roughnessMap]) if (map) map.anisotropy = 4
    // Coated steel is never a perfect mirror. Clear plastic keeps its own opacity.
    if (m.opacity < 1) m.depthWrite = false
    else if (name !== 'microwave' && !m.name.endsWith('lambert2')) m.transparent = false
    mesh.castShadow = mesh.receiveShadow = m.opacity === 1
    if (!parts.has(name)) parts.set(name, [])
    parts.get(name).push({ mesh, part: part.split('_')[0] })
  })
}
export function appliance(name, only) {
  const group = new T.Group()
  group.name = name
  for (const { mesh, part } of parts.get(name)) if (!only || only === part) group.add(mesh.clone())
  return group
}
