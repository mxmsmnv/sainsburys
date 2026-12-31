import { wordmark } from './branding.js'
import { glyph } from './glyphs.js'
const ink = '#242426',
  accent = '#f06c00',
  green = '#08654b',
  white = '#ffffff',
  muted = '#505257'
function box(p, x, y, w, h, c, r = 0) {
  p.fillStyle = c
  p.beginPath()
  p.roundRect(x, y, w, h, r)
  p.fill()
}
function text(p, label, x, y, size, c = ink, weight = 800, align = 'left', width = 960) {
  p.font = weight + ' ' + size + 'px Inter, sans-serif'
  p.fillStyle = c
  p.textAlign = align
  p.textBaseline = 'middle'
  p.fillText(label, x, y, width)
}
// Wrap before scaling, especially for multi-word grocery names on a small display.
function productName(p, name, y, width, size) {
  p.font = '750 ' + size + 'px Inter, sans-serif'
  const draw = (part, cy) => text(p, part, 40, cy, size, ink, 750, 'left', width)
  if (p.measureText(name).width <= width || !name.includes(' ')) return draw(name, y)
  const words = name.split(' ')
  let split = 1
  let best = Infinity
  for (let i = 1; i < words.length; i++) {
    const widest = Math.max(
      p.measureText(words.slice(0, i).join(' ')).width,
      p.measureText(words.slice(i).join(' ')).width,
    )
    if (widest < best) {
      split = i
      best = widest
    }
  }
  draw(words.slice(0, split).join(' '), y - size * 0.55)
  draw(words.slice(split).join(' '), y + size * 0.55)
}
const money = (n) => '£' + (n / 100).toFixed(2)
export function screenArt(p, n, items, all, phase, next, packed = 0) {
  const count = items.length,
    sum = money(items.reduce((v, o) => v + o.price, 0))
  const idle = phase === 'idle',
    scan = phase === 'scan',
    pay = phase === 'ready' || phase === 'tap'
  const paid = !idle && !scan && !pay,
    packing = phase === 'pack' || phase === 'open'
  const accent2 = paid ? green : accent
  box(p, 0, 0, 1000, 600, '#ffffff')
  box(p, 0, 0, 1000, 106, accent)
  wordmark(p, 33, 21, 331)
  text(p, 'Self checkout', 831, 56, 39, white, 800, 'right')
  box(p, 857, 17, 113, 72, '#e55000', 4)
  text(p, '0' + n, 913, 55, 45, white, 900, 'center')
  if (idle) {
    box(p, 47, 154, 199, 199, '#f2f2f2', 100)
    glyph(p, 'scan', 146, 254, 124, accent)
    text(p, 'Welcome', 294, 209, 84)
    text(p, 'Scan an item to start', 298, 301, 53, muted, 650)
    box(p, 0, 433, 1000, 167, ink)
    glyph(p, 'pay', 231, 517, 82)
    text(p, 'Card only', 302, 521, 64, white)
    return
  }
  // The HUD already shows all four stages. Give the physical display enough
  // room to keep the latest product and its price legible across the counter.
  if (scan || phase === 'ready') {
    const ready = phase === 'ready'
    const title = ready ? 'Ready to pay' : count ? 'Item added' : 'Scan an item'
    glyph(p, count ? 'done' : 'scan', 69, 170, 65, count ? green : accent)
    text(p, title, 118, 172, 57, ink, 800, 'left', 560)
    text(p, count + ' / ' + all, 950, 172, 55, ink, 750, 'right', 253)
    box(p, 0, 226, 1000, 11, '#ecebe7')
    if (count) box(p, 0, 226, 1000 * count / all, 11, green)
    if (ready) {
      const recent = items.slice(-3)
      recent.forEach((item, i) => {
        const last = i === recent.length - 1
        const y = 277 + i * 80
        if (last) box(p, 0, y - 40, 1000, 80, '#e5f6ed')
        else box(p, 40, y + 38, 920, 2, '#dedede')
        text(p, item.name, 40, y, 50, ink, last ? 790 : 650, 'left', 680)
        text(p, money(item.price), 956, y, 53, last ? green : ink, 800, 'right', 210)
      })
    } else if (!count) {
      productName(p, next?.name || 'Place barcode over scanner', 355, 912, 70)
    } else {
      const item = items.at(-1)
      box(p, 0, 237, 1000, 142, '#e5f6ed')
      productName(p, item.name, 308, 645, 58)
      text(p, money(item.price), 956, 310, 73, green, 850, 'right', 245)
      if (next) {
        text(p, 'Next', 40, 428, 43, '#903c00')
        text(p, next.name, 177, 428, 48, ink, 700, 'left', 780)
      }
    }
  } else {
    const [symbol, title, sub] = {
      tap: ['pay', 'Tap your card', 'Use the reader on the right'],
      paid: ['done', 'Payment approved', 'Printing receipt…'],
      open: ['bag', 'Open a bag', 'Ready to pack'],
      pack: ['bag', 'Pack your items', packed + ' / ' + count + ' packed'],
      receipt: ['receipt', 'Take your receipt', 'Printer on the left'],
      collect: ['done', 'Thank you', 'Collect your bags'],
    }[phase]
    box(p, 47, 211, 170, 170, '#f2f2f2', 85)
    glyph(p, symbol, 132, 296, 103, accent2)
    text(p, title, 250, 234, 72, ink, 850, 'left', 720)
    text(p, sub, 253, 336, 52, muted, 650, 'left', 702)
    if (packing) box(p, 253, 406, 675, 9, '#d8d8d8', 5)
    if (packing && packed) box(p, 253, 406, (675 * packed) / count, 9, green, 5)
  }
  box(p, 0, 479, 1000, 121, paid ? green : ink)
  text(p, paid ? 'Paid' : phase === 'ready' ? 'Pay by card' : 'Total', 44, 543, 53, white)
  text(p, sum, phase === 'ready' ? 819 : 952, 545, 82, white, 850, 'right', 435)
  if (phase === 'ready') {
    box(p, 848, 494, 119, 91, accent, 4)
    glyph(p, 'arrow', 907, 539, 68)
  }
}
