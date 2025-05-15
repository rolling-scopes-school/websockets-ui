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

    const status = room.game.attack(indexPlayer, x, y)
    this.emit('attack', room, indexPlayer, x, y, status)

    if (room.game.isFinished())
      this.finishGame(room)
    else if (room.game.isNewTurn())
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
    silentCloseRoom(room.id)
    this.updateLadder()
  }

  updateLadder() {
    this.ladder = players.filter(player => player.wins).sort((b, a) => a.wins - b.wins)
    this.emit('ladder-updated')
  }

}

export default new App()
