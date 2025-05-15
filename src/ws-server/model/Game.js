import crypto from 'node:crypto'

export default class Game {
  #id = ''
  #isReady = false
  boards = [
    { ships: [] },
    { ships: [] },
  ]

  constructor() {
    this.#id = crypto.randomUUID()
    Object.defineProperty(this, 'id', {
      get() { return this.#id },
      enumerable: true,
      configurable: false
    })
  }

  isReady() {
    return this.#isReady
  }

  addShips(indexPlayer, ships) {
    if (this.#isReady)
      throw new Error('Game already started')
    if (this.boards[indexPlayer].ships.length)
      throw new Error('Player already added ships')
    this.boards[indexPlayer].ships = ships
    this.#isReady = this.boards.every(b => b.ships.length)
  }
}
