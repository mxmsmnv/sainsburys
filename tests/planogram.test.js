import assert from 'node:assert/strict'
import test from 'node:test'
import { Vector3 } from 'three'
import { Shelf } from '../src/Shelf.js'
import { firstPantry, pantry } from '../src/pantry.js'
import { facing } from '../src/planogram.js'

test('Every new grocery has a unique label and fits a stocked shelf', () => {
  const seen = new Set()
  for (const [aisle, rows] of [2, 4, 5, 5, 5, 5, 5, 4].entries()) {
    for (let row = 0; row < rows; row++) {
      for (const side of [-1, 1]) {
        for (let col = 0; col < 8; col++) {
          const id = facing(aisle, side, row, col >> 1, col % 2, null)
          if (id < firstPantry) continue
          const [name, price, , , shape, width, height] = pantry[id - firstPantry]
          const stacks = height <= 165 || shape === 'can' ? 2 : 1
          assert(stacks * (height + 2) <= (rows === 4 ? 407 : 338), name)
          assert(price > 0 && width < 766, name)
          seen.add(name)
        }
      }
    }
  }
  assert.equal(seen.size, pantry.length)
})

test('Picking a stacked bar removes the uppermost remaining item first', () => {
  const top = {},
    middle = { above: top }
  const bottom = { above: middle, pos: new Vector3(), normal: new Vector3(0, 0, 1) }
  const target = { userData: { item: bottom } }
  const shelf = new Shelf([target], () => {})
  shelf.raycaster = {
    setFromCamera() {},
    intersectObjects: (objects) => objects.map((object) => ({ object })),
  }
  for (const item of [top, middle, bottom]) {
    assert.equal(shelf.pick(new Vector3(0, 0, 1), null, 0, 0), item)
    item.taken = true
  }
})
