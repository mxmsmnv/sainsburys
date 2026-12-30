import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import bakery from '../assets/surfaces/bakery-display-case.glb.gz'
import { unzip } from './unzip.js'

// The CC0 kernelCAD model has separate meshes for each cake, tray and fitting.
// Batch its opaque vertex colours and glass once and instance across the district.
export async function loadBakeryCase() {
  const { scene } = await new GLTFLoader().parseAsync(await unzip(bakery), '')
  scene.updateMatrixWorld(true)
  const fittings = [],
    panes = []
  scene.traverse((part) => {
    if (!part.isMesh) return
    const group = /^(front|end)-glass/.test(part.name) ? panes : fittings
    group.push(part.geometry.applyMatrix4(part.matrixWorld))
  })
  return [
    [mergeGeometries(fittings), new T.MeshLambertMaterial({ vertexColors: true })],
    [
      mergeGeometries(panes),
      new T.MeshBasicMaterial({
        color: 0xe2f6ff,
        transparent: true,
        opacity: 0.13,
        depthWrite: false,
      }),
    ],
  ]
}
