import * as T from 'three'
import { store } from './londonMesh.js'

export const bearing = 0.72
const c = Math.cos(bearing),
  s = Math.sin(bearing)
export function pavement(side, depth) {
  return [store[0] + c * side + s * depth, store[1] - s * side + c * depth]
}
export function doorway(x, z) {
  return [(x - store[0]) * c - (z - store[1]) * s, (x - store[0]) * s + (z - store[1]) * c]
}

// Both sides share one off-axis view. The near plane cuts away everything
// between the viewer and the glass, including the old forecourt.
export function passage(renderer, street, shop) {
  const view = new T.PerspectiveCamera()
  const target = new T.WebGLRenderTarget(768, 448)
  const surface = new T.MeshBasicMaterial({ map: target.texture })
  function windowPane(scene, w, h, x, z, a) {
    const pane = new T.Mesh(new T.PlaneGeometry(w, h), surface)
    pane.position.set(x, h / 2, z)
    pane.rotation.y = a
    pane.visible = false
    scene.add(pane)
    return pane
  }
  const front = windowPane(street, 3.44, 2.62, ...pavement(0, 0.41), bearing)
  const back = windowPane(shop, 19, 3.65, 0, 1.02, Math.PI)
  function draw(scene, pane, offset, height, distance) {
    const { width, height: h } = pane.geometry.parameters
    const d = Math.max(0.04, distance)
    view.projectionMatrix.makePerspective(
      -width / 2 - offset,
      width / 2 - offset,
      h - height,
      -height,
      d,
      220,
    )
    view.projectionMatrixInverse.copy(view.projectionMatrix).invert()
    const previous = renderer.getRenderTarget()
    front.visible = back.visible = false
    renderer.setRenderTarget(target)
    renderer.render(scene, view)
    renderer.setRenderTarget(previous)
    pane.visible = true
  }
  return {
    outside(cam) {
      back.visible = false
      const { x, y, z } = cam.position
      const [side, depth] = doorway(x, z)
      if (depth <= 0.41 || Math.hypot(side, depth) > 24) return
      if (front.visible && depth > 3 && Math.cos(cam.rotation.y - bearing) < -0.8) return
      view.position.set(side, y, depth)
      view.rotation.y = 0
      draw(shop, front, side, y, depth - 0.41)
    },
    inside(p, enabled, yaw) {
      back.visible = enabled && p.z < 1.02
      if (!back.visible || p.z < -10 || (p.z < -1 && Math.cos(yaw) > 0.93)) return
      const [x, z] = pavement(p.x, p.z)
      view.position.set(x, p.y, z)
      view.rotation.y = bearing + Math.PI
      draw(street, back, -p.x, p.y, 1.02 - p.z)
    },
    clear() {
      front.visible = back.visible = false
    },
  }
}
