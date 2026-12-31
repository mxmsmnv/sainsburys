// The steering wheel, dial and pedals shown while driving. The wheel follows the car whether it is
// turned by keyboard, by touch or by tilting the phone.
const limit = 20,
  top = 30
export function driveControls() {
  const get = (id) => document.getElementById(id)
  const pedals = get('pedals'),
    wheel = get('steerWheel'),
    rim = wheel.querySelector('svg'),
    left = get('left'),
    right = get('right')
  const dial = get('dash'),
    digits = dial.querySelector('strong'),
    arc = dial.querySelector('.now'),
    gears = [...dial.querySelectorAll('i')]
  let finger = null,
    axis = 0,
    angle = 0,
    shown = ''
  function mark() {
    left.classList.toggle('held', axis < -0.2)
    right.classList.toggle('held', axis > 0.2)
  }
  // The further the thumb is from the middle of the wheel, the harder the car turns.
  function steer(e) {
    const b = wheel.getBoundingClientRect()
    const x = (e.clientX - b.left - b.width / 2) / (b.width * 0.24)
    axis = Math.abs(x) < 0.12 ? 0 : Math.max(-1, Math.min(1, x))
    mark()
  }
  function let_go(e) {
    if (e && e.pointerId !== finger) return
    finger = null
    axis = 0
    mark()
    wheel.classList.remove('turning')
  }
  wheel.onpointerdown = (e) => {
    if (finger !== null || e.button) return
    e.preventDefault()
    finger = e.pointerId
    wheel.setPointerCapture(finger)
    wheel.classList.add('turning')
    steer(e)
  }
  wheel.onpointermove = (e) => {
    if (e.pointerId === finger) steer(e)
  }
  wheel.onpointerup = wheel.onpointercancel = wheel.onlostpointercapture = let_go
  return {
    get axis() {
      return axis
    },
    release: () => let_go(),
    // speed in metres per second, turn from -1 to 1
    show(speed, turn, gear) {
      const next = Math.round(turn * 100)
      if (next !== angle) {
        angle = next
        rim.style.transform = `rotate(${(angle * 1.05).toFixed(1)}deg)`
      }
      const mph = Math.round(Math.abs(speed) * 2.237),
        key = mph + gear
      if (key === shown) return
      shown = key
      digits.textContent = mph
      arc.style.strokeDashoffset = 75 - 75 * Math.min(1, mph / top)
      dial.classList.toggle('fast', mph > limit)
      dial.setAttribute('aria-label', `${mph} miles per hour, ${{ P: 'parked', R: 'reverse', D: 'drive' }[gear]}`)
      for (const g of gears) g.classList.toggle('in', g.textContent === gear)
      pedals.dataset.gear = gear
    },
  }
}
