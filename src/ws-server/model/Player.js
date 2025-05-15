import crypto from 'node:crypto'

export default class Player {
  #id = ''
  name = ''
  #hash = ''
  wins = 0

  constructor(name, password = '') {
    if (!name)
      throw new Error('Name is required')

    this.#id = crypto.randomUUID()
    Object.defineProperty(this, 'id', {
      get() { return this.#id },
      enumerable: true,
      configurable: false
    })

    this.name = name
    this.setPassword(password)
  }

  setPassword(password) {
    this.#hash = this.#genHash(password)
  }

  checkPassword(password) {
    return this.#hash === this.#genHash(password)
  }

  #genHash(password) {
    return crypto.createHash('sha256').update(`${this.id}${password}`).digest('hex')
  }

  dump() {
    return {
      id: this.id,
      name: this.name,
      hash: this.#hash
    }
  }

  static restore({ id, name, hash }) {
    const player = new Player(name)
    player.#id = id
    player.#hash = hash
    return player
  }
}
