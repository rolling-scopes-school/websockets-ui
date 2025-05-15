import crypto from 'node:crypto'

export default class Game {
  #id = ''

  constructor() {
    this.#id = crypto.randomUUID()
    Object.defineProperty(this, 'id', {
      get() { return this.#id },
      enumerable: true,
      configurable: false
    })
  }
}
