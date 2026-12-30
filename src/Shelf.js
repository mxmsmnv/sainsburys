import { Matrix4, Raycaster } from 'three'

export class Shelf {
  raycaster = new Raycaster()
  #hidden = new Matrix4().makeScale(0, 0, 0)
  constructor(targets, invalidate) {
    this.targets = targets
    this.invalidate = invalidate
  }
  show = (item, visible) => {
    item.taken = !visible
    const parts = item.shadow ? [...item.parts, item.shadow] : item.parts
    for (const part of parts) {
      part.mesh.setMatrixAt(part.i, visible ? part.matrix : this.#hidden)
      part.mesh.instanceMatrix.needsUpdate = true
    }
    this.invalidate()
  }
  pick(player, camera, x, y) {
    this.raycaster.setFromCamera({ x, y }, camera)
    const nearby = this.targets.filter((hit) => {
      const o = hit.userData.item
      return (
        !o.taken && player.distanceToSquared(o.pos) < 36 && o.normal.dot(player) > o.normal.dot(o.pos)
      )
    })
    let item = this.raycaster.intersectObjects(nearby, false)[0]?.object.userData.item
    // Tins, bars and biscuits can have several items stacked above the hit.
    while (item?.above && !item.above.taken) item = item.above
    return item
  }
}
