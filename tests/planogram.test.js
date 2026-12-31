import assert from 'node:assert/strict'
import test from 'node:test'
import { Vector3 } from 'three'
import { Shelf } from '../src/Shelf.js'
import { firstPantry, pantry } from '../src/pantry.js'
import { coldName, coldRow, endRows, shelfRow, shelfRows } from '../src/planogram.js'
import { shots } from '../src/shots.js'

const known = new Set(shots.map(([key]) => key))
const size = (token) => {
  if (known.has(token)) return shots.find(([key]) => key === token).slice(5, 7)
  const id = Number(token)
  return id >= firstPantry ? pantry[id - firstPantry].slice(5, 7) : null
}

test('Every new grocery has a unique label and fits a stocked shelf', () => {
  const seen = new Set()
  const stand = (tokens, clear, span) => {
    for (const token of tokens) {
      assert(!/^r\d/.test(token) || known.has(token), token)
      seen.add(token)
      const pack = size(token)
      if (pack) assert(pack[1] <= clear && pack[0] <= span, token)
    }
  }
  for (let aisle = 1; aisle <= 7; aisle++)
    for (const side of [-1, 1]) {
      for (let row = 0; row < shelfRows(aisle); row++) stand(shelfRow(aisle, side, row), shelfRows(aisle) === 4 ? 400 : 332, 766)
      for (const row of endRows(aisle, side)) stand(row, 332, 1240)
    }
  for (let i = 0; i < pantry.length; i++) assert(seen.has(String(firstPantry + i)), pantry[i][0])
  for (const [key, name] of shots) assert(seen.has(key), name)
})

test('Every closed case is named and stocked on each shelf', () => {
  for (const side of [-1, 1])
    for (let bay = side < 0 ? 6 : 0; bay < 13; bay++) {
      assert(coldName(side, bay))
      for (let row = 0; row < 5; row++) assert(coldRow(side, bay, row).every(Boolean))
    }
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
