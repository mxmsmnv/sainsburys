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
  const fail = (reason) => {
    if (menu.dataset.state !== 'loading') return
    menu.dataset.state = 'error'
    menu.setAttribute('aria-busy', 'false')
    status.textContent =
      typeof reason === 'string' ? reason : 'Unable to start. Check the game files and WebGL 2 support.'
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
  // The published page lists its packs here. Opened from disk, the packs are ordinary scripts.
  const site = globalThis.gamePacks
  // Downloading fills most of the bar online. After that it counts completed startup stages.
  const base = site ? 70 : 5
  async function fetchPack({ src, size, files }, received) {
    const response = await fetch(src)
    if (!response.ok) throw Error(src + ': ' + response.status)
    const bytes = new Uint8Array(size)
    const reader = response.body.getReader()
    let at = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      bytes.set(value, at)
      at += value.length
      received(at)
    }
    if (at !== size) throw Error(src + ': incomplete download')
    const assets = (globalThis.gameAssets ??= {})
    for (const [key, start, length] of files) assets[key] = bytes.slice(start, start + length)
  }
  async function download() {
    const total = site.packs.reduce((sum, pack) => sum + pack.size, 0)
    const progress = site.packs.map(() => 0)
    const megabytes = (n) => (n / 1e6).toFixed(1)
    await Promise.all(
      site.packs.map(async (pack, i) => {
        const received = (n) => {
          // A retried pack starts again from zero, but the bar never moves backwards.
          progress[i] = Math.max(progress[i], n)
          const sum = progress.reduce((a, b) => a + b, 0)
          advance(Math.floor((sum / total) * base), 'Downloading · ' + megabytes(sum) + ' of ' + megabytes(total) + ' MB')
        }
        for (let attempt = 1; ; attempt++) {
          try {
            return await fetchPack(pack, received)
          } catch (error) {
            if (attempt === 3) throw error
            await new Promise((resolve) => setTimeout(resolve, attempt * 700))
          }
        }
      }),
    )
    const game = document.createElement('script')
    game.src = site.game
    document.body.append(game)
  }
  if (site)
    download().catch((error) => {
      console.error(error)
      fail('Unable to download the game. Check your connection.')
    })
  // Let Safari present each phase before the next synchronous geometry batch.
  menu.phase = async (percent, label) => {
    advance(percent, label)
    await new Promise((resolve) => setTimeout(resolve, 34))
  }
  menu.prepare = async (tasks) => {
    let completed = 0
    advance(base, 'Loading Knightsbridge')
    const resources = await Promise.all(
      tasks.map(async (load) => {
        const result = await load()
        completed++
        advance(
          base + Math.floor((completed * (80 - base)) / tasks.length),
          'Loading game assets · ' + completed + ' / ' + tasks.length,
        )
        return result
      }),
    )
    await menu.phase(81, 'Building the entrance')
    return resources
  }
  menu.rendering = () => menu.phase(95, 'Rendering the first frame')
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
