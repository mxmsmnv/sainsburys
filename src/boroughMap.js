import data from './london.json'
import { store } from './londonMesh.js'
import { categories, places } from './londonPlaces.js'

const $ = (id) => document.getElementById(id)
export function boroughMap(streets, go, pose) {
  const dialog = $('borough'),
    plan = $('boroughPlan'),
    mini = document.createElement('canvas'),
    filter = $('placeType'),
    pick = $('streetPick')
  mini.id = 'streetPlan'
  mini.width = 400
  mini.height = 250
  $('nearMap').append(mini)
  const points = [
    ...places,
    ...[...streets.keys()].sort().map((n) => [n, ...streets.get(n).slice(0, 3), 'Streets']),
  ]
  const base = document.createElement('canvas')
  base.width = 1660
  base.height = 1280
  const c = base.getContext('2d')
  c.translate(-100, -25)
  c.fillStyle = '#cdd3d2'
  c.fillRect(100, 25, 1660, 1280)
  function path(p, col, width) {
    c.beginPath()
    for (const [x, z] of p) c.lineTo(x, z)
    if (width) {
      c.lineWidth = width
      c.strokeStyle = col
      c.stroke()
    } else {
      c.fillStyle = col
      c.fill()
    }
  }
  path(data.bounds, '#eeeae1')
  c.save()
  c.clip()
  for (const [, water, p] of data.gardens) path(p, water ? '#98cddb' : '#b1d6a4')
  for (const [, , p] of data.buildings) path(p, '#cbc6bd')
  for (const [, w, k, p] of data.roads) path(p, k === 2 ? '#55a9a1' : '#fff', w + 1)
  c.restore()
  function pin(g, x, z, key, r) {
    const [colour, glyph] = categories[key] || ['#233845', '•']
    g.beginPath()
    g.arc(x, z, r, 0, Math.PI * 2)
    g.fillStyle = colour
    g.fill()
    g.lineWidth = r * 0.18
    g.strokeStyle = 'white'
    g.stroke()
    g.fillStyle = 'white'
    g.font = '800 ' + (glyph.length > 1 ? r : r * 1.42) + 'px Inter,sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(glyph, x, z + 1)
  }
  function person(g, x, z, a, size) {
    g.save()
    g.translate(x, z)
    g.rotate(-a)
    g.scale(size, size)
    g.beginPath()
    g.moveTo(0, -1)
    g.lineTo(0.73, 0.76)
    g.lineTo(0, 0.42)
    g.lineTo(-0.73, 0.76)
    g.closePath()
    g.strokeStyle = 'white'
    g.lineWidth = 0.28
    g.stroke()
    g.fillStyle = '#082945'
    g.fill()
    g.restore()
  }
  let selected = 0,
    shown = []
  function paint() {
    const g = plan.getContext('2d')
    g.drawImage(base, 0, 0)
    const [x, z, a] = pose()
    for (const i of shown) {
      if (i >= places.length || i === selected) continue
      const [name, u, v, , key] = points[i]
      pin(g, u - 100, v - 25, key, filter.value ? 23 : 18)
    }
    person(g, x - 100, z - 25, a, 31)
    const [name, u, v, , key] = points[selected]
    pin(g, u - 100, v - 25, key, 26)
    const [px, pz] = key === 'Store' ? store : [u, v]
    const title = name + ' · ' + Math.round(Math.hypot(x - px, z - pz)) + ' m'
    g.font = 'bold 37px Inter,sans-serif'
    const w = Math.min(g.measureText(title).width + 42, 1490),
      cx = Math.min(1640 - w / 2, Math.max(w / 2 + 20, u - 100))
    const cy = v > 200 ? v - 99 : v + 48
    g.fillStyle = '#152938'
    g.beginPath()
    g.roundRect(cx - w / 2, cy - 32, w, 64, 12)
    g.fill()
    g.fillStyle = '#fff'
    g.fillText(title, cx, cy + 1, w - 30)
    person(g, x - 100, z - 25, a, 24)
  }
  for (const key of [...Object.keys(categories), 'Streets']) filter.add(new Option(key, key))
  function list() {
    shown = []
    pick.replaceChildren()
    points.forEach(([name, , , , key], i) => {
      if (filter.value && key !== filter.value) return
      shown.push(i)
      pick.add(new Option(name, String(i)))
    })
    selected = shown[0]
    paint()
  }
  filter.onchange = list
  pick.onchange = () => {
    selected = Number(pick.value)
    paint()
  }
  $('jumpStreet').onclick = () => go(...points[Number(pick.value)].slice(1))
  $('closeBorough').onclick = () => dialog.close()
  plan.onclick = (e) => {
    const b = plan.getBoundingClientRect()
    const x = 100 + ((e.clientX - b.left) * 1660) / b.width,
      z = 25 + ((e.clientY - b.top) * 1280) / b.height
    let best = 30,
      id
    for (const i of shown) {
      if (i >= places.length) continue
      const d = Math.hypot(x - points[i][1], z - points[i][2])
      if (d < best) {
        best = d
        id = i
      }
    }
    if (id === undefined) go(x, z, pose()[2])
    else {
      pick.value = String(id)
      pick.onchange()
    }
  }
  function show() {
    if (dialog.open) return dialog.close()
    paint()
    dialog.showModal()
  }
  $('nearMap').onclick = show
  list()
  let last = ''
  function update(x, z, a) {
    const key = [Math.round(x * 3), Math.round(z * 3), Math.round(a * 50)].join()
    if (key === last) return
    last = key
    const g = mini.getContext('2d')
    g.fillStyle = '#cdd3d2'
    g.fillRect(0, 0, 400, 250)
    g.drawImage(base, x - 200, z - 87.5, 200, 125, 0, 0, 400, 250)
    for (const [, u, v, , type] of places) {
      if (type !== 'Store' && Math.abs(x - u) < 100 && Math.abs(z - v) < 63)
        pin(g, 200 + (u - x) * 2, 125 + (v - z) * 2, type, 15)
    }
    const [u, v] = store,
      d = Math.hypot(x - u, z - v)
    const k = Math.min(2, 178 / Math.abs(x - u), 101 / Math.abs(z - v))
    if (d > 4) pin(g, 200 + (u - x) * k, 125 + (v - z) * k, 'Store', 18)
    person(g, 200, 125, a, 21)
    $('nearDistance').textContent = Math.round(d) + ' m'
  }
  return { show, update }
}
