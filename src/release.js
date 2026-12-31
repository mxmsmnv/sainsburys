import * as T from 'three'

// A texture keeps its canvas or decoded photo after the graphics card has its own copy.
// Over a gigabyte of such originals used to stay in memory. Drop each one shortly after
// the upload. Pictures that are redrawn or read later are marked with keep().
const waiting = new Map()
let timer = 0
const heavy = (image) =>
  (typeof HTMLCanvasElement !== 'undefined' && image instanceof HTMLCanvasElement) ||
  (typeof HTMLImageElement !== 'undefined' && image instanceof HTMLImageElement) ||
  (typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap)

export function keep(map) {
  map.source.keep = true
  return map
}

function stub(image) {
  const small = document.createElement('canvas')
  small.width = small.height = 1
  small.getContext('2d').drawImage(image, 0, 0, 1, 1)
  // Tests look for this mark to catch a second upload of a picture that has gone.
  small.released = image.released = true
  // Waiting for garbage collection is not enough: Firefox holds on to canvases and decoded photos.
  if (image instanceof HTMLCanvasElement) image.width = image.height = 1
  else if (image instanceof HTMLImageElement) image.removeAttribute('src')
  else image.close()
  return small
}
function sweep() {
  timer = 0
  for (const [source, version] of waiting) {
    waiting.delete(source)
    if (source.keep || source.version !== version || !heavy(source.data) || source.data.released) continue
    source.data = stub(source.data)
  }
}
function uploaded(texture) {
  const { source } = texture
  if (source.keep || !heavy(source.data)) return
  waiting.set(source, source.version)
  timer ||= setTimeout(sweep, 1500)
}
// Three.js calls onUpdate after every upload, and assigns null to it in each constructor.
Object.defineProperty(T.Texture.prototype, 'onUpdate', { configurable: true, get: () => uploaded, set() {} })
