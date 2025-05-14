
export default class Room {
  #id = ''
  players = []
  board = null
  ships = []

  constructor(name) {
    this.#id = crypto.randomUUID()
    Object.defineProperty(this, 'id', {
      get() { return this.#id },
      enumerable: true,
      configurable: false
    })
  }

  addPlayer(player) {
    if (this.isFull())
      throw new Error('Room is full')
    this.players.push(player)
  }

  isFull() {
    return 2 <= this.players.length
  }
}
