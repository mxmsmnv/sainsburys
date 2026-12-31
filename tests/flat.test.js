import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { radius } from '../src/collision.js'

// The furniture of the ground floor is written as plain solid(x, z, width, depth) calls.
const source = readFileSync(new URL('../src/apartmentModel.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/flatDetails.js', import.meta.url), 'utf8')
const find = (x, z) => {
  const m = [...source.matchAll(/solid\((-?[\d.]+), (-?[\d.]+), ([\d.]+), ([\d.]+)\)/g)].map((m) => m.slice(1).map(Number)).find((b) => Math.hypot(b[0] - x, b[1] - z) < 0.25)
  assert(m, `Nothing solid near ${x}, ${z}`)
  return m
}
test('There is room to walk round the furniture in the living room', () => {
  const need = 2 * radius + 0.02
  const sofa = find(2.56, 2.3), table = find(2.72, 0.86), console = find(2.96, -0.32), chair = find(4.3, 0.5), plant = find(4.7, 2.66)
  const gap = (a, b, i) => Math.abs(a[i] - b[i]) - (a[i + 2] + b[i + 2]) / 2
  assert(gap(sofa, table, 1) >= need, 'sofa and table')
  assert(gap(console, table, 1) >= need, 'television and table')
  assert(gap(chair, table, 0) >= need, 'armchair and table')
  assert(gap(plant, sofa, 0) >= need, 'plant and sofa')
})
