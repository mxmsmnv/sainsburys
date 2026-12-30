// Holding a pedal or the scene must not start text selection, a callout menu,
// the magnifier or a page zoom. Links and text fields keep their own menus.
export function touchGuard(canvas) {
  const hold = (e) => e.preventDefault()
  for (const el of [canvas, ...['pedals', 'stick'].map((id) => document.getElementById(id))])
    el.addEventListener('touchstart', hold, { passive: false })
  document.addEventListener('contextmenu', (e) => {
    if (!e.target.closest?.('a, input')) e.preventDefault()
  })
  document.addEventListener('selectstart', (e) => {
    const el = e.target.closest ? e.target : e.target.parentElement
    if (!el?.closest('input')) e.preventDefault()
  })
  // Safari sends its own pinch events.
  document.addEventListener('gesturestart', (e) => {
    if (!e.target.closest?.('dialog')) e.preventDefault()
  })
}
