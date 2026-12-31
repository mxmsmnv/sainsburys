import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../src/london.json' with { type: 'json' }
import { inside, londonSpace } from '../src/londonSpace.js'

// A one-metre, four-connected flood from the shop. The padding keeps neighbours
// of boundary cells away from the start/end of the adjacent row.
function walkFromShop(free) {
  const xs = data.bounds.map(([x]) => x),
    zs = data.bounds.map(([, z]) => z)
  const west = Math.floor(Math.min(...xs)) - 2,
    north = Math.floor(Math.min(...zs)) - 2
  const width = Math.ceil(Math.max(...xs)) - west + 3,
    height = Math.ceil(Math.max(...zs)) - north + 3
  const seen = new Uint8Array(width * height),
    queue = new Uint32Array(seen.length)
  const id = (x, z) => (z - north) * width + x - west
  let count = 0
  function check(i, from = i) {
    if (seen[i]) return
    const x = (i % width) + west,
      z = Math.floor(i / width) + north
    if (free(x, z)) {
      if (!free((x + (from % width) + west) / 2, (z + Math.floor(from / width) + north) / 2)) return
      seen[i] = 1
      queue[count++] = i
    } else seen[i] = 2
  }
  check(id(1304, 545))
  assert.equal(count, 1, 'Store spawn overlaps a collision shape')
  for (let j = 0; j < count; j++) {
    const i = queue[j]
    check(i - 1, i)
    check(i + 1, i)
    check(i - width, i)
    check(i + width, i)
  }
  return (x, z) => {
    if (!free(x, z)) return false
    for (const u of [Math.floor(x), Math.ceil(x)])
      for (const v of [Math.floor(z), Math.ceil(z)]) {
        if (seen[id(u, v)] === 1 && free((u + x) / 2, (v + z) / 2)) return true
      }
    return false
  }
}
const { free } = londonSpace()
const reaches = walkFromShop(free)

test('Tube exits connect to the store on foot', () => {
  assert.ok(data.tube.length >= 9)
  const blocked = data.tube.filter(([x, z]) => !reaches(x, z))
  assert.deepEqual(blocked, [])
  assert.deepEqual([...new Set(data.tube.map((p) => p[2]))].sort(), ['Knightsbridge', 'South Kensington'])
})

// Roads may end at a doorway, or run along a simplified facade. Count direct
// access separately from a nearby detour of at most two metres.
function nearby(x, z) {
  for (let r = 0.5; r <= 2; r += 0.5)
    for (let i = 0; i < 24; i++) {
      const angle = (i * Math.PI) / 12
      if (reaches(x + r * Math.sin(angle), z + r * Math.cos(angle))) return true
    }
  return false
}

test('Each named street has a walkable route from the store', (t) => {
  const names = new Map(),
    gaps = new Map()
  let total = 0,
    clear = 0
  for (const [name, width, , points] of data.roads) {
    if (!name) continue
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        [c, d] = points[i]
      const length = Math.hypot(c - a, d - b)
      if (!length) continue
      const n = Math.ceil(length / 2)
      for (let j = 0; j <= n; j++) {
        const x = a + ((c - a) * j) / n,
          z = b + ((d - b) * j) / n
        if (!inside(data.bounds, x, z)) continue
        total++
        if (!names.has(name)) names.set(name, 0)
        let ok = reaches(x, z)
        for (let s = 0.5; !ok && s <= width / 2; s += 0.5) {
          const dx = ((d - b) * s) / length,
            dz = ((a - c) * s) / length
          ok = reaches(x + dx, z + dz) || reaches(x - dx, z - dz)
        }
        if (ok) {
          clear++
          names.set(name, names.get(name) + 1)
        } else if (!gaps.has(name) && !nearby(x, z)) {
          gaps.set(name, [Math.round(x), Math.round(z)])
        }
      }
    }
  }
  t.diagnostic(
    `${names.size} names, ${clear}/${total} samples directly accessible, ${total - clear} checked for local detours`,
  )
  assert.ok(names.size >= 125)
  assert.deepEqual([...gaps], [], 'No walkable point within 2 m')
  assert.deepEqual(
    [...names].filter(([, n]) => !n),
    [],
  )
})
