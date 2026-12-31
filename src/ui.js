// Keep the full action names for tooltips and assistive technology.
export function controls() {
  const get = (id) => document.getElementById(id)
  const toggle = get('toolToggle')
  const tools = get('tools')
  const closeTools = () => toggle.setAttribute('aria-expanded', 'false')
  toggle.onclick = () => toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true')
  document.addEventListener('pointerdown', (event) => {
    if (!toggle.contains(event.target) && !tools.contains(event.target)) closeTools()
  })
  tools.addEventListener('click', closeTools)
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      closeTools()
      toggle.focus()
    }
  })
  const mode = (id, t) => {
    if (id === 'step')
      return /card|pay|process|approved/i.test(t)
        ? 'pay'
        : /receipt/i.test(t)
          ? 'receipt'
          : /bag|pack/i.test(t)
            ? 'bag'
            : 'scan'
    if (id === 'route') {
      if (/stop|pause|end drive/i.test(t)) return 'stop'
      if (/boot/i.test(t)) return 'boot'
      if (/load|bag/i.test(t)) return 'bag'
      if (/shop/i.test(t)) return 'shop'
      if (/in|engine|drive|resume/i.test(t)) return 'drive'
    }
    return 'walk'
  }
  for (const id of [
    'audio',
    'smallBin',
    'bigBin',
    'carView',
    'roam',
    'mapAction',
    'route',
    'hint',
    'pay',
    'more',
    'back',
    'bill',
  ]) {
    const el = get(id)
    const reflect = () => {
      // Shows the shortcut as a key cap. The label itself comes from data-label.
      if (/^(route|carView|bill)$/.test(id) && !el.querySelector('kbd')) {
        const cap = document.createElement('kbd')
        cap.dataset.key = el.dataset.key || ''
        el.append(cap)
      }
      const name = el.textContent
        .replace(/^[12](?=Take|Return)/, '')
        .trim()
      if (!name || name === el.title) return
      el.title = name
      el.setAttribute('aria-label', name)
      el.dataset.mode = mode(id, name)
      el.classList.toggle('off', name === 'Sound off')
      el.classList.toggle('returning', /^Return /.test(name))
      if (id === 'step') el.dataset.info = name.match(/£[.\d]+/)?.[0] || ''
      if (id === 'route' || id === 'carView' || id === 'bill') {
        el.dataset.label = name.replace(/ · [BEFV]$/, '')
        el.dataset.key = el.querySelector('kbd').dataset.key = name.match(/ · ([BEFV])$/)?.[1] || ''
      }
    }
    reflect()
    new MutationObserver(reflect).observe(el, { subtree: true, childList: true, characterData: true })
  }
}

export function controlGuide() {
  const touch = matchMedia('(pointer:coarse)').matches
  const groups = [
    [
      'move',
      'On foot',
      [
        ['Move', 'WASD', 'Left stick'],
        ['Walk home or stop', 'N', 'Walk home'],
        ['Area map outside', 'M', 'Area map'],
        ['Pont Mews or return to store', 'K', 'Walk to Pont Mews / Back to store'],
        ['Walk to a spot', 'Esc + click', 'Tap floor'],
        ['Look around', 'Move mouse', 'Swipe right side'],
        ...(touch ? [['Motion controls', null, 'Phone icon'], ['Look with motion', null, 'Turn phone']] : []),
        ['Release / lock cursor', 'Esc / Q', null],
        ['Run', 'Shift + move', 'Push stick fully'],
        ['Switch view', 'V / Wheel', 'Camera'],
        ['Time & weather', 'T', 'Weather icon'],
        ['Orbit in third person', 'Right drag', null],
        ['Zoom', 'Shift + wheel', null],
        ['Return to entrance before paying', 'R', null],
      ],
    ],
    [
      'shop',
      'Shopping',
      [
        ['Basket or trolley', '1 / 2', 'Tap choice'],
        ['Open store map', 'M', 'Tap map'],
        ['Say hello', 'G', 'Chat icon'],
        ['Take an item', 'E', 'Tap item'],
        ['Read shelf price', 'L', 'Tap label'],
        ['View items or receipt', 'B', 'Basket / receipt'],
        ['Scan, pay and pack', 'E', 'Orange button'],
        ['Cancel / close', 'Esc', 'Close button'],
      ],
    ],
    [
      'drive',
      'Driving',
      [
        ['Load bags and get in', 'E', 'Orange button'],
        ['Accelerate / reverse', 'W / S', 'Pedals'],
        ['Steer', 'A / D', 'Arrows or tilt'],
        ['Drive in chase view', 'Drag', 'Drag'],
        ['Brake', 'Space', 'Stop button'],
        ['Switch camera', 'V / Wheel', 'Camera'],
        ['Board bus 14 / request stop / get off', 'E', 'Bus stop'],
        ['Enter No. 18 / cook', 'E', 'Go upstairs'],
        ['Leave flat', 'R', 'Go outside'],
        ['Free drive outside', 'F', 'Free drive'],
      ],
    ],
  ]
  const dialog = document.getElementById('help')
  const rows = dialog.querySelector('#bindings')
  rows.innerHTML = groups
    .map(
      ([icon, title, list]) =>
        '<section><h3 class="' +
        icon +
        '">' +
        title +
        '</h3>' +
        list
          .filter((r) => !touch || r[2])
          .map(([label, key, tap]) => '<div>' + label + '<kbd>' + (touch ? tap : key) + '</kbd></div>')
          .join('') +
        '</section>',
    )
    .join('')
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
  }
  dialog.onclose = () => document.getElementById('helpButton').blur()
  return () => {
    dialog.showModal()
    dialog.scrollTop = 0
  }
}
