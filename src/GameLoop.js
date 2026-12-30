export class GameLoop {
  #request = null
  constructor(frame) {
    this.frame = frame
  }
  start() {
    if (this.#request === null) this.#request = requestAnimationFrame(this.#step)
  }
  stop() {
    if (this.#request !== null) cancelAnimationFrame(this.#request)
    this.#request = null
  }
  #step = (now) => {
    this.#request = null
    if (this.frame(now) !== false) this.start()
  }
}
