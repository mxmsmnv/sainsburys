import { buildStore } from './shop.js'
import { loadPrints } from './stock.js'
import { surfaces } from './materials.js'
import { woodland } from './trees.js'
import { loadWalker } from './avatar.js'
import { panoramas } from './windows.js'
import { shopFonts } from './branding.js'
import { loadSky } from './sky.js'
import { loadFlowers } from './streetLife.js'
import { loadCars } from './motors.js'

class Game {
  constructor() {
    const intro = document.getElementById('opening')
    document.querySelector('.initial').append(intro.querySelector('.wordmark svg').cloneNode(true))
    intro.oncancel = (e) => e.preventDefault()

    this.intro = intro
  }
  async start() {
    const [images, finish, trees, avatar, windows] = await this.intro.prepare([
      loadPrints,
      surfaces,
      woodland,
      loadWalker,
      panoramas,
      shopFonts,
      loadSky,
      loadCars,
      loadFlowers,
    ])
    this.loop = buildStore({ images, finish, trees, avatar, windows }, this.intro)
    this.intro.rendering()
    this.loop.start()
  }
}
const game = new Game()
game.start().catch((error) => {
  console.error(error)
  game.intro.failed()
})
