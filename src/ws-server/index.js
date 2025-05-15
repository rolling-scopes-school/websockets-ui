import { WebSocketServer } from 'ws'
import app from './app.js'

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
  registeredConections.forEach(ws => {
    ws.send(message)
  })
}

const broadcastToRoom = (roomId, text, message) => {
  console.log(`>> room[${roomId}] ${text}`)
  const room = allRooms().find(room => room.id === roomId)
  if (!room) return

  room.players.forEach(player => {
    const ws = registeredConections.find(ws => ws.player.id === player.id)
    ws?.send(message)
  })
}

app.on('room-opened', roomId => {
  console.log(`room[${roomId}] is opened`)
  broadcast('room-opened', roomsMessage(app.availableRooms()))
})

app.on('room-ready', roomId => {
  console.log(`room[${roomId}] is ready`)
  broadcast('room-ready', roomsMessage(app.availableRooms()))
})

app.on('room-closed', roomId => {
  console.log(`room[${roomId}] is closed`)
  broadcast('room-closed', roomsMessage(app.availableRooms()))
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

          console.log(`> [${socket.player.name}] connected`)
          socket.send(okRegMessage(id, socket.player))
          socket.send(roomsMessage(app.availableRooms(socket.player), id))
          socket.send(ladderMessage(id, socket.player))
        }
        catch (e) {
          socket.send(errorRegMessage(e.message))
          console.error(`> [${socket.player?.name || ''}] ${id} | reg ERROR: ${e.message}`)
        }
        return

      case 'create_room':
        console.log(`< [${socket.player.name}] ${id} | create_room`)
        try {
          app.createRoom(socket.player)

          console.log(`> [${socket.player.name}] room is created`)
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

          console.log(`> [${socket.player.name}] joined to room ${roomId}`)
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

const errorRegMessage = (id, errorText) => JSON.stringify({
  type: 'reg',
  data: JSON.stringify({
    name: '',
    index: 0,
    error: true,
    errorText,
  }),
  id,
})

const okRegMessage = (id, player) => JSON.stringify({
  type: 'reg',
  data: JSON.stringify({
    name: player.name,
    index: player.id,
    error: false,
    errorText: '',
  }),
  id,
})

const roomsMessage = (rooms, id = 0) => JSON.stringify({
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

const ladderMessage = (id, player) => JSON.stringify({
  type: 'update_winners',
  data: JSON.stringify(ladder.map(({ player, result }) => ({
    name: player.name,
    wins: result.wins,
  }))),
  id,
})

const wss = new WebSocketServer({ port: PORT })
wss.on('connection', handler)
console.log(`Start WebSocket server on the ${PORT} port!`)
