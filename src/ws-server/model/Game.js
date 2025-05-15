import crypto from 'node:crypto'

export default class Game {
  #id = ''
  #isReady = false
  #isFinished = false
  boards = [
    { ships: [], hits: [...Array(10)].map(() => Array(10).fill(0)) },
    { ships: [], hits: [...Array(10)].map(() => Array(10).fill(0)) },
  ]
  history = []
  winner = -1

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

  isFinished() {
    return this.#isFinished
  }

  isNewTurn() {
    const lastTurn = this.history.at(-1)
    return !lastTurn[0].status || !lastTurn[1].status
  }

  addShips(indexPlayer, ships) {
    if (this.#isReady)
      throw new Error('Game already started')
    if (this.boards[indexPlayer].ships.length)
      throw new Error('Player already added ships')
    this.boards[indexPlayer].ships = ships
    this.#isReady = this.boards.every(b => b.ships.length)
    this.newTurn()
  }

  attack(indexPlayer, x, y) {
    if (isNaN(x) || isNaN(y))
      throw new Error('Invalid coordinates')
    if (!this.#isReady)
      throw new Error('Game not started')
    if (this.history.at(-1)[indexPlayer].status)
      throw new Error('Player already attacked')

    const indexEnemy = +!indexPlayer
    this.boards[indexEnemy].hits[y][x] = 1

    // оценить попадание
    const status = 'miss'

    // отметить в истории
    this.history.at(-1)[indexPlayer].status = status

    // если корабль убит
    if (status === 'killed') {

      // если убить последний корабль, то немедленно закончить игру
      if (false) {
        this.winner = winnerIndex
        this.#isFinished = true
      }
    } else {
      this.checkTurn()
    }
    return status
  }

  randomPoint(indexPlayer) {
    return [
      Math.floor(Math.random() * 10),
      Math.floor(Math.random() * 10)
    ]

    const enemyField = this.boards[+!indexPlayer].field
    const targets = []
    for (let y = 0; y < 10; y++)
      for (let x = 0; x < 10; x++)
        if (enemyField[y][x] === 0)
          targets.push([x, y])
    if (!targets.length)
      throw new Error('No targets available')

    return targets[Math.floor(Math.random() * targets.length)]
  }

  newTurn() {
    this.history.push([{ status: '' }, { status: '' }])
  }

  checkTurn() {
    const lastTurn = this.history.at(-1)
    if (lastTurn[0].status && lastTurn[1].status)
      this.newTurn()
  }

}
