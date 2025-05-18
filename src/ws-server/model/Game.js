
let nextId = 1

export default class Game {
  #id = ''
  #isReady = false
  #isFinished = false
  boards = [
    { ships: [], field: [...Array(10)].map(() => Array(10).fill('.')) },
    { ships: [], field: [...Array(10)].map(() => Array(10).fill('.')) },
  ]
  history = []
  winner = -1

  constructor() {
    this.#id = nextId++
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


  addShips(indexPlayer, ships) {
    if (this.#isReady)
      throw new Error('Game already started')
    if (this.boards[indexPlayer].ships.length)
      throw new Error('Player already added ships')

    this.boards[indexPlayer].ships = ships
    this.drawField(indexPlayer, ships)
    this.#isReady = this.boards.every(b => b.ships.length)
    this.checkTurn()
  }

  drawField(indexPlayer, ships) {
    const field = this.boards[indexPlayer].field
    for (let shipId = 0; shipId < ships.length; ++shipId) {
      const { position: { x, y }, length, direction } = ships[shipId]
      const [dy, dx] = direction? [1, 0] : [0, 1]
      for (let i = 0; i < length; ++i)
        field[y + dy * i][x + dx * i] = shipId
    }
    console.log('field', indexPlayer, '\n' + field.map(row => row.join('')).join('\n'))
  }

  #isAlive(field, ship) {
    const { position: { x, y }, length, direction } = ship
    const [dy, dx] = direction? [1, 0] : [0, 1]
    for (let i = 0; i < length; ++i)
      if (field[y + dy * i][x + dx * i] !== 'X')
        return true
    return false
  }

  attack(indexPlayer, x, y) {
    console.log('turn', this.history.length)
    let sunkShip = null
    if (this.isFinished())
      return { status: '', sunkShip }

    if (isNaN(x) || isNaN(y))
      throw new Error('Invalid coordinates')
    if (!this.#isReady)
      throw new Error('Game not started')
    if (this.history.at(-1)[indexPlayer].status)
      return { status: '', sunkShip }

    // оценить попадание
    let status = ''
    const indexEnemy = +!indexPlayer
    const field = this.boards[indexEnemy].field
    const value = this.boards[indexEnemy].field[y][x]
    if ('.*'.includes(value)) {
      status = 'miss'
      field[y][x] = '*'
    }
    else if (this.boards[indexEnemy].field[y][x] === 'X') {
      status = 'shot'
    } else {
      const shipId = this.boards[indexEnemy].field[y][x]
      const ship = this.boards[indexEnemy].ships[shipId]
      field[y][x] = 'X'
      status = this.#isAlive(field, ship)? 'shot' : 'killed'

      // если корабль убит
      if (status === 'killed') {
        ship.isDead = true
        sunkShip = ship
        // если убит последний корабль, то немедленно закончить игру
        if (this.boards[indexEnemy].ships.every(s => s.isDead)) {
          this.winner = indexPlayer
          this.#isFinished = true
        }
      }
    }
    this.history.at(-1)[indexPlayer].status = status
    return { status, sunkShip }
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

  checkTurn() {
    const lastTurn = this.history.at(-1)
    if (!lastTurn || lastTurn[0].status && lastTurn[1].status) {
      this.history.push([{ status: '' }, { status: '' }])
      return true
    }
    return false
  }
}
