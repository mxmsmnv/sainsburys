import scan from 'remixicon/icons/Device/barcode-box-line.svg'
import pay from 'remixicon/icons/Finance/bank-card-line.svg'
import bag from 'remixicon/icons/Finance/shopping-bag-3-line.svg'
import receipt from 'remixicon/icons/Document/receipt-line.svg'
import done from 'remixicon/icons/System/checkbox-circle-line.svg'
import cart from 'remixicon/icons/Finance/shopping-cart-2-line.svg'
import arrow from 'remixicon/icons/Arrows/arrow-right-line.svg'
import up from 'remixicon/icons/Arrows/arrow-up-line.svg'
import turn from 'remixicon/icons/Arrows/corner-up-right-line.svg'
import close from 'remixicon/icons/System/close-line.svg'
import back from 'remixicon/icons/Arrows/arrow-left-s-line.svg'
import check from 'remixicon/icons/System/check-line.svg'
// Remix Icon paths for textures painted on a canvas.
const icons = {}
for (const [name, svg] of Object.entries({
  scan, pay, bag, receipt, done, cart, arrow, up, turn, close, back, check,
})) {
  const path = new Path2D()
  for (const el of new DOMParser().parseFromString(svg, 'image/svg+xml').querySelectorAll('path'))
    path.addPath(new Path2D(el.getAttribute('d')))
  icons[name] = path
}
export function glyph(p, key, x, y, size, c = '#ffffff') {
  p.save()
  p.translate(x - size / 2, y - size / 2)
  p.scale(size / 24, size / 24)
  p.fillStyle = c
  p.fill(icons[key])
  p.restore()
}
