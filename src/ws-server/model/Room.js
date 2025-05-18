
let nextId = 1

export default class Room {
  #id = ''
  players = []
  board = null
  ships = []

  constructor(name) {
    this.#id = nextId++
    Object.defineProperty(this, 'id', {
      get() { return this.#id },
      enumerable: true,
      configurable: false
    })
  }

  addPlayer(player) {
    if (this.isFull())
      throw new Error('Room is full')
    if (this.players.find(p => p.id === player.id))
      throw new Error('Player already in room')
    this.players.push(player)
  }

  isFull() {
    return 2 <= this.players.length
  }
}
