import argos from '../assets/argos.svg'

// The Argos roundel, drawn once from its vector paths.
let badge
export function argosBadge(texture) {
  return (badge ??= texture(768, 526, (c) => {
    c.scale(768 / 341.2, 526 / 233.4)
    const doc = new DOMParser().parseFromString(argos, 'image/svg+xml')
    for (const path of doc.querySelectorAll('path')) {
      c.save()
      const move = path.parentElement.getAttribute('transform')
      if (move) c.translate(...move.match(/[-.\d]+/g).map(Number))
      c.fillStyle = path.getAttribute('fill')
      c.fill(new Path2D(path.getAttribute('d')))
      c.restore()
    }
  }))
}
