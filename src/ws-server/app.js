import { EventEmitter } from 'events'
import { auth, rooms, ladder, newRoom } from './db/store.js'

// Это файл контроллера, который будет обрабатывать запросы от любых клиентов и обеспечивать корректность работы
// - он должен поддерживать работу с WebSocket
// - он должен поддерживать работу с REST
// - он должен сделать обработку запросов эффективной, возможно используя кэширование

class App extends EventEmitter {

  login(name, password) {
    return auth(name, password)
  }

  availableRooms(player) {
    return rooms.filter(r => r.players.length === 1 && r.players[0].id !== player?.id)
  }

  topLadder(limit = Infinity) {
    return ladder.slice(0, limit)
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
    const roomIndex = rooms.findIndex(r => r.id === roomId)
    if (roomIndex !== -1) {
      rooms.slice(roomIndex, 1)
      this.emit('room-closed', roomId)
      return true
    }
    return false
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

    // TODO: replace to start game
    if (room.isFull())
      this.emit('room-ready', room.id)

    // create and start game
    // notify players
    return true
  }
}

export default new App()
