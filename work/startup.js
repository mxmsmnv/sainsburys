// Runs before the game bundle so the menu is visible while offline packs load.
;(() => {
  const get = (id) => document.getElementById(id)
  const menu = get('opening')
  const info = get('about')
  const status = get('loadStatus'),
    meter = get('loadMeter')
  const sound = get('menuSound')
  menu.showModal()
  menu.oncancel = (event) => event.preventDefault()
  get('aboutButton').onclick = () => info.showModal()
  info.addEventListener('click', (event) => {
    if (event.target === info || event.target.closest('button[type=submit]')) {
      event.preventDefault()
      info.close()
    }
  })
  info.addEventListener('close', () => {
    info.scrollTop = 0
  })
  get('retryLoad').onclick = () => location.reload()
  sound.onclick = () => {
    const enabled = sound.getAttribute('aria-pressed') !== 'true'
    sound.setAttribute('aria-pressed', String(enabled))
    sound.title = enabled ? 'Mute sound' : 'Enable sound'
    if (menu.dataset.state === 'ready') get('audio').click()
  }
  get('menuHelp').onclick = () => {
    const resume = get('resume')
    resume.textContent = 'Back to menu'
    get('help').addEventListener(
      'close',
      () => {
        resume.textContent = 'Resume game'
      },
      { once: true },
    )
    get('helpButton').click()
  }
  const fail = () => {
    if (menu.dataset.state !== 'loading') return
    menu.dataset.state = 'error'
    menu.setAttribute('aria-busy', 'false')
    status.textContent = 'Unable to start. Check the game files and WebGL 2 support.'
    meter.hidden = true
    get('loadPercent').hidden = true
    get('retryLoad').hidden = false
  }
  function onError(event) {
    if (event.target instanceof HTMLScriptElement || event.error) fail()
  }
  window.addEventListener('error', onError, true)
  function advance(value, text) {
    if (menu.dataset.state !== 'loading') return
    meter.value = value
    get('loadPercent').textContent = value + '%'
    status.textContent = text
  }
  // The percentage measures completed startup stages, not bytes transferred.
  menu.prepare = async (tasks) => {
    let completed = 0
    advance(5, 'Loading West Ealing')
    const resources = await Promise.all(
      tasks.map(async (load) => {
        const result = await load()
        completed++
        advance(
          5 + Math.floor((completed * 75) / tasks.length),
          'Loading game assets · ' + completed + ' / ' + tasks.length,
        )
        return result
      }),
    )
    advance(85, 'Building the neighbourhood')
    await new Promise((resolve) => setTimeout(resolve, 0))
    return resources
  }
  menu.rendering = () => advance(95, 'Rendering the first frame')
  menu.failed = fail
  menu.ready = () => {
    if (menu.dataset.state !== 'loading') return
    advance(100, 'Ready')
    menu.dataset.state = 'ready'
    window.removeEventListener('error', onError, true)
    menu.setAttribute('aria-busy', 'false')
    if (sound.getAttribute('aria-pressed') === 'false') get('audio').click()
    get('loadPanel').hidden = true
    get('modes').hidden = false
    for (const id of ['startShop', 'startDrive', 'menuHelp']) get(id).disabled = false
  }
})()
