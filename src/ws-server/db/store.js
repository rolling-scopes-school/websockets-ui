import Player from '../model/Player.js'
import Room from '../model/Room.js'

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
      return Error('Invalid password')

  player = new Player(name, password)
  players.push(player)
  return player
}

export const newRoom = (name) => {
  const room = new Room(name)
  rooms.push(room)
  return room
}
