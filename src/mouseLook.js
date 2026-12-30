// Pointer lock is requested only from a user gesture. Escape remains browser-owned.
export function mouseLook(canvas, available, turn, note) {
  const button = document.getElementById('mouseLook')
  const locked = () => document.pointerLockElement === canvas
  let pending = false
  function sync() {
    pending = false
    button.innerHTML = locked() ? '<kbd>Esc</kbd> Cursor' : '<kbd>Q</kbd> Mouse look'
    button.setAttribute('aria-pressed', String(locked()))
  }
  function unavailable() {
    if (!pending) return
    pending = false
    note('Mouse look unavailable · Drag to look')
  }
  function start() {
    if (pending || locked() || !available()) return
    pending = true
    if (!canvas.requestPointerLock) return unavailable()
    try {
      canvas.requestPointerLock()?.catch(unavailable)
    } catch {
      unavailable()
    }
  }
  function release() {
    if (locked()) document.exitPointerLock()
  }
  function toggle() {
    if (locked()) release()
    else start()
  }
  button.onclick = () => { button.blur(); toggle() }
  document.addEventListener('pointerlockchange', sync)
  document.addEventListener('pointerlockerror', unavailable)
  document.addEventListener('mousemove', event => {
    if (locked() && available()) turn(event.movementX, event.movementY, event.buttons)
  })
  window.addEventListener('blur', release)
  sync()
  return { locked, start, release, toggle }
}
