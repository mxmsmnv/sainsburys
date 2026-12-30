// The entrance also opens for NPCs when the listener is several streets away.
export function doorVolume(listener, source) {
  if (!listener || !source) return 0
  if (source.chiller && (listener.z >= 0 || listener.x * source.x < 0)) return 0
  const distance = Math.hypot(listener.x - source.x, listener.z - source.z)
  const near = source.chiller ? 1.65 : 2.45
  const far = source.chiller ? 3.1 : 5.65
  const t = Math.max(0, Math.min(1, (far - distance) / (far - near)))
  return t * t * (3 - 2 * t)
}
