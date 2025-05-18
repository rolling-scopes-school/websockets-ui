import { WebSocketServer } from 'ws'
import app from './battleship.js'
import * as msg from './ws-messages.js'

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
  broadcast('room-opened', msg.update_room(app.availableRooms()))
})

app.on('room-closed', roomId => {
  console.log(`room[${roomId}] is closed`)
  broadcast('room-closed', msg.update_room(app.availableRooms()))
})

app.on('game-created', (room) => {
  broadcast('game-created', msg.update_room(app.availableRooms()))
  room.players.forEach((player, idx) => {
    sendTo(player, `room[${room.id}] game is created`, msg.create_game(room.game, idx))
  })
})

app.on('game-started', (room) => {
  room.players.forEach((player, idx) => {
    sendTo(player, `room[${room.id}] game is started`, msg.start_game(room.game, idx))
  })
})

app.on('turn', (room) => {
  room.players.forEach((player, idx) => {
    sendTo(player, `room[${room.id}] turn`, msg.turn(idx))
  })
})

app.on('attack', (room, idx, x, y, status) => {
  sendTo(room.players[idx], `room[${room.id}] attack (${x}, ${y}) => ${status}`, msg.attack(idx, x, y, status))
})

app.on('game-finished', (room) => {
})

app.on('ladder-updated', () => {
  broadcast('ladder-updated', msg.update_winners())
})

const action = (type, socket, fn) => {
  try {
    fn()
  }
  catch (e) {
    console.error(`> [${socket.player?.name || ''}] | ${type} ERROR: ${e.message}`)
    console.log(e)
    socket.send(msg.reg_error(e.message))
  }
}

const handler = (socket, req) => {
  console.log('connection', req.url)

  socket.on('message', raw => {
    let { type, data, id } = parseMessage(raw)

    switch (type) {
      case 'reg':
        action(type, socket, () => {
          const { name, password } = JSON.parse(data)
          console.log(`< [${socket.player?.name || ''}] ${id} | ${type}: ${name}:***`)
          socket.player = app.login(name, password)
          registeredConections.push(socket)

          sendTo(socket.player, 'reg ok', msg.reg_ok(socket.player, id))
          sendTo(socket.player, 'update_room', msg.update_room(app.availableRooms(socket.player), id))
          sendTo(socket.player, 'update_winners', msg.update_winners(id))
        })
        break

      case 'create_room':
        action(type, socket, () => {
          console.log(`< [${socket.player.name}] ${id} | ${type}`)
          app.createRoom(socket.player)
        })
        break

      case 'add_user_to_room':
        action(type, socket, () => {
          const { indexRoom: roomId } = JSON.parse(data)
          console.log(`< [${socket.player.name}] ${id} | ${type}: ${roomId}`)
          app.joinToRoom(socket.player, roomId)
        })
        break

      case 'add_ships':
        action(type, socket, () => {
          const { gameId, ships, indexPlayer } = JSON.parse(data)
          console.log(`< [${socket.player.name}] ${id} | ${type}: ${gameId} ${indexPlayer}`)
          app.addShips(gameId, indexPlayer, ships)
        })
        break

      case 'attack':
      case 'randomAttack':
        action(type, socket, () => {
          let { gameId, indexPlayer, x, y } = JSON.parse(data)
          if (type === 'randomAttack')
            [x, y] = app.randomPoint(gameId, indexPlayer)
          console.log(`< [${socket.player.name}] ${id} | ${type}: game[${gameId}] ${indexPlayer} (${x}, ${y})`)
          app.attack(gameId, indexPlayer, x, y)
        })
        break

      default:
        action(type, socket, () => {
          console.log(`< [${socket.player.name}] ${id} | ${type}: ${JSON.stringify(data)}`)
          throw new Error('Unknown command')
        })
        break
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



const wss = new WebSocketServer({ port: PORT })
wss.on('connection', handler)
console.log(`Start WebSocket server on the ${PORT} port!`)
