export const money = (pennies) => '£' + (pennies / 100).toFixed(2)

// Group by product and price for display, retaining each physical unit for scanning.
export function purchaseLines(items) {
  const lines = new Map()
  for (const item of items) {
    const key = item.price + '|' + item.name
    if (!lines.has(key)) lines.set(key, { name: item.name, units: [], amount: 0 })
    const line = lines.get(key)
    line.units.push(item)
    line.amount += item.price
  }
  return [...lines.values()]
}

export class ShoppingCart {
  #items = []
  get items() {
    return this.#items
  }
  get total() {
    return this.#items.reduce((sum, item) => sum + item.price, 0)
  }
  get lines() {
    return purchaseLines(this.#items)
  }
  add(item) {
    if (this.#items.includes(item)) return false
    this.#items.push(item)
    return true
  }
  remove(item) {
    const i = this.#items.indexOf(item)
    if (i < 0) return false
    this.#items.splice(i, 1)
    return true
  }
  empty() {
    return this.#items.splice(0)
  }
}
