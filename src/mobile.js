// iPadOS can advertise a desktop user agent. Do not use viewport width alone.
export const mobile =
  typeof navigator !== 'undefined' &&
  (/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))

// Paint in the original coordinate space so pack crops, text and atlas UVs
// stay aligned. Allocate the smaller backing store before obtaining a context.
export function canvasSize(w, h, compact = mobile) {
  const scale = compact
    ? Math.min(0.5, 1536 / Math.max(w, h), (w * h > 4000000 ? 1024 : 256) / Math.sqrt(w * h))
    : 1
  return [Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale))]
}

export function compactImage(image, limit) {
  const scale = limit / Math.max(image.width, image.height)
  if (!mobile || scale >= 1) return image
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw Error('Insufficient canvas memory')
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas
}

export function mobileMap(map, limit) {
  if (mobile) {
    map.image = compactImage(map.image, limit)
    map.needsUpdate = true
  }
  return map
}
