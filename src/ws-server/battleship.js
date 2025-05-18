import { EventEmitter } from 'events'
import {
  auth,
  rooms,
  players,
  newRoom,
  deleteRoom,
  newGame,
 } from './db/store.js'

// Это файл контроллера, который будет обрабатывать запросы от любых клиентов и обеспечивать корректность работы
// - он должен поддерживать работу с WebSocket
// - он должен поддерживать работу с REST
// - он должен сделать обработку запросов эффективной, возможно используя кэширование

class App extends EventEmitter {
  ladder = []

  login(name, password) {
    return auth(name, password)
  }

  availableRooms(player) {
    return rooms.filter(r => r.players.length === 1 && r.players[0].id !== player?.id)
  }

  topLadder(limit = Infinity) {
    return this.ladder.slice(0, limit)
  }

  allRooms() {
    return rooms.slice()
  }

  createRoom(player) {
    const room = newRoom()
    room.addPlayer(player)
    this.emit('room-opened', room.id)
    return true
  }

  closeRoom(roomId) {
    if (deleteRoom(roomId))
      this.emit('room-closed', roomId)
  }

  silentCloseRoom(roomId) {
    deleteRoom(roomId)
  }

  joinToRoom(player, roomId) {
    const room = rooms.find(r => r.id === roomId)
    if (!room)
      throw new Error('Room not found')
    if (room.isFull())
      throw new Error('Room is full')
    if (room.players.find(p => p.id === player.id))
      throw new Error('Player already in room')

    room.addPlayer(player)
    if (room.isFull()) {
      room.game = newGame()
      this.emit('game-created', room)
    }
    return true
  }

  addShips(gameId, indexPlayer, ships) {
    const room = rooms.find(r => r.game.id === gameId)
    if (!room)
      throw new Error('Room not found')
    if (room.game.isReady())
      throw new Error('Game already started')

    room.game.addShips(indexPlayer, ships)
    if (room.game.isReady()) {
      this.emit('game-started', room)
      this.emit('turn', room)
    }
  }

  attack(gameId, indexPlayer, x, y) {
    const room = rooms.find(r => r.game.id === gameId)
    if (!room)
      throw new Error('Room not found')

    const { status, sunkShip } = room.game.attack(indexPlayer, x, y)

    if (!status)
      return

    this.emit('attack', room, indexPlayer, x, y, status)
    if (status === 'killed') {
      const { position: { x, y }, length, direction } = sunkShip
      const [dy, dx] = direction? [1, 0] : [0, 1]
      const around = []
      around.push([x - dx, y - dy], [x + dx * length, y + dy * length])
      for (let i = -1; i < length + 1; ++i)
        around.push([x - dy + i * dx, y - dx + i * dy], [x + dy + i * dx, y + dx + i * dy])
      const available = around.filter(([x, y]) => 0 <= x && x < 10 && 0 <= y && y < 10)
      console.log({ x, y, available })
      for (const [x, y] of available)
        this.emit('attack', room, indexPlayer, x, y, 'miss')
    }

    if (room.game.isFinished())
      this.finishGame(room)
    else if (room.game.checkTurn())
      this.emit('turn', room)
  }

  randomPoint(gameId, indexPlayer) {
    const room = rooms.find(r => r.game.id === gameId)
    if (!room)
      throw new Error('Room not found')
    return room.game.randomPoint(indexPlayer)
  }

  finishGame(room) {
    const winner = room.players[room.game.winner]
    winner.wins += 1
    this.emit('game-finished', room)
    this.silentCloseRoom(room.id)
    this.updateLadder()
  }

  updateLadder() {
    this.ladder = players.filter(player => player.wins).sort((b, a) => a.wins - b.wins)
    this.emit('ladder-updated')
  }

}

export default new App()
