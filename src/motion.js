import phone from 'remixicon/icons/Device/smartphone-line.svg'
import { PhonePose } from './phonePose.js'

export function motionControls(note, pause) {
  if (!navigator.maxTouchPoints && !matchMedia('(pointer:coarse)').matches) return null
  const button = document.createElement('button')
  button.id = 'motionButton'
  button.title = 'Motion controls'
  button.setAttribute('aria-label', button.title)
  button.setAttribute('aria-haspopup', 'dialog')
  button.setAttribute('aria-pressed', 'false')
  button.innerHTML = phone
  document.getElementById('tools').append(button)

  const dialog = document.createElement('dialog')
  dialog.id = 'motionPanel'
  dialog.setAttribute('aria-labelledby', 'motionTitle')
  dialog.innerHTML = `
    <h2 id="motionTitle">Motion controls</h2>
    <p><strong>On foot</strong> · Turn the phone to look around. Swipe to adjust your view.</p>
    <p><strong>Driving</strong> · Tilt left or right like a steering wheel. Use the pedals as usual.</p>
    <p role="status"></p>
    <div><button id="motionCancel">Cancel</button><button id="motionOff">Turn off</button><button id="motionEnable">Enable motion</button></div>`
  document.body.append(dialog)
  const status = dialog.querySelector('[role=status]')
  const enable = dialog.querySelector('#motionEnable')
  const off = dialog.querySelector('#motionOff')
  const pose = new PhonePose()
  let active = false, listening = false, timeout, attempt = 0, last = 0, mode
  function reset() {
    pose.reset()
    last = 0
  }
  function stop() {
    clearTimeout(timeout)
    window.removeEventListener('deviceorientation', sample)
    active = listening = false
    reset()
    button.setAttribute('aria-pressed', 'false')
  }
  function sample(event) {
    if (document.hidden || !listening) return
    const now = performance.now()
    if (now - last > 650) reset()
    if (!pose.sample(event, window.screen.orientation?.angle ?? window.orientation ?? 0)) return
    last = now
    if (active) return
    clearTimeout(timeout)
    active = true
    button.setAttribute('aria-pressed', 'true')
    dialog.close()
    note('Motion on · Tap the phone icon to recenter')
  }
  function fail(message) {
    stop()
    status.textContent = message
    enable.disabled = false
    enable.textContent = 'Try again'
  }
  enable.onclick = async () => {
    if (active) {
      reset()
      dialog.close()
      note('Motion recentered')
      return
    }
    const sensor = window.DeviceOrientationEvent
    if (!window.isSecureContext || !sensor) {
      fail('Motion needs a supported device and a secure connection. Touch controls still work.')
      return
    }
    const id = ++attempt
    enable.disabled = true
    try {
      const access = sensor.requestPermission ? await sensor.requestPermission() : 'granted'
      if (id !== attempt) return
      if (access !== 'granted') throw new Error('Motion permission denied')
      status.textContent = 'Hold still while the phone finds the centre.'
      listening = true
      window.addEventListener('deviceorientation', sample)
      timeout = setTimeout(() => fail('No motion detected. Check sensor access or use touch controls.'), 5000)
    } catch {
      if (id === attempt) fail('Motion access blocked. Allow motion in your browser settings or use touch controls.')
    }
  }
  button.onclick = () => {
    pause()
    reset()
    off.hidden = !active
    enable.disabled = false
    enable.textContent = active ? 'Recenter' : 'Enable motion'
    status.textContent = active ? 'Hold the phone in your preferred centre position.' :
      'Hold the phone comfortably. Sensor readings stay on this device.'
    dialog.showModal()
  }
  off.onclick = () => {
    stop()
    dialog.close()
    note('Motion off')
  }
  dialog.querySelector('#motionCancel').onclick = () => dialog.close()
  dialog.onclose = () => {
    attempt++
    if (!active) stop()
    button.blur()
  }
  document.addEventListener('visibilitychange', reset)
  window.addEventListener('blur', reset)
  return {
    dialog,
    get active() { return active },
    frame(next, dt, turn) {
      if (next !== mode || !next || performance.now() - last > 650) {
        mode = next
        reset()
        return 0
      }
      return pose.frame(dt, next === 'walk' ? turn : null)
    },
  }
}
