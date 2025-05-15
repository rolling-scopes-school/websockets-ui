import app from './battleship.js'

export const reg_error = (errorText, id = 0) => JSON.stringify({
  type: 'reg',
  data: JSON.stringify({
    name: '',
    index: 0,
    error: true,
    errorText,
  }),
  id,
})

export const reg_ok = (player, id = 0) => JSON.stringify({
  type: 'reg',
  data: JSON.stringify({
    name: player.name,
    index: player.id,
    error: false,
    errorText: '',
  }),
  id,
})

export const update_room = (rooms, id = 0) => JSON.stringify({
  type: 'update_room',
  data: JSON.stringify(rooms.map(room => ({
    roomId: room.id,
    roomUsers: room.players.map(player => ({
      name: player.name,
      index: player.id,
    })),
  }))),
  id,
})

export const update_winners = (id = 0) => JSON.stringify({
  type: 'update_winners',
  data: JSON.stringify(app.topLadder().map(({ player }) => ({
    name: player.name,
    wins: player.wins,
  }))),
  id,
})

export const create_game = (game, playerIndex, id = 0) => JSON.stringify({
  type: 'create_game',
  data: JSON.stringify({
    idGame: game.id,
    idPlayer: playerIndex,
  }),
  id,
})

export const start_game = (game, playerIndex, id = 0) => JSON.stringify({
  type: 'start_game',
  data: JSON.stringify({
    ships: game.boards[playerIndex].ships,
    currentPlayerIndex: playerIndex,
  }),
  id,
})

export const turn = (playerIndex, id = 0) => JSON.stringify({
  type: 'turn',
  data: JSON.stringify({
    currentPlayer: playerIndex,
  }),
  id,
})

export const attack = (playerIndex, x, y, status, id = 0) => JSON.stringify({
  type: 'attack',
  data: JSON.stringify({
    position: { x, y },
    currentPlayer: playerIndex,
    status, // miss | killed | shot
  }),
  id,
})
