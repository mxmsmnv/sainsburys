import test from 'node:test'
import assert from 'node:assert/strict'
import { ShoppingCart, money } from '../src/ShoppingCart.js'

test('Grouping keeps physical units distinct and respects different prices', () => {
  const cart = new ShoppingCart()
  const first = { name: 'Tea', price: 230 },
    second = { ...first },
    sale = { ...first, price: 180 }
  assert.equal(cart.add(first), true)
  assert.equal(cart.add(first), false)
  cart.add(second)
  cart.add(sale)
  assert.deepEqual(
    cart.lines.map((line) => line.amount),
    [460, 180],
  )
  assert.equal(money(cart.total), '£6.40')
  assert.equal(cart.remove(first), true)
  assert.equal(cart.remove(first), false)
  assert.equal(cart.lines[0].units[0], second)
  assert.equal(cart.total, 410)
  assert.deepEqual(cart.empty(), [second, sale])
  assert.equal(cart.items.length, 0)
  assert.equal(cart.total, 0)
})
