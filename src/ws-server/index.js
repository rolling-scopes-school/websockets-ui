import { WebSocketServer } from 'ws'
import { auth, rooms, ladder, newRoom } from './db/index.js'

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
  console.log(`[broadcast] ${text}`)
  registeredConections.forEach(ws => {
    ws.send(message)
  })
}

const handler = (ws, req) => {
  console.log('connection', req.url)
  ws.on('message', raw => {
    let { type, data, id } = parseMessage(raw)

    switch (type) {
      case 'reg':
        const { name, password } = JSON.parse(data)

        console.log(`[${ws.player?.name || ''}] ${id} | reg: ${name}:***`)
        const response = auth(name, password)
        if (response instanceof Error) {
          ws.send(errorRegMessage(player.message))
          return
        }

        ws.player = response
        registeredConections.push(ws)
        console.log(`[${ws.player.name}] connected`)

        ws.send(okRegMessage(id, response))
        ws.send(roomsMessage(id, rooms))
        ws.send(ladderMessage(id, ladder))
        return

      case 'create_room':
        console.log(`[${ws.player.name}] ${id} | create_room`)
        const room = newRoom()
        room.addPlayer(ws.player)
        broadcast('new room', roomsMessage(id, rooms))
        return

      default:
        // ignore
        return
    }
  })

  ws.on('close', (code, reason) => {
    if (ws.player) {
      console.log(`[${ws.player.name}] disconnected`, { code, reason: reason.toString() })
      const index = registeredConections.indexOf(ws)
      if (index !== -1)
        registeredConections.splice(index, 1)
    }
    else
      console.log('disconnected', { code, reason: reason.toString() })
  })

  ws.on('error', err => {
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

const roomsMessage = (id, rooms) => JSON.stringify({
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

const ladderMessage = (id, ladder) => JSON.stringify({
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
