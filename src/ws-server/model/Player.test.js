import { describe, test } from 'node:test'
import { strict, ok, deepEqual } from 'node:assert'
import Player from './Player.js'

describe('class Player', () => {
  const name = 'Test 1'
  const password = '#$abc890'

  test('New Player', () => {
    const player = new Player(name, password)
    deepEqual(Object.keys(player), ['name', 'id'])
    strict(player.id.length === 36)
    strict(player.name === name)
    ok(player.checkPassword(password), 'Password check failed')
    ok(!player.checkPassword('no-pass'), 'Not valid password is accepted')
  })

  test('Change password', () => {
    const player = new Player(name, password)
    const dump1 = player.dump()
    player.setPassword('new-pass')
    const dump2 = player.dump()
    ok(player.checkPassword('new-pass'))
    ok(!player.checkPassword(password))
    strict(dump1.hash !== dump2.hash)
  })

  test('Dump-restore', () => {
    const player = new Player(name, password)
    const dump = player.dump()
    strict(dump.id === player.id)
    strict(dump.name === name)
    const restored = Player.restore(dump)
    strict(restored.id === player.id)
    strict(restored.name === name)
    ok(restored.checkPassword(password))
    const dump2 = restored.dump()
    strict(dump2.hash === dump2.hash)
  })
})
