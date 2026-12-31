// Layered window displays in the style of the main shop. These are scenic facades.
export function displayWindow(c, type) {
  const supermarket = type === 0
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const gradient = (y, h, col1, col2) => {
    const g = c.createLinearGradient(0, y, 0, y + h)
    g.addColorStop(0, col1)
    g.addColorStop(1, col2)
    return g
  }
  rect(0, 0, 512, 512, gradient(0, 512, '#38271d', '#b78a64'))
  rect(32, 73, 448, 333, gradient(73, 333, '#735038', '#dcb98c'))
  for (let j = 0; j < 3; j++) {
    const x = 95 + j * 157
    rect(x - 3, 0, 6, 51, '#302820')
    rect(x - 20, 44, 40, 9, '#372721')
    const g = c.createRadialGradient(x, 62, 2, x, 62, 104)
    g.addColorStop(0, '#ffffe3')
    g.addColorStop(0.19, '#ffd397a1')
    g.addColorStop(1, '#ffb24800')
    rect(x - 105, 0, 210, 167, g)
  }
  if (supermarket) {
    const palette = ['#8ea448', '#c44f29', '#e8b557', '#f3e3b5', '#5e8666', '#79332c', '#f18a30']
    for (let j = 0; j < 5; j++) {
      const y = 145 + j * 58
      for (let k = 0; k < 22; k++) {
        const x = 44 + 19.5 * k,
          h = 29 + ((k * 7 + j * 19) % 16)
        rect(x, y - h, 18, h, palette[(Math.floor(k / 4) + j) % 7])
        rect(x + 2, y - h * 0.73, 14, 12, '#fff7e4')
        rect(x + 2, y - h * 0.65, 12, 3, '#c45125')
      }
      rect(37, y, 438, 13, '#312923')
      for (let k = 0; k < 6; k++) rect(45 + k * 72, y + 2, 33, 9, '#fff6bc')
    }
    rect(6, 362, 500, 92, '#41342a')
    for (let i = 0; i < 66; i++) {
      const x = 16 + (i % 22) * 23,
        y = 369 + Math.floor(i / 22) * 23
      c.fillStyle = palette[Math.floor((i % 22) / 7)]
      c.beginPath()
      c.arc(x, y, 13, 0, Math.PI * 2)
      c.fill()
    }
    rect(0, 411, 512, 56, '#e66009')
    c.fillStyle = 'white'
    c.font = 'bold 31px Inter'
    c.textAlign = 'center'
    c.fillText('Fresh food every day', 256, 449)
  } else {
    for (let j = 0; j < 3; j++) {
      const x = 96 + j * 160,
        y = j === 1 ? 235 : 291
      rect(x - 67, y, 134, 168, '#e0c499')
      rect(x - 67, y, 134, 7, '#fff1ce')
      rect(x - 55, y - 70, 110, 68, ['#234538', '#512d27', '#bd8745'][(type + j) % 3])
      rect(x - 51, y - 65, 100, 4, '#c5a767')
      c.lineWidth = 7
      c.strokeStyle = '#33241e'
      c.beginPath()
      c.arc(x, y - 70, 26, Math.PI, 2 * Math.PI)
      c.stroke()
      rect(x - 8, y - 53, 16, 11, '#dfba64')
    }
    rect(0, 407, 512, 47, '#73543a')
  }
  rect(0, 0, 512, 512, gradient(0, 512, '#8dbcd879', '#18374a2f'))
  c.fillStyle = '#d6e9fb25'
  for (const x of [43, 165, 398]) {
    c.beginPath()
    c.moveTo(x, 0)
    c.lineTo(x + 42, 0)
    c.lineTo(x - 79, 512)
    c.lineTo(x - 121, 512)
    c.fill()
  }
  for (const x of [0, 502]) rect(x, 0, 10, 512, '#16272c')
  rect(0, 456, 512, 56, '#242a2d')
}
