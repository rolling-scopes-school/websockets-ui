import { before, describe, test } from 'node:test'
import { strict, ok, deepEqual } from 'node:assert'
import Player from './Player.js'
import Room from './Room.js'

describe('class Room', () => {

  test('New Room', () => {
    const room = new Room()
    deepEqual(Object.keys(room), ['players', 'board', 'ships', 'id'])
    deepEqual(room.players, [])
    strict(room.board === null)
    deepEqual(room.ships, [])
  })

  test('Add Player', () => {
    const room = new Room()

    const p1 = new Player('Test 1', '#$abc890')
    room.addPlayer(p1)
    strict(room.players.length === 1)
    deepEqual(room.players[0], p1)
    ok(!room.isFull())

    const p2 = new Player('Test 2', '12345678')
    room.addPlayer(p2)
    strict(room.players.length === 2)
    deepEqual(room.players[1], p2)
    ok(room.isFull())

    const p3 = new Player('Test 3', '12345678')
    strict.throws(() => room.addPlayer(p3), { message: 'Room is full' })
  })
})
