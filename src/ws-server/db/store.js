import Player from '../model/Player.js'
import Room from '../model/Room.js'
import Game from '../model/Game.js'

// TODO: Подготовить данные так, чтобы их можно было сложить в БД

export const players = []
export const rooms = []
export const games = []
export const ladder = []

export const auth = (name, password) => {
  let player = players.find(player => player.name === name)
  if (player)
    if (player.checkPassword(password))
      return player
    else
      throw Error('Invalid password')

  player = new Player(name, password)
  players.push(player)
  return player
}

export const newRoom = (name) => {
  const room = new Room(name)
  rooms.push(room)
  return room
}

export const deleteRoom = (roomId) => {
  const roomIndex = rooms.findIndex(r => r.id === roomId)
  if (roomIndex !== -1) {
    rooms.splice(roomIndex, 1)
    return true
  }
  return false
}

export const newGame = (room) => {
  const game = new Game(room)
  games.push(game)
  return game
}
