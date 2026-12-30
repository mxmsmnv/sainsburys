import { money } from './ShoppingCart.js'

export class CartView {
  constructor(root, onReturn) {
    this.onReturn = onReturn
    for (const id of ['sum', 'count', 'list', 'bagSummary', 'pay']) this[id] = root.getElementById(id)
  }
  render(cart) {
    const count = cart.items.length
    this.sum.textContent = money(cart.total)
    this.count.textContent = count
    this.list.textContent = count ? '' : 'Walk up to a shelf and click a product.'
    for (const line of cart.lines) this.list.append(this.row(line))
    this.bagSummary.hidden = !count
    this.bagSummary.textContent =
      count + (count === 1 ? ' item' : ' items') + ' · ' + this.sum.textContent
    this.pay.hidden = !count
    this.pay.textContent = 'Find self checkout →'
  }
  row({ name, units, amount }) {
    const row = document.createElement('div')
    row.className = 'row'
    const label = document.createElement('span')
    label.textContent = name + ' × ' + units.length
    const remove = document.createElement('button')
    remove.title = 'Return one ' + name + ' to shelf'
    remove.setAttribute('aria-label', remove.title)
    remove.onclick = () => this.onReturn(units.at(-1))
    row.append(label, money(amount), remove)
    return row
  }
}
