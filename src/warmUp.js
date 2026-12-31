import * as T from 'three'

// The first look at a new place makes the browser build its shaders and send its textures.
// For the flat that was one frame of twelve seconds in Firefox. Here each material is drawn
// alone into a tiny picture, with pauses between, so the game goes on in the meantime.
const hidden = 7
const pause = (ms) => new Promise((next) => setTimeout(next, ms))
const drawable = (o) => o.isMesh || o.isPoints || o.isLine || o.isSprite

// Objects with the same key share their shaders.
export function shaderKey(o) {
  const materials = [o.material].flat().map((m) => m.uuid)
  return [...materials, !!o.isInstancedMesh, !!o.instanceColor, !!o.isSkinnedMesh, o.receiveShadow, Object.keys(o.geometry.attributes).sort(), !!o.geometry.morphAttributes?.position].join()
}

// Draw one object and nothing else. Lights still count, because they are part of each shader.
function alone(object, draw) {
  const undo = []
  const set = (o, key, value) => {
    const was = o[key]
    undo.push(() => (o[key] = was))
    o[key] = value
  }
  for (let o = object; o; o = o.parent) if (!o.visible) set(o, 'visible', true)
  set(object, 'frustumCulled', false)
  set(object.layers, 'mask', 1 << hidden)
  try {
    draw()
  } finally {
    undo.reverse().forEach((step) => step())
  }
}

// pace() returns true when the player is waiting, and the pauses become as short as possible.
export async function warmUp(renderer, like, scene, view, pace = () => false) {
  const target = new T.WebGLRenderTarget(4, 4, { type: like.texture.type, samples: like.samples, depthTexture: new T.DepthTexture(4, 4) })
  // Reflections are drawn without smoothing, which counts as another pipeline.
  const plain = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType })
  const eye = view.clone()
  const shadows = renderer.shadowMap
  const render = (camera, to, shadow) => {
    const previous = renderer.getRenderTarget(),
      { autoUpdate, needsUpdate } = shadows
    shadows.autoUpdate = false
    shadows.needsUpdate = shadow
    renderer.setRenderTarget(to)
    try {
      renderer.render(scene, camera)
    } finally {
      renderer.setRenderTarget(previous)
      shadows.autoUpdate = autoUpdate
      shadows.needsUpdate = needsUpdate
    }
  }
  const first = new Map()
  scene.traverse((o) => {
    if (o.isLight) o.layers.enable(hidden)
    // Mirrors draw the whole room again. The last step takes care of them.
    if (drawable(o) && o.material && !o.isReflector) first.set(shaderKey(o), o)
  })
  eye.layers.set(hidden)
  scene.userData.warming = true
  try {
    for (const o of first.values()) {
      for (const to of like.samples ? [target, plain] : [plain]) {
        const from = performance.now()
        alone(o, () => render(eye, to, false))
        const spent = performance.now() - from
        await pause(pace() ? 0 : Math.min(260, 16 + spent * 1.5))
      }
    }
    render(view, target, true)
    await pause(16)
    scene.userData.warming = false
    render(view, target, false)
  } finally {
    scene.userData.warming = false
    target.dispose()
    plain.dispose()
  }
}
