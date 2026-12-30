import { Vector3, Raycaster } from 'three'

// Index static shelf facings once. Only the nine cells around the shopper can be reached.
const reach = 2.15
const cell = n => Math.floor(n / reach)
export function interactions(targets, hint, dot, money, inspect) {
  const bins = new Map()
  for (const mesh of targets) {
    const key = cell(mesh.position.x) + ':' + cell(mesh.position.z)
    if (!bins.has(key)) bins.set(key, [])
    bins.get(key).push(mesh)
  }
  const overlay = document.createElement('div')
  overlay.id = 'interactions'
  const bar = document.createElement('div')
  bar.className = 'actionBar'
  const price = document.createElement('button')
  price.type = 'button'
  price.innerHTML = 'Price <kbd>L</kbd>'
  price.title = 'Read shelf ticket'
  bar.append(hint, price)
  const dots = Array.from({ length: 3 }, () => document.createElement('i'))
  for (const el of [dot, ...dots]) el.setAttribute('aria-hidden', 'true')
  overlay.append(dot, ...dots, bar)
  document.body.append(overlay)
  const projected = new Vector3(), anchor = new Vector3(), ray = new Raycaster()
  let selected
  price.onclick = () => { if (selected && !selected.taken) inspect(selected.id) }
  function position(el, x, y) {
    el.style.left = Math.round(x) + 'px'
    el.style.top = Math.round(y) + 'px'
  }
  function project(pos, camera) {
    projected.copy(pos).project(camera)
    if (Math.abs(projected.z) > 1 || Math.abs(projected.x) > .97 || Math.abs(projected.y) > .95) return
    return { x: (1 + projected.x) * innerWidth / 2, y: (1 - projected.y) * innerHeight / 2 }
  }
  function hide() {
    selected = null
    overlay.hidden = hint.hidden = dot.hidden = true
    return null
  }
  hide()
  function update(p, camera, direct, desk, till) {
    camera.updateMatrixWorld()
    let point, item, count = 0
    if (desk || till) {
      if (desk === 'cafe') anchor.set(-8.14,1.26,-21.86)
      else if (desk) anchor.set(-6.49, 1.43, -3.4)
      else anchor.set(till.root.position.x, 1.46, -22.05)
      point = project(anchor, camera)
    } else {
      const candidates = [], nearby = []
      const cx = cell(p.x), cz = cell(p.z)
      for (let i = cx-1; i <= cx+1; i++) for (let j = cz-1; j <= cz+1; j++) {
        const group = bins.get(i + ':' + j)
        if (!group) continue
        for (const mesh of group) {
          const o = mesh.userData.item
          if (o.taken || o.normal.dot(p) <= o.normal.dot(o.pos)) continue
          const distance = p.distanceToSquared(o.pos)
          if (distance > 6.25) continue
          nearby.push(mesh)
          if (distance > reach*reach || (o.above && !o.above.taken)) continue
          const pt = project(o.pos, camera)
          if (!pt) continue
          const offset = Math.hypot(pt.x-innerWidth/2, pt.y-innerHeight/2)
          if (o !== direct && offset > Math.min(innerWidth * .46, innerHeight * .44)) continue
          candidates.push({ ...pt, item:o, score:o === direct ? -1 : offset + distance*6 - (o === selected ? 14 : 0) })
        }
      }
      candidates.sort((a,b) => a.score-b.score)
      const used = [], ids = new Set()
      let checks = 0
      for (const candidate of candidates) {
        const o = candidate.item
        if (ids.has(o.id) || used.some(pt => Math.hypot(pt.x-candidate.x,pt.y-candidate.y) < 55)) continue
        if (o !== direct) {
          if (++checks > 10) break
          ray.set(p, projected.subVectors(o.pos,p).normalize())
          if (ray.intersectObjects(nearby,false)[0]?.object.userData.item !== o) continue
        }
        used.push(candidate)
        ids.add(o.id)
        if (!point) {
          point = candidate
          item = o
        } else {
          position(dots[count++], candidate.x, candidate.y)
          if (count === dots.length) break
        }
      }
      if (!item) return hide()
    }
    dots.forEach((el,i) => { el.hidden = i >= count })
    dot.hidden = !point
    if (point) position(dot,point.x,point.y)
    const title = desk === 'cafe' ? 'Café & Bakery' : desk ? 'Customer services' : till ? 'Self checkout' : item.name
    const detail = item ? money(item.price) : ''
    const action = desk === 'cafe' ? 'Order' : desk ? 'Talk' : till ? 'Start' : 'Take'
    const key = title + detail
    if (key !== hint.dataset.item) {
      hint.dataset.item = key
      hint.classList.toggle('service',desk === true)
      hint.classList.toggle('cafe',desk === 'cafe')
      hint.classList.toggle('atTill',!!till)
      const name = document.createElement('strong'), amount = document.createElement('span'), button = document.createElement('b')
      name.textContent = title
      amount.textContent = detail
      button.textContent = action
      hint.replaceChildren(name,amount,button)
      hint.setAttribute('aria-label', action + ' ' + title + ' ' + detail)
      price.hidden = !item
    }
    selected = item
    overlay.hidden = hint.hidden = false
    const x = point?.x ?? innerWidth/2
    const y = point?.y ?? innerHeight*.55
    position(bar, Math.max(194,Math.min(innerWidth-194,x)), y < 190 ? y+64 : y-64)
    return item
  }
  return { update, hide }
}
