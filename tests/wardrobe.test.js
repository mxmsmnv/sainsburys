import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { changeSeason, dress, sleeveColour } from '../src/wardrobe.js'

function mannequin(scene, name, options) {
  const bones = ['hips', 'neck', 'head', 'hand_L', 'forearm_L'].map((name) => {
    const bone = new T.Bone()
    bone.name = name
    return bone
  })
  const mesh = new T.SkinnedMesh(new T.BufferGeometry(), [new T.MeshStandardMaterial()])
  mesh.name = name
  mesh.add(...bones)
  mesh.bind(new T.Skeleton(bones))
  scene.add(mesh)
  dress(mesh, options)
  return (name) => mesh.skeleton.getBoneByName(name).children.filter((c) => c.visible).length
}
test('Season changes update stationary actors and sleeves, without putting hats over helmets', () => {
  const scene = new T.Scene()
  const child = mannequin(scene, 'Male_Child_01')
  const cyclist = mannequin(scene, 'Sports_Male_04', { cyclist: true })
  const colours = new Set()
  for (const i of [0, 1, 2, 3, 1]) {
    changeSeason(scene, i)
    colours.add(sleeveColour())
    assert.equal(child('head'), i === 3 ? 3 : 0)
    assert.equal(child('neck'), Number(i >= 2))
    assert.equal(cyclist('head'), 0)
    if (i === 3) assert.equal(mannequin(scene, 'Male_Adult_12')('head'), 2)
  }
  assert.equal(colours.size, 4)
})
