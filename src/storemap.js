import { aisles } from './hall.js'

// Grid cells share the collision check used for keyboard movement. Only allow
// diagonals when both neighbouring cells are clear, then smooth visible runs.
export function findPath(start, end, ok, street = false) {
  const [width, height, left, top, scale] = street ? [137, 229, -42, 0, 2] : [97, 103, -12, -23.5, 4]
  const n = width * height
  const at = (i) => ({ x: (i % width) / scale + left, z: Math.floor(i / width) / scale + top })
  const pass = new Uint8Array(n),
    parent = new Int32Array(n).fill(-1)
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
  function clear(a, b) {
    const count = Math.ceil(dist(a, b) * 24)
    for (let i = 1; i <= count; i++)
      if (!ok(a.x + ((b.x - a.x) * i) / count, a.z + ((b.z - a.z) * i) / count)) return false
    return true
  }
  if (clear(start, end)) return [end]
  let first = -1,
    min = Infinity
  function accessible(i) {
    if (i < 0 || i >= n) return false
    if (!pass[i]) {
      const v = at(i)
      pass[i] = ok(v.x, v.z) ? 1 : 2
    }
    return pass[i] === 1
  }
  const origin = Math.round((start.z - top) * scale) * width + Math.round((start.x - left) * scale)
  for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
    const i = origin + dz * width + dx
    if (!accessible(i)) continue
    const v = at(i)
    const d = dist(start, v)
    if (d < min && d < 0.6 && clear(start, v)) {
      first = i
      min = d
    }
  }
  if (first < 0) return []
  const queue = [first]
  parent[first] = first
  let best = first
  for (let i = 0; i < queue.length; i++) {
    const u = queue[i]
    if (dist(at(u), end) < dist(at(best), end)) best = u
    if (dist(at(best), end) < 0.12) break
    for (const dz of [0, -width, width])
      for (const dx of [-1, 0, 1]) {
        const k = u + dz + dx
        if (!accessible(k) || parent[k] !== -1 || Math.abs((k % width) - (u % width)) > 1) continue
        if (dx && dz && (!accessible(u + dx) || !accessible(u + dz))) continue
        if (street && !clear(at(u), at(k))) continue
        parent[k] = u
        queue.push(k)
      }
  }
  const path = []
  for (let i = best; i !== first; i = parent[i]) path.unshift(at(i))
  path.unshift(at(first))
  if (clear(path.at(-1), end)) path.push(end)
  const points = []
  let pos = start
  for (let i = 0; i < path.length; i++) {
    let j = path.length - 1
    while (j > i && !clear(pos, path[j])) j--
    pos = path[j]
    points.push(pos)
    i = j
  }
  return points
}

export function shopMap(go) {
  const panel = document.createElement('section')
  panel.id = 'storeMap'
  panel.hidden = true
  const zones = aisles.map(([x, z, name], i) => ({
    x,
    z,
    name,
    w: 7.2,
    h: 1.86,
    fill: i === 0 ? '#2e7d32' : '#404040',
    face: 0,
  }))
  function area(name, x, z, w, h, fill, face) {
    zones.push({ name, x, z, w, h, fill, face })
  }
  area('Checkout', 0, -21.87, 9.5, 2.05, '#f06c00', 0)
  area('Services', -6.96, -3.09, 5.9, 2.16, '#7f0442', 0)
  area('Produce', 5.76, -2.15, 5.85, 1.85, '#2e7d32', 0)
  area('Bakery', -10.91, -7.06, 1.56, 12.93, '#846244', Math.PI / 2)
  area('Dairy', -10.91, -17.7, 1.56, 8.05, '#004c78', Math.PI / 2)
  area('Meat & fish', 10.91, -18.15, 1.56, 8.9, '#8b5256', -Math.PI / 2)
  area('Dairy', 10.91, -10.19, 1.56, 6.38, '#004c78', -Math.PI / 2)
  area('Veg', 10.91, -3.61, 1.56, 6.21, '#2e7d32', -Math.PI / 2)
  area('Exit', 0, -0.46, 4.5, 1.55, '#2e7d32', Math.PI)
  area('Café', -7.56, -22.39, 5.33, 2.24, '#153d36', 0)
  const X = (x) => 120 + x * 10,
    Z = (z) => 240 + z * 10
  panel.innerHTML = `<button id="mapSize" aria-expanded="false"><span>Store map</span><span id="mapKey">M</span></button>
 <svg id="floorPlan" viewBox="-3 -2 246 250" aria-label="Choose a department or drag your destination">
 <rect x="0" y="0" width="240" height="240" rx="2" fill="#f2f2f2"/>
 <path d="M120 28V220" stroke="#ffffff" stroke-width="15"/>
 ${zones
   .map(
     (
       { x, z, name, w, h, fill },
       i,
     ) => `<g data-zone="${i}" transform="translate(${X(x)} ${Z(z)}) rotate(${h > w ? -90 : 0})">
 <rect x="${-Math.max(w, h) * 5}" y="${-Math.min(w, h) * 5}" width="${Math.max(w, h) * 10}" height="${Math.min(w, h) * 10}" rx="2" fill="${fill}"/>
 <text y="3.5" fill="${name === 'Checkout' ? 'black' : 'white'}" font-size="${i < 8 ? 9 : 10}" text-anchor="middle" font-weight="bold">${i < 8 ? i + 1 + ' · ' : ''}${name}</text></g>`,
   )
   .join('')}
 <g pointer-events="none">
 <path id="walkLine" fill="none" stroke="#e55000" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
 <circle id="waypoint" r="5.8" fill="#e55000" stroke="white" stroke-width="2"/>
 <g id="shopperDot"><path d="M0 0L-10 -17Q0 -23 10 -17Z" fill="#004c78" opacity=".43"/>
 <circle r="6.2" fill="#004c78" stroke="white" stroke-width="2.2"/><circle r="2" fill="white"/></g>
 </g></svg><button id="mapAction">Click to walk</button>`
  document.body.append(panel)
  const get = (id) => panel.querySelector('#' + id),
    svg = get('floorPlan'),
    pin = get('waypoint'),
    line = get('walkLine'),
    action = get('mapAction')
  let dragging = null,
    preview = null,
    walking = false
  function expand(state) {
    const large = panel.classList.toggle('expanded', state ?? !panel.classList.contains('expanded'))
    get('mapSize').setAttribute('aria-expanded', large)
    get('mapSize').title = large ? 'Collapse map' : 'Expand map'
  }
  get('mapSize').onclick = () => expand()
  action.onclick = () => (walking ? go(null) : expand())
  function locate(e) {
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse())
    const x = Math.max(-11, Math.min(11, (q.x - 120) / 10)),
      z = Math.max(-23, Math.min(-0.1, (q.y - 240) / 10))
    const zone = zones.find((a) => Math.abs(a.x - x) <= a.w / 2 && Math.abs(a.z - z) <= a.h / 2)
    if (!zone) return { x, z, name: 'Destination' }
    const { name, face } = zone
    if (name === 'Exit') return { x: 0, z: 1.65, name, face }
    if (name === 'Café') return { x: -8.14, z: -20.44, name, face }
    if (name === 'Checkout') return { x: 0, z: -20.42, name, face }
    if (name === 'Services') return { x: -6.9, z: -1.44, name, face }
    if (name === 'Produce') return { x: 5.8, z: -3.64, name, face: Math.PI }
    if (zone.h > zone.w) return { x: Math.sign(zone.x) * 9.18, z: zone.z, name, face }
    return { x: zone.x, z: zone.z + 1.65, face, name }
  }
  function mark(point) {
    pin.style.display = point ? '' : 'none'
    if (point) {
      pin.setAttribute('cx', X(point.x))
      pin.setAttribute('cy', Z(point.z))
    }
  }
  svg.onpointerdown = (e) => {
    if (e.button !== 0 || dragging !== null) return
    dragging = e.pointerId
    svg.setPointerCapture(dragging)
    preview = locate(e)
    mark(preview)
  }
  svg.onpointermove = (e) => {
    if (e.pointerId !== dragging) return
    preview = locate(e)
    mark(preview)
    action.textContent = preview.name
  }
  svg.onpointerup = (e) => {
    if (e.pointerId !== dragging) return
    const dest = locate(e)
    dragging = preview = null
    expand(false)
    go(dest)
  }
  svg.onpointercancel = () => {
    dragging = preview = null
  }
  function update(visible, p, yaw, target) {
    panel.hidden = !visible
    if (!visible) {
      if (panel.classList.contains('expanded')) expand(false)
      return
    }
    get('shopperDot').setAttribute(
      'transform',
      `translate(${X(p.x)} ${Z(p.z)}) rotate(${(-yaw * 180) / Math.PI})`,
    )
    const route = target?.path || []
    walking = route.length > 0
    action.classList.toggle('stop', walking)
    line.setAttribute(
      'd',
      walking ? 'M' + [p, ...route].map((v) => X(v.x) + ' ' + Z(v.z)).join(' L') : '',
    )
    mark(preview || route.at(-1))
    action.textContent = preview?.name || (walking ? 'Stop  ·  ' + target.name : 'Click to walk')
  }
  return {
    update,
    toggle() {
      if (!panel.hidden) expand()
    },
    close() {
      expand(false)
    },
  }
}
