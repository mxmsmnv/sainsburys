import store from 'remixicon/icons/Buildings/store-2-fill.svg'
import home from 'remixicon/icons/Buildings/home-4-fill.svg'
import tree from 'remixicon/icons/Others/plant-fill.svg'
import pond from 'remixicon/icons/Others/tree-fill.svg'
import play from 'remixicon/icons/User & Faces/bear-smile-fill.svg'
import sight from 'remixicon/icons/Buildings/ancient-gate-fill.svg'
import school from 'remixicon/icons/Others/graduation-cap-fill.svg'
import office from 'remixicon/icons/Buildings/building-2-fill.svg'
import bank from 'remixicon/icons/Buildings/bank-fill.svg'
import post from 'remixicon/icons/Business/mail-fill.svg'
import hotel from 'remixicon/icons/Map/hotel-bed-fill.svg'
import cinema from 'remixicon/icons/Media/film-fill.svg'
import cafe from 'remixicon/icons/Food/cup-fill.svg'
import bus from 'remixicon/icons/Map/bus-fill.svg'
import parking from 'remixicon/icons/Map/parking-fill.svg'
import walk from 'remixicon/icons/Map/walk-fill.svg'
import find from 'remixicon/icons/System/search-line.svg'
import close from 'remixicon/icons/System/close-line.svg'
import plus from 'remixicon/icons/System/add-line.svg'
import minus from 'remixicon/icons/System/subtract-line.svg'
import centre from 'remixicon/icons/Design/focus-3-line.svg'
import { walks } from './walks.js'

const tube = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.4" fill="none" stroke="currentColor" stroke-width="3.6"/><path fill="currentColor" d="M1 9.9h22v4.2H1z"/></svg>'
// Icon, colour and filter for each kind of place.
const kinds = {
  shop: [store, '#d95700', 'Shops & food'],
  cafe: [cafe, '#d95700', 'Shops & food'],
  green: [tree, '#2e7d32', 'Outdoors'],
  pond: [pond, '#2e7d32', 'Outdoors'],
  play: [play, '#2e7d32', 'Outdoors'],
  sight: [sight, '#7f0442', 'Places'],
  cinema: [cinema, '#7f0442', 'Places'],
  hotel: [hotel, '#7f0442', 'Places'],
  school: [school, '#465a69', 'Services'],
  office: [office, '#465a69', 'Services'],
  bank: [bank, '#465a69', 'Services'],
  post: [post, '#465a69', 'Services'],
  tube: [tube, '#1c3f94', 'Transport'],
  bus: [bus, '#1c3f94', 'Transport'],
  parking: [parking, '#1c3f94', 'Transport'],
  home: [home, '#262626', 'Places'],
}
const groups = ['All', 'Shops & food', 'Outdoors', 'Places', 'Services', 'Transport']

// The district in metres, west to east and north to south.
const area = { x: -89, z: -14, w: 212, h: 148 }
const box = (list) => list.map(([x, z, w, h]) => `M${x} ${z}h${w}v${h}h${-w}z`).join('')
const terraces = [
  [-28.6, 30.7, 24.3, 9], [1.4, 30.7, 12.4, 9], [-28.2, 54, 42.4, 16], [-27.6, 0.2, 14.2, 13.3], [15.6, -12, 16.7, 25],
  [27.2, 53.7, 6.8, 18.3], [27.2, 84, 6.8, 12], [27.2, 108, 6.8, 6], [37.4, 58.4, 16.2, 12.4], [66.7, 58.4, 21.4, 10],
  [34.4, 90, 22.2, 17.6], [66.4, 90, 22.2, 17.6], [93.8, 76, 5.4, 14], [-20, 115, 4, 15], [2.4, 115, 3.4, 15], [-16, 130.3, 18, 3.4],
  [-48, -2, 6, 51], [27, 14, 6, 36], [33.5, 50, 63, 3.6], [94.4, 55, 3.6, 20.4], [30, 114.4, 63, 3.6], [-45, 118, 24.6, 6], [6.6, 118, 38, 6],
]
const zebra = (x, z, w, h, across) => {
  let d = ''
  for (let i = 0.3; i < (across ? h : w); i += 1.1) d += across ? `M${x} ${z + i}h${w}v.55h${-w}z` : `M${x + i} ${z}h.55v${h}h-.55z`
  return d
}
const crossings = [[-39, 38, 8, 2, 0], [16, 38, 8, 2, 0], [-39, 64, 8, 2, 0], [16, 64, 8, 2, 0], [-39, 77, 8, 2, 0], [16, 77, 8, 2, 0], [-39, 91, 8, 2, 0], [16, 91, 8, 2, 0],
  [-2, 19, 3.4, 8.6, 1], [-3.2, 42.4, 3.4, 9.2, 1], [-26, 73, 2, 8, 1], [9, 73, 2, 8, 1], [-26, 102.6, 2, 9, 1], [9, 102.6, 2, 9, 1]]
const trees = [-80, 63, -70, 65, -60, 65, -51, 69, -80, 75, -72, 84, -53, 85, -80, 89, -52, 96, -80, 105, -69, 106, -56, 106,
  -23, 86, -15, 86, 0, 86, 8, 86, -23, 97.4, -15, 97.4, 0, 97.4, 8, 97.4, 58.4, 64, 64.4, 64, 58.4, 73, 64.4, 73, 35.7, 78, 52.6, 78, 70.6, 78, 87.4, 78,
  35.7, 85.8, 52.6, 85.8, 70.4, 85.8, 87.6, 85.8, 58.4, 94, 64.4, 94, 58.4, 103, 64.4, 103, -37, 116, -25, 116, -13, 116, -1, 116, 11, 116, 23, 116,
  -11.4, 123.4, -2.8, 124.6, 104.2, 103.3, 115, 92.6, -10.4, 6, 10.6, 6, -31, 14, -39, 14, 14, 14]
const roads = `<svg preserveAspectRatio="none" aria-hidden="true">
  <image visibility="hidden" x="${area.x}" y="${area.z}" width="${area.w}" height="${area.h}" preserveAspectRatio="none"/>
  <g class="plan">
  <path fill="#ece9e2" d="M-400-400H500V500H-400z"/>
  <path fill="#f8f6f1" d="${box([[-42, 14, 69.2, 99.6], [-13.4, 0.5, 29, 18], [26, 53.6, 68, 60.6], [93, 91.6, 8, 3.8], [-16.2, 113, 19, 17.4]])}"/>
  <path fill="#cfd4d8" d="${box([[-40, 18.7, 65, 9.6], [-40, 42, 65, 10.2], [-40, 72, 65, 10], [-40, 102, 65, 10], [-40, 18.7, 10, 93.3], [15, 18.7, 10, 93.3], [-42, 19, -30, 9], [24, 30.2, 10, 8.4], [33.3, 24.7, 27.5, 19.4]])}"/>
  <path fill="none" stroke="#fff" stroke-width=".28" stroke-dasharray="1.6 1.6" d="M-40 23.6H25M-30 47.2H15M-30 77H15M-30 107.2H15M-35 30V102M20 30V102"/>
  <path fill="#fff" d="${crossings.map((c) => zebra(...c)).join('')}"/>
  <path fill="#c4e0b4" d="${box([[-83.4, 55, 41, 58], [-28, 84, 41.6, 16]])}"/>
  <path fill="#efe3c8" d="M-77.6 58.5H-44.4V111.4H-77.6z"/><path fill="#efe3c8" d="M-48 55h4v56h-4zM-50 76.4h8v3zM-50 100.4h8v3z"/>
  <path fill="#c4e0b4" d="${box([[-74.5, 61.6, 27, 15], [-74.5, 79.5, 27, 21], [-74.5, 103.5, 27, 5]])}"/>
  <rect x="-70" y="66.5" width="16" height="7" rx=".6" fill="#f3d592"/>
  <circle cx="-64" cy="87" r="6.7" fill="#9ccfe4" stroke="#fff" stroke-width=".6"/>
  <path fill="#efe3c8" d="M-28 90.8h41.6v2.4H-28zM-8.6 84h2.4v16h-2.4z"/><circle cx="-7.4" cy="92" r="3.6" fill="#6f9f8b"/>
  <path fill="#d5dde0" d="M66.7 68.5h21.4v8H66.7z"/>
  <path fill="#d8cfc0" stroke="#bfb4a2" stroke-width=".35" d="${box(terraces)}M99 86H120V110H99zM101 88V91.8M101 88.4H117.8V107.6H101z" fill-rule="evenodd"/>
  <path fill="#f3ecdc" d="M101 88.4H117.8V107.6H101zM92.6 92h8.6v3h-8.6z"/><circle cx="109.6" cy="98" r="2.6" fill="#9ccfe4" stroke="#fff" stroke-width=".4"/>
  <path fill="#f06c00" d="M-12.3-60H12.7V.6H-12.3z"/>
  <g fill="#79b273" fill-opacity=".85">${trees.map((v, i) => i % 2 ? '' : `<circle cx="${v}" cy="${trees[i + 1]}" r="1.8"/>`).join('')}</g>
  </g>
  <g class="names" text-anchor="middle"><text x="-8" y="24.7">Brompton Road</text><text x="-18" y="48.3">Hans Crescent</text><text x="-8" y="78.1">Hans Place</text><text x="-8" y="108.3">Pont Street</text>
  <text x="70" y="82.9">Brompton Walk</text><text transform="translate(21 47)rotate(90)">Sloane Street</text><text transform="translate(-36 63)rotate(-90)">Hans Road</text></g>
  <polyline class="route under"/><polyline class="route"/></svg>`

export function areaMap({ go, here, route, live, aerial }) {
  const dialog = document.createElement('dialog')
  dialog.id = 'walkMap'
  dialog.setAttribute('aria-label', 'Area map')
  const icon = (kind) => `<i style="--tint:${kinds[kind][1]}">${kinds[kind][0]}</i>`
  dialog.innerHTML = `<header><h2>Area map</h2><p></p><button class="shut" aria-label="Close map" title="Close · M">${close}</button></header>
    <div class="chart" tabindex="0" role="group" aria-label="Map of Knightsbridge. Drag to move, scroll or pinch to zoom">${roads}
      <div class="pins">${walks.map((w, i) => `<button data-pin="${i}" tabindex="-1" aria-label="${w.label}">${icon(w.kind)}<span>${w.label}</span></button>`).join('')}<b class="bus">${bus}</b><b class="bus">${bus}</b><b class="me" role="img" aria-label="You are here"></b></div>
      <div class="looks" role="group" aria-label="Map style"><button aria-pressed="true">Map</button><button aria-pressed="false">Aerial</button></div>
      <div class="zoom"><button aria-label="Zoom in">${plus}</button><button aria-label="Zoom out">${minus}</button><button aria-label="Show my position">${centre}</button></div>
      <article hidden aria-live="polite"><div class="about"></div><button class="go">${walk}<span></span></button></article></div>
    <div class="places"><label>${find}<input type="search" placeholder="Find a place" aria-label="Find a place" enterkeyhint="search" autocomplete="off"/></label>
      <nav aria-label="Filter places">${groups.map((g, i) => `<button aria-pressed="${!i}">${g}</button>`).join('')}</nav>
      <ul>${walks.map((w, i) => `<li><button data-id="${i}">${icon(w.kind)}<span>${w.label}<small>${w.about}</small></span><em></em></button></li>`).join('')}</ul><p class="none" hidden>No places found</p></div>`
  document.body.append(dialog)
  const q = (s) => dialog.querySelector(s), all = (s) => [...dialog.querySelectorAll(s)]
  const chart = q('.chart'), plan = q('.chart > svg'), card = q('article'), input = q('input')
  const pins = all('[data-pin]'), rows = all('li'), buses = all('.bus'), me = q('.me')
  const view = { x: 0, z: 50, k: 4 }
  let W = 1, H = 1, group = 'All', chosen = null, timer = 0, trail = [], photo = false, sizes = null
  const steps = (m) => (m < 95 ? Math.max(5, Math.round(m / 5) * 5) : Math.round(m / 10) * 10) + ' m'
  const least = () => Math.min(W / area.w, H / area.h)

  function draw() {
    view.k = Math.min(16, Math.max(least(), view.k))
    // Keep the district in the frame. Centre it when it is smaller than the frame.
    const fit = (v, a, n, size) => {
      const half = size / 2 / view.k
      return n <= half * 2 ? a + n / 2 : Math.min(a + n - half, Math.max(a + half, v))
    }
    view.x = fit(view.x, area.x, area.w, W)
    view.z = fit(view.z, area.z, area.h + (card.hidden ? 0 : (card.offsetHeight + 24) / view.k), H)
    plan.setAttribute('viewBox', [view.x - W / 2 / view.k, view.z - H / 2 / view.k, W / view.k, H / view.k].join(' '))
    const at = (x, z) => [W / 2 + (x - view.x) * view.k, H / 2 + (z - view.z) * view.k]
    const put = (el, x, z, turn = '') => {
      const [u, v] = at(x, z)
      el.style.transform = `translate(${u.toFixed(1)}px,${v.toFixed(1)}px)${turn}`
      return [u, v]
    }
    // Name as many places as fit, starting with the selected one.
    sizes ??= pins.map((p) => p.lastElementChild.offsetWidth)
    const r = pins[0].offsetWidth / 2
    const spots = pins.map((p, i) => put(p, ...walks[i].pin))
    const taken = spots.flatMap(([u, v], i) => (pins[i].hidden ? [] : [[u - r, v - r, u + r, v + r, i]]))
    const order = pins.map((_, i) => i).sort((a, b) => (b === chosen) - (a === chosen))
    for (const i of order) {
      const [u, v] = spots[i], w = sizes[i] / 2 + 2
      // Slide a name back inside when its pin is near the edge.
      const shift = u > 0 && u < W ? Math.max(0, w - u) + Math.min(0, W - w - u) : 0
      pins[i].lastElementChild.style.marginLeft = shift + 'px'
      const b = [u + shift - w, v + r + 1, u + shift + w, v + r + 18, i]
      const free = !pins[i].hidden && !taken.some((t) => t[4] !== i && t[0] < b[2] && t[2] > b[0] && t[1] < b[3] && t[3] > b[1])
      pins[i].classList.toggle('named', free || i === chosen)
      if (free) taken.push(b)
    }
    const p = here()
    put(me, p.x, p.z, ` rotate(${(-p.yaw).toFixed(3)}rad)`)
    live().forEach((b, i) => buses[i] && put(buses[i], b.x, b.z))
  }
  // Mark the place at once, then look for the way. The search takes a moment on a phone.
  function pick(i) {
    if (i === chosen) return
    choose(i, [])
    q('.far').textContent = 'Finding the way…'
    setTimeout(() => dialog.open && chosen === i && choose(i), 30)
  }
  function choose(i, known) {
    chosen = i
    pins.forEach((p, n) => p.classList.toggle('chosen', n === i))
    rows.forEach((r, n) => r.firstElementChild.setAttribute('aria-current', String(n === i)))
    card.hidden = i === null
    trail = []
    if (i !== null) {
      const w = walks[i], p = here()
      const path = known === undefined ? route(w) : known
      trail = path ? [p, ...path] : []
      const far = path ? trail.reduce((n, v, k) => (k ? n + Math.hypot(v.x - trail[k - 1].x, v.z - trail[k - 1].z) : 0), 0) : Infinity
      const near = far < 1.5 && known === undefined
      card.firstElementChild.innerHTML = `<h3>${w.label}</h3><p>${w.about}</p><p class="far">${!path ? 'No way on foot from here. Step onto the pavement and try again.' : near ? 'You are here' : `${steps(far)} · ${far < 54 ? 'under a minute' : Math.ceil(far / 108) + ' min'} on foot`}</p>`
      const button = q('.go')
      button.disabled = !path?.length || near
      button.lastElementChild.textContent = w.kind === 'home' ? 'Walk home' : 'Walk here'
      // Bring the whole route into view above the card.
      const pts = trail.length ? [...trail, { x: w.pin[0], z: w.pin[1] }] : [{ x: w.pin[0], z: w.pin[1] }]
      const X = pts.map((v) => v.x), Z = pts.map((v) => v.z)
      const [a, b, c, d] = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]
      const lower = card.offsetHeight + 12
      view.k = Math.min(8, (W - 130) / Math.max(12, b - a), Math.max(60, H - lower - 100) / Math.max(12, d - c))
      view.x = (a + b) / 2
      view.z = (c + d) / 2 + lower / 2 / Math.max(view.k, least())
      rows[i].scrollIntoView({ block: 'nearest' })
    }
    for (const l of all('.route')) l.setAttribute('points', trail.map((v) => v.x.toFixed(1) + ',' + v.z.toFixed(1)).join(' '))
    draw()
  }
  function filter() {
    const text = input.value.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    let n = 0
    walks.forEach((w, i) => {
      const words = (w.label + ' ' + w.about + ' ' + kinds[w.kind][2]).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
      const show = (group === 'All' || kinds[w.kind][2] === group) && words.includes(text)
      rows[i].hidden = pins[i].hidden = !show
      n += show
    })
    q('.none').hidden = n > 0
    if (chosen !== null && pins[chosen].hidden) return choose(null)
    draw()
  }
  function measure() {
    W = chart.clientWidth || 1
    H = chart.clientHeight || 1
    sizes = null
    draw()
  }
  function zoom(f, u = W / 2, v = H / 2) {
    const x = view.x + (u - W / 2) / view.k, z = view.z + (v - H / 2) / view.k
    view.k = Math.min(16, Math.max(least(), view.k * f))
    view.x = x - (u - W / 2) / view.k
    view.z = z - (v - H / 2) / view.k
    draw()
  }
  function locate() {
    const p = here()
    Object.assign(view, { x: p.x, z: p.z, k: Math.max(view.k, 5) })
    draw()
  }
  const [flat, sky] = all('.looks button')
  function style(on) {
    photo = on
    const picture = plan.querySelector('image')
    if (on) {
      const url = aerial(area)
      if (!url) return
      picture.setAttribute('href', url)
    }
    picture.setAttribute('visibility', on ? 'visible' : 'hidden')
    chart.classList.toggle('photo', on)
    flat.setAttribute('aria-pressed', String(!on))
    sky.setAttribute('aria-pressed', String(on))
  }
  flat.onclick = () => style(false)
  sky.onclick = () => style(true)
  const [near, far, mine] = all('.zoom button')
  near.onclick = () => zoom(1.5)
  far.onclick = () => zoom(1 / 1.5)
  mine.onclick = locate
  input.oninput = filter
  all('nav button').forEach((b, i, list) => (b.onclick = () => {
    group = groups[i]
    list.forEach((o) => o.setAttribute('aria-pressed', String(o === b)))
    filter()
  }))
  q('ul').onclick = (e) => {
    const b = e.target.closest('[data-id]')
    if (b) pick(+b.dataset.id)
  }
  q('.go').onclick = () => {
    const place = walks[chosen]
    dialog.close()
    go(place)
  }
  q('.shut').onclick = () => dialog.close()

  // Drag with one finger or the mouse, pinch with two.
  const touches = new Map()
  let moved = 0
  chart.onpointerdown = (e) => {
    if (e.target.closest('.looks,.zoom,article') || e.button) return
    touches.set(e.pointerId, [e.clientX, e.clientY])
    if (touches.size === 1) moved = 0
  }
  chart.onpointermove = (e) => {
    const old = touches.get(e.pointerId)
    if (!old) return
    const now = [e.clientX, e.clientY], other = [...touches].find(([id]) => id !== e.pointerId)?.[1]
    moved += Math.hypot(now[0] - old[0], now[1] - old[1])
    if (moved > 6 && !chart.hasPointerCapture(e.pointerId)) chart.setPointerCapture(e.pointerId)
    touches.set(e.pointerId, now)
    const share = other ? 0.5 : 1
    view.x -= ((now[0] - old[0]) * share) / view.k
    view.z -= ((now[1] - old[1]) * share) / view.k
    if (!other) return draw()
    const b = chart.getBoundingClientRect()
    const gap = (a) => Math.max(20, Math.hypot(a[0] - other[0], a[1] - other[1]))
    zoom(gap(now) / gap(old), (now[0] + other[0]) / 2 - b.left, (now[1] + other[1]) / 2 - b.top)
  }
  chart.onpointerup = chart.onpointercancel = (e) => touches.delete(e.pointerId)
  chart.onclick = (e) => {
    if (moved > 6 || e.target.closest('.looks,.zoom,article')) return
    const pin = e.target.closest('[data-pin]')
    if (pin) pick(+pin.dataset.pin)
    else choose(null)
  }
  chart.addEventListener('wheel', (e) => {
    e.preventDefault()
    const b = chart.getBoundingClientRect()
    zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * (e.ctrlKey ? 0.02 : 0.004)), e.clientX - b.left, e.clientY - b.top)
  }, { passive: false })

  // The game listens on the window, so keep typing and arrows inside the map.
  dialog.onkeydown = (e) => {
    e.stopPropagation()
    if (e.code === 'KeyM' && e.target !== input) {
      e.preventDefault()
      return dialog.close()
    }
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (e.target === chart) {
      if (step) {
        view.x += (step[0] * 60) / view.k
        view.z += (step[1] * 60) / view.k
        draw()
      } else if (e.key === '+' || e.key === '=') zoom(1.5)
      else if (e.key === '-') zoom(1 / 1.5)
      else return
      e.preventDefault()
    } else if (step?.[1] && e.target.closest('.places')) {
      const open = [...q('ul').children].filter((r) => !r.hidden).map((r) => r.firstElementChild)
      const next = open.indexOf(document.activeElement) + step[1]
      ;(next < 0 ? input : open[Math.min(next, open.length - 1)])?.focus()
      e.preventDefault()
    } else if (e.key === 'Enter' && e.target === input) {
      const first = [...q('ul').children].find((r) => !r.hidden)
      if (first) {
        choose(+first.firstElementChild.dataset.id)
        q('.go').focus()
      }
    }
  }
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
  }
  dialog.onclose = () => {
    clearInterval(timer)
    touches.clear()
    trail = []
  }
  new ResizeObserver(() => dialog.open && measure()).observe(chart)
  return {
    get open() {
      return dialog.open
    },
    show() {
      if (dialog.open) return
      const p = here()
      q('header p').textContent = 'You are at ' + p.place
      const away = walks.map((w) => Math.hypot(w.x - p.x, w.z - p.z))
      rows.forEach((r, i) => (r.querySelector('em').textContent = away[i] < 6 ? 'Here' : '~' + steps(away[i])))
      q('ul').append(...rows.map((r, i) => [r, away[i]]).sort((a, b) => a[1] - b[1]).map(([r]) => r))
      input.value = ''
      group = 'All'
      all('nav button').forEach((b, i) => b.setAttribute('aria-pressed', String(!i)))
      dialog.showModal()
      chart.focus({ preventScroll: true })
      q('ul').scrollTop = 0
      measure()
      Object.assign(view, { x: p.x, z: p.z, k: Math.max(least(), 3) })
      choose(null)
      filter()
      if (photo) style(true)
      timer = setInterval(draw, 250)
    },
  }
}
