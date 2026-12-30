import { wordmark } from './branding.js'
import scan from 'remixicon/icons/Device/barcode-box-line.svg'
import pay from 'remixicon/icons/Finance/bank-card-line.svg'
import bag from 'remixicon/icons/Finance/shopping-bag-3-line.svg'
import receipt from 'remixicon/icons/Document/receipt-line.svg'
import done from 'remixicon/icons/System/checkbox-circle-line.svg'
import cart from 'remixicon/icons/Finance/shopping-cart-2-line.svg'
import arrow from 'remixicon/icons/Arrows/arrow-right-line.svg'
const icons = {}
for (const [name, svg] of Object.entries({ scan, pay, bag, receipt, done, cart, arrow })) {
  const path = new Path2D()
  for (const el of new DOMParser().parseFromString(svg, 'image/svg+xml').querySelectorAll('path'))
    path.addPath(new Path2D(el.getAttribute('d')))
  icons[name] = path
}
const ink = '#404040',
  accent = '#f06c00',
  green = '#007550',
  white = '#ffffff',
  muted = '#616161'
export function glyph(p, key, x, y, size, c = white) {
  p.save()
  p.translate(x - size / 2, y - size / 2)
  p.scale(size / 24, size / 24)
  p.fillStyle = c
  p.fill(icons[key])
  p.restore()
}
function box(p, x, y, w, h, c, r = 0) {
  p.fillStyle = c
  p.beginPath()
  p.roundRect(x, y, w, h, r)
  p.fill()
}
function text(p, label, x, y, size, c = ink, weight = 800, align = 'left', width = 960) {
  p.font = weight + ' ' + size + 'px Mona Sans'
  p.fillStyle = c
  p.textAlign = align
  p.textBaseline = 'middle'
  p.fillText(label, x, y, width)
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
  box(p, 857, 17, 113, 72, '#cc4900', 20)
  text(p, '0' + n, 913, 55, 45, white, 900, 'center')
  if (idle) {
    box(p, 47, 154, 199, 199, '#fff0dd', 100)
    glyph(p, 'scan', 146, 254, 124, accent)
    text(p, 'Welcome', 294, 209, 84)
    text(p, 'Scan an item to start', 298, 301, 53, muted, 650)
    box(p, 0, 433, 1000, 167, ink)
    glyph(p, 'pay', 231, 517, 82)
    text(p, 'Card only', 302, 521, 64, white)
    return
  }
  const step = scan ? 0 : pay ? 1 : phase === 'receipt' || phase === 'collect' ? 3 : 2
  for (let i = 0; i < 4; i++) {
    const x = 46 + i * 236
    box(p, x, 135, 204, 11, i <= step ? accent2 : '#e8e2de', 6)
  }
  if (scan || phase === 'ready') {
    glyph(p, scan ? 'scan' : 'done', 74, 208, 66, scan ? accent : green)
    text(p, scan ? 'Scan item' : 'Ready to pay', 128, 211, 54)
    text(p, count + ' / ' + all, 948, 211, 51, muted, 800, 'right')
    if (!count) {
      box(p, 40, 275, 920, 155, '#fff0de', 26)
      text(p, 'Next item', 70, 316, 36, '#974106')
      text(p, next?.name || 'Place barcode over scanner', 70, 383, 47, ink, 800, 'left', 857)
    } else {
      const list = items.slice(-3)
      list.forEach((o, i) => {
        const y = 294 + 64 * i
        if (i === list.length - 1) box(p, 39, y - 32, 922, 63, '#e5f5ee', 15)
        glyph(p, 'done', 79, y, 41, green)
        text(p, o.name, 119, y + 2, 40, ink, 760, 'left', 635)
        text(p, money(o.price), 931, y + 2, 42, ink, 850, 'right')
      })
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
    box(p, 47, 211, 170, 170, paid ? '#def3eb' : '#ffecd8', 85)
    glyph(p, symbol, 132, 296, 103, accent2)
    text(p, title, 250, 251, 63, ink, 900, 'left', 720)
    text(p, sub, 253, 346, 46, muted, 700, 'left', 702)
    if (packing) box(p, 253, 406, 675, 9, '#e8e2de', 5)
    if (packing && packed) box(p, 253, 406, (675 * packed) / count, 9, green, 5)
  }
  box(p, 0, 479, 1000, 121, paid ? green : ink)
  text(p, paid ? 'Paid' : phase === 'ready' ? 'Pay by card' : 'Total', 44, 543, 53, white)
  text(p, sum, phase === 'ready' ? 819 : 952, 545, 73, white, 900, 'right')
  if (phase === 'ready') {
    box(p, 848, 494, 119, 91, accent, 20)
    glyph(p, 'arrow', 907, 539, 68)
  }
}
