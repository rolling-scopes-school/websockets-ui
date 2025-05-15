import { WebSocketServer } from 'ws'
import app from './battleship.js'

const PORT = 3000

const parseMessage = (raw) => {
  try {
    const { type, data, id } = JSON.parse(raw)
    return { type, data, id }
  } catch (e) {
    return {}
  }
}

const registeredConections = []

const broadcast = (text, message) => {
  console.log(`>>> ${text}`)
  for (const socket of registeredConections)
    socket.send(message)
}

const sendTo = (player, text, message) => {
  console.log(`> player[${player.name}] ${text}`)
  const socket = registeredConections.find(socket => socket.player.id === player.id)
  if (socket) {
    socket.send(message)
  }
  else
    console.error(`ERROR: player[${playerId}] not found`)
}

app.on('room-opened', roomId => {
  console.log(`room[${roomId}] is opened`)
  broadcast('room-opened', update_room(app.availableRooms()))
})

app.on('room-closed', roomId => {
  console.log(`room[${roomId}] is closed`)
  broadcast('room-closed', update_room(app.availableRooms()))
})

app.on('game-started', (room) => {
  broadcast('game-started', update_room(app.availableRooms()))
  room.players.forEach((player, idx) => {
    sendTo(player, `room[${room.id}] game start`, create_game(room.game, idx))
  })
})

const handler = (socket, req) => {
  console.log('connection', req.url)

  socket.on('message', raw => {
    let { type, data, id } = parseMessage(raw)

    switch (type) {
      case 'reg':
        const { name, password } = JSON.parse(data)
        console.log(`< [${socket.player?.name || ''}] ${id} | reg: ${name}:***`)
        try {
          socket.player = app.login(name, password)
          registeredConections.push(socket)

          sendTo(socket.player, 'reg ok', reg_ok(socket.player, id))
          sendTo(socket.player, 'update_room', update_room(app.availableRooms(socket.player), id))
          sendTo(socket.player, 'update_winners', update_winners(id))
        }
        catch (e) {
          socket.send(reg_error(e.message))
          console.error(`> [${socket.player?.name || ''}] ${id} | reg ERROR: ${e.message}`)
          console.error
        }
        return

      case 'create_room':
        console.log(`< [${socket.player.name}] ${id} | create_room`)
        try {
          app.createRoom(socket.player)
        }
        catch (e) {
          socket.send(JSON.stringify({ type: 'error', data: e.message }))
          console.error(`> [${socket.player.name}] ${id} | create_room ERROR: ${e.message}`)
        }
        return

      case 'add_user_to_room':
        const { indexRoom: roomId } = JSON.parse(data)
        console.log(`< [${socket.player.name}] ${id} | add_user_to_room: ${roomId}`)
        try {
          app.joinToRoom(socket.player, roomId)
        }
        catch (e) {
          socket.send(JSON.stringify({ type: 'error', data: e.message }))
          console.error(`> [${socket.player.name}] ${id} | add_user_to_room ERROR: ${e.message}`)
        }
        return

      default:
        // ignore
        return
    }
  })

  socket.on('close', (code, reason) => {
    if (socket.player) {
      console.log(`[${socket.player.name}] disconnected`, { code, reason: reason.toString() })
      const index = registeredConections.indexOf(socket)
      if (index !== -1)
        registeredConections.splice(index, 1)
      // TODO: очистить игрока из всех комнат и признать его поражение (или дождаться его входа)
    }
    else
      console.log('disconnected', { code, reason: reason.toString() })
  })

  socket.on('error', err => {
    console.error('Connection error:', err)
  })
}

const reg_error = (id, errorText) => JSON.stringify({
  type: 'reg',
  data: JSON.stringify({
    name: '',
    index: 0,
    error: true,
    errorText,
  }),
  id,
})

const reg_ok = (player, id = 0) => JSON.stringify({
  type: 'reg',
  data: JSON.stringify({
    name: player.name,
    index: player.id,
    error: false,
    errorText: '',
  }),
  id,
})

const update_room = (rooms, id = 0) => JSON.stringify({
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

const update_winners = (id = 0) => JSON.stringify({
  type: 'update_winners',
  data: JSON.stringify(app.topLadder().map(({ player, result }) => ({
    name: player.name,
    wins: result.wins,
  }))),
  id,
})

const create_game = (game, playerIndex, id = 0) => JSON.stringify({
  type: 'create_game',
  data: JSON.stringify({
    idGame: game.id,
    idPlayer: playerIndex,
  }),
  id,
})


const wss = new WebSocketServer({ port: PORT })
wss.on('connection', handler)
console.log(`Start WebSocket server on the ${PORT} port!`)
