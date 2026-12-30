// Original illustrations for the own-label range. No extra network requests or image decodes.

const formats = {
  cereal: ['box', 178, 287, 76],
  pasta: ['pouch', 172, 246, 92],
  pulses: ['tin', 106, 151, 106],
  soup: ['tin', 108, 153, 108],
  coffee: ['pouch', 144, 248, 90],
  tea: ['box', 174, 148, 99],
  biscuit: ['box', 225, 146, 78],
  snack: ['pouch', 176, 272, 99],
  chocolate: ['bar', 112, 248, 26],
  soda: ['can', 94, 169, 94],
}
const line = (kind, title, size, pence, colour, accent) => [
  title.replace('|', ' ') + ' ' + size,
  pence,
  colour,
  null,
  ...formats[kind],
  { kind, title, size, accent },
]
export const firstPantry = 103
export const pantry = [
  line('cereal', 'Honey|Hoops', '375g', 165, '#be5210', '#ffd058'),
  line('cereal', 'Cocoa|Pops', '375g', 185, '#552a24', '#e7a667'),
  line('cereal', 'Berry|Crunch', '450g', 235, '#962647', '#ec6977'),
  line('cereal', 'Maple|Granola', '500g', 275, '#284f54', '#eeb76e'),
  line('pasta', 'Farfalle', '500g', 85, '#1f5b41', '#ffcb61'),
  line('pasta', 'Rigatoni', '500g', 95, '#203454', '#f5cd74'),
  line('pasta', 'Fusilli', '500g', 85, '#a44522', '#ffcf72'),
  line('pasta', 'Orzo', '500g', 145, '#265e75', '#f4c471'),
  line('pulses', 'Chickpeas', '400g', 49, '#ad431d', '#f8ca78'),
  line('pulses', 'Red kidney|beans', '400g', 55, '#433468', '#b23632'),
  line('pulses', 'Cannellini|beans', '400g', 59, '#375e40', '#f5e1bd'),
  line('pulses', 'Green|lentils', '390g', 65, '#164a55', '#b1be66'),
  line('soup', 'Carrot &|coriander', '400g', 90, '#a33713', '#ef9b32'),
  line('soup', 'Pea &|ham', '400g', 95, '#205237', '#a5b844'),
  line('coffee', 'Colombian|ground coffee', '227g', 375, '#513329', '#d99955'),
  line('coffee', 'Italian|espresso', '227g', 335, '#1e2430', '#ac6747'),
  line('tea', 'Earl Grey', '50 bags', 160, '#174d64', '#eed687'),
  line('tea', 'Green tea', '40 bags', 145, '#27603c', '#b8cc56'),
  line('biscuit', 'Ginger|snaps', '250g', 95, '#912d22', '#ebb15c'),
  line('biscuit', 'Oat|biscuits', '300g', 105, '#2c415d', '#d9a469'),
  line('snack', 'Sweet|popcorn', '100g', 125, '#972745', '#ffebbe'),
  line('snack', 'Sea salt|crisps', '150g', 155, '#145578', '#f3cc6c'),
  line('snack', 'Smoky BBQ|crisps', '150g', 155, '#7e2724', '#ed9e47'),
  line('snack', 'Tortilla|chips', '200g', 140, '#295739', '#fac451'),
  line('chocolate', 'Sea salt|dark chocolate', '100g', 185, '#172e48', '#a0bdcf'),
  line('chocolate', 'Orange|dark chocolate', '100g', 185, '#381e19', '#ff9836'),
  line('chocolate', 'Hazelnut|milk chocolate', '100g', 175, '#734237', '#d9a467'),
  line('chocolate', 'Raspberry|white chocolate', '100g', 185, '#923857', '#f8cfb2'),
  line('soda', 'Cloudy|lemonade', '330ml', 65, '#357455', '#fff277'),
  line('soda', 'Blood|orange', '330ml', 75, '#a33329', '#ff9a39'),
  line('soda', 'Pink|grapefruit', '330ml', 75, '#9c2953', '#ff9887'),
  line('soda', 'Lime &|lemon', '330ml', 65, '#266041', '#b6dc59'),
  line('soda', 'Sparkling|apple', '330ml', 70, '#237766', '#aedd69'),
  line('soda', 'Black|cherry', '330ml', 75, '#59214c', '#ee5061'),
  line('soda', 'Tonic|water', '330ml', 65, '#164568', '#aeeff2'),
  line('soda', 'Soda|water', '330ml', 55, '#2b587c', '#a3cdf5'),
]

export function printPantry(c, id, wordmark) {
  const [, , colour, , , , , , { kind, title, size, accent }] = pantry[id - firstPantry]
  const cream = '#fff6e3'
  const oval = (x, y, w, h, ink, rot = 0) => {
    c.fillStyle = ink
    c.beginPath()
    c.ellipse(x, y, w, h, rot, 0, Math.PI * 2)
    c.fill()
  }
  const wide = ['biscuit', 'tea'].includes(kind)
  const wrap = ['soda', 'soup', 'pulses'].includes(kind)
  const narrow = kind === 'chocolate'
  const width = wide ? 600 : narrow ? 237 : 384
  c.scale(384 / width, 1)
  c.fillStyle = colour
  c.fillRect(0, 0, width, 512)
  const x = width * (wide ? 0.31 : 0.5)
  c.fillStyle = '#ffffff0a'
  for (let i = 0; i < width; i += 9) c.fillRect(i, 0, 3, 512)
  const logo = Math.min(178, width * 0.53)
  wordmark(c, x - logo / 2, 51, logo, cream)
  c.textAlign = 'center'
  const lines = title.split('|')
  c.font = '900 ' + (wide ? 66 : narrow ? 41 : 55) + 'px Inter, sans-serif'
  c.fillStyle = cream
  lines.forEach((s, i) =>
    c.fillText(
      s,
      x,
      156 + (i - (lines.length - 1) / 2) * 55 + (wide ? 91 : 0),
      wide ? 303 : width * (wrap ? 0.69 : 0.85),
    ),
  )
  c.fillStyle = accent
  c.font = 'bold 23px Inter, sans-serif'
  c.fillText(size, x, 467)
  c.save()
  c.translate(wide ? 460 : x, wide ? 264 : 335)
  c.rotate(-0.28)
  if (wide) c.scale(1.12, 1.34)
  oval(0, 6, 111, 108, '#1b0c1638')
  oval(0, 0, 107, 107, cream)
  oval(0, 0, 93, 93, accent)
  if (kind === 'soda') {
    for (let i = 0; i < 9; i++) {
      c.rotate((Math.PI * 2) / 9)
      c.fillStyle = cream
      c.fillRect(-2, 0, 4, 99)
      oval(13, 48, 4, 11, '#fff8')
      oval(12, 68, 3, 5, '#fff6')
    }
    oval(0, 0, 12, 12, cream)
    oval(51, -87, 43, 13, '#559443', -0.64)
    oval(59, -94, 27, 2, '#c2df7a', -0.64)
  } else if (kind === 'tea') {
    oval(0, 0, 92, 92, '#8b5220')
    for (let i = 0; i < 3; i++) {
      c.rotate(2.1)
      oval(24, 12, 53, 24, accent, 0.3)
      oval(26, 12, 46, 2, '#406038', 0.3)
    }
  } else if (kind === 'chocolate') {
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        c.fillStyle = '#41201a'
        c.fillRect(i * 49 - 24, j * 49 - 24, 48, 48)
        c.fillStyle = title.includes('white') ? '#fff1d2' : '#7c4331'
        c.fillRect(i * 49 - 20, j * 49 - 20, 39, 39)
        c.fillStyle = '#fff5'
        c.fillRect(i * 49 - 20, j * 49 - 20, 39, 3)
      }
  } else if (kind === 'soup') {
    for (let i = 0; i < 30; i++) {
      c.rotate(0.45)
      oval(15 + 2 * i, 0, 4, 10, cream, -0.7)
    }
    oval(15, 12, 28, 9, '#407542', -0.45)
    oval(-8, 3, 20, 8, '#648423', 0.8)
  } else if (kind === 'biscuit') {
    for (let i = 0; i < 38; i++) {
      c.rotate(2.4)
      oval(13 * Math.sqrt(i), 0, 4, 4, '#8c5429')
    }
  } else {
    const bean = kind === 'coffee'
    const grain = kind === 'pasta'
    oval(0, 0, 92, 92, '#351e18')
    for (let i = 0; i < 48; i++) {
      c.rotate(2.4)
      const r = 11.6 * Math.sqrt(i)
      oval(r, 2, 14, 10, '#130f0e')
      oval(r, 0, grain ? 19 : 14, grain ? 7 : 11, accent)
      oval(r, -5, 9, 2, '#fff5')
      if (bean || grain || title.includes('Hoops')) oval(r, 0, bean ? 10 : 5, bean ? 2 : 4, '#6c311d')
    }
  }
  c.restore()
  if (!wrap) {
    c.fillStyle = '#0002'
    for (let y = 4; y < 21; y += 4) {
      c.fillRect(0, y, width, 2)
      c.fillRect(0, 512 - y, width, 2)
    }
  }
}
