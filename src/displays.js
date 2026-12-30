import { glyph } from './glyphs.js'
import argos from '../assets/argos.svg'
import { wordmark } from './branding.js'
import { real } from './real.js'
import { products } from './stock.js'

const font = 'MaryAnn,"Mary Ann",Nunito,Arial'
const steel = 0x394142,
  white = 0xf9f8ee
export function displays({ box, form, plane, texture, sign, light, images }) {
  const frost = texture(64, 48, (c) => {
    c.fillStyle = '#f9f7e9'
    c.beginPath()
    c.ellipse(32, 24, 22, 22, 0, 0, Math.PI * 2)
    c.fill()
  })
  const badge = texture(768, 526, (c) => {
    c.scale(768 / 341.2, 526 / 233.4)
    const doc = new DOMParser().parseFromString(argos, 'image/svg+xml')
    for (const path of doc.querySelectorAll('path')) {
      c.save()
      const move = path.parentElement.getAttribute('transform')
      if (move) c.translate(...move.match(/[-.\d]+/g).map(Number))
      c.fillStyle = path.getAttribute('fill')
      c.fill(new Path2D(path.getAttribute('d')))
      c.restore()
    }
  })
  box(7.6, 5.2, 0.5, 2.38, 1.63, 0.208, 0xbb291b)
  form(plane, 7.6, 5.2, 0.606, 2.37, 1.624, 1, badge)
  const photo = (c, id, x, y, height, angle) => {
    const [, , , , l, t, r, b] = real[id - 40],
      img = images[id - 38],
      u = img.width / 1000
    const width = (height * (r - l)) / (b - t)
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.shadowColor = '#28120867'
    c.shadowBlur = 22
    c.shadowOffsetY = 16
    c.shadowOffsetX = 8
    c.drawImage(img, l * u, t * u, (r - l) * u, (b - t) * u, -width / 2, -height / 2, width, height)
    c.restore()
  }
  function poster(id) {
    const deal = id === 41,
      tea = id === 46
    return texture(600, 840, (c, w, h) => {
      const base = deal ? '#421d75' : tea ? '#602235' : '#e75007'
      c.fillStyle = base
      c.fillRect(0, 0, w, h)
      c.fillStyle = deal ? '#ffdf39' : '#fff3ca'
      c.beginPath()
      c.arc(460, 634, 386, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = 'white'
      c.textAlign = 'center'
      c.font = '900 ' + (deal ? 80 : 68) + 'px ' + font
      c.fillText(deal ? 'Nectar Prices' : tea ? 'Time for tea' : 'Fresh mornings', 300, 112, 538)
      c.font = '700 36px ' + font
      c.fillText(
        deal ? 'Kellogg’s Crunchy Nut' : tea ? 'Twinings English Breakfast' : 'Eager Orange · 1 litre',
        300,
        175,
        520,
      )
      if (id === 50) {
        photo(c, 51, 173, 477, 429, -0.14)
        photo(c, 50, 334, 454, 485, 0.11)
      } else photo(c, id, 298, 468, tea ? 402 : 454, -0.1)
      c.fillStyle = deal ? '#ffda28' : '#fff'
      c.beginPath()
      c.arc(461, 614, 117, 0, 2 * Math.PI)
      c.fill()
      c.lineWidth = 8
      c.strokeStyle = base
      c.stroke()
      c.fillStyle = deal ? '#321358' : base
      c.font = '900 68px ' + font
      c.fillText('£' + (products[id][1] / 100).toFixed(2), 461, 634, 195)
      c.fillStyle = base
      c.fillRect(0, 748, w, 92)
      wordmark(c, 142, 766, 316)
    })
  }
  for (const [x, id] of [
    [-6.32, 46],
    [-4.48, 50],
    [4.48, 41],
  ]) {
    for (const k of [-1, 1]) box(x + k * 0.51, 3.46, 0.223, 0.009, 0.8, 0.008, steel)
    box(x, 2.105, 0.245, 1.442, 2.012, 0.062, steel)
    box(x, 2.105, 0.279, 1.402, 1.969, 0.009, white)
    const ad = poster(id)
    form(plane, x, 2.105, 0.288, 1.36, 1.904, 1, ad)
    form(plane, x, 2.105, 0.209, 1.36, 1.904, 1, ad, Math.PI)
  }
  // Illuminated panel and a smaller store directory beside the door.
  const hours = texture(480, 584, (c, w, h) => {
    c.fillStyle = '#293037'
    c.fillRect(0, 0, w, h)
    wordmark(c, 52, 39, 376, '#ff872c')
    c.fillStyle = '#fff'
    c.font = '800 45px ' + font
    c.fillText('Knightsbridge', 45, 186)
    c.fillRect(45, 217, 390, 2)
    c.font = '800 31px ' + font
    c.fillText('Welcome', 45, 274)
    c.font = '600 29px ' + font
    ;['Customer services', 'Argos collection', 'Self checkout'].forEach((txt, j) =>
      c.fillText(txt, 45, 338 + j * 54),
    )
    c.fillStyle = '#ff7c19'
    c.fillRect(0, 517, w, 67)
    c.fillStyle = '#fff'
    c.font = '800 28px ' + font
    c.fillText('Entrance', 45, 561)
    glyph(c, 'arrow', 196, 551, 36)
  })
  form(plane, -2.295, 1.845, 0.194, 0.807, 0.98, 1, hours)
  form(plane, -2.295, 1.845, 0.19, 0.807, 0.98, 1, hours, Math.PI)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const x = s * (2.64 + 1.84 * j)
      for (const edge of [-1, 1]) box(x + 0.866 * edge, 1.99, 0.114, 0.025, 3.59, 0.019, 0x20282c)
      for (let i = 0; i < 9; i++) form(plane, x + 0.185 * (i - 4), 1.239, 0.157, 0.077, 0.052, 1, frost)
    }
    box(s * 5.405, 0.948, 0.195, 7.326, 0.035, 0.081, steel)
  }
  const strip = light(0xffead0)
  for (const s of [-1, 1]) box(5.44 * s, 3.111, 0.204, 7.32, 0.036, 0.057, strip)
}
