
export const playersByLogin = new Map();
export const playersById = new Map();

let nextPlayerId = 1;

export function createPlayer(login, password) {
    const player = {
        id: nextPlayerId++,
        login,
        password,
        wins: 0,
    };
    playersByLogin.set(login, player);
    playersById.set(player.id, player);
    return player;
}

export function getPlayerByLogin(login) {
    return playersByLogin.get(login) || null;
}

export function getPlayerById(id) {
  return playersById.get(id) || null;
}

export function toPublicPlayer(player) {
    if (!player) return null;
    return {
        id: player.id,
        login: player.login,
        wins: player.wins,
    };
}

export const roomsById = new Map();
let nextRoomId = 1;

export function createRoomForPlayer(player) {
  const roomId = nextRoomId++;
  const room = {
    id: roomId,
    status: "waiting",
    players: [
      {
        playerId: player.id,
        login: player.login,
        seat: 1,
      },
    ],
    game: {
      boardSize: 10,
      shipsBySeat: {
        1: null,
        2: null,
      },
      shotsBySeat: {
        1: new Set(),
        2: new Set(),
      },
      currentTurnSeat: null,
      finished: false,
      winnerSeat: null,
    },
  };

  roomsById.set(roomId, room);
  return { room, seat: 1 };
}

export function getRoom(roomId) {
    return roomsById.get(roomId) || null;
}

export function joinRoom(roomId, player) {
    const room = roomsById.get(roomId);
    if (!room) {
        throw new Error("Room not found");
    }
    if (room.status !== "waiting") {
        throw new Error("Game already started");
    }

    const alreadyIn = room.players.find((p) => p.playerId === player.id);
    if (alreadyIn) {
        return { room, seat: alreadyIn.seat}
    }

    if (room.players.length >= 2) {
        throw new Error("Room is full");
    }

    const seat = room.players.length + 1;
    room.players.push({
        playerId: player.id,
        login: player.login,
        seat,
    });

    return { room, seat}
}

export function getPlayerSeatInRoom(room, playerId) {
  const entry = room.players.find((p) => p.playerId === playerId);
  return entry ? entry.seat : null;
}

export function toPublicRoom(room) {
    if (!room) return null;
    return {
        id: room.id,
        status: room.status,
        players: room.players.map((p) => ({
            id: p.playerId,
            login: p.login,
            seat: p.seat,
        })),
    };
}

export function getRoomsForProtocol() {
  const result = [];

  for (const room of roomsById.values()) {
    if (!room.players || room.players.length !== 1) continue;

    result.push({
      roomId: String(room.id),
      roomUsers: room.players.map((p) => ({
        name: p.login,
        index: String(p.playerId),
      })),
    });
  }

  return result;
}

export function getPublicRoomsSnapshot() {
    return Array.from(roomsById.values()).map((room) => toPublicRoom(room));
}

export function setShipsForSeat(roomId, seat, shipsPayload, rawShipsForProtocol) {
  const room = roomsById.get(roomId);
  if (!room) {
    throw new Error("Room not found");
  }

  const game = room.game;
  if (!game) {
    throw new Error("Game not initialized");
  }

  if (seat !== 1 && seat !== 2) {
    throw new Error("Invalid seat");
  }

  if (!Array.isArray(shipsPayload) || shipsPayload.length === 0) {
    throw new Error("ships must be non-empty array");
  }

  const normalizedShips = shipsPayload.map((shipLike, idx) => {
    const cellsArray =
      Array.isArray(shipLike?.cells) && shipLike.cells.length > 0
        ? shipLike.cells
        : shipLike;

    if (!Array.isArray(cellsArray) || cellsArray.length === 0) {
      throw new Error("Ship must have at least one cell");
    }

    const cells = cellsArray.map((c) => ({
      x: Number(c.x),
      y: Number(c.y),
    }));

    return {
      id: idx + 1,
      cells,
      hits: new Set(), 
    };
  });

  game.shipsBySeat[seat] = {
    ships: normalizedShips,
    rawShips: rawShipsForProtocol,
  };

  return room;
}

export function isGameReady(room) {
  return (
    !!room &&
    !!room.game &&
    !!room.game.shipsBySeat[1] &&
    !!room.game.shipsBySeat[2] &&
    !room.game.finished
  );
}

export function initGameIfReady(room) {
  if (!isGameReady(room)) {
    return room;
  }

  if (!room.game.currentTurnSeat) {
    room.game.currentTurnSeat = 1;
  }

  room.status = "in_progress";
  return room;
}

export function getShipsForSeatPublic(room, seat) {
  const game = room.game;
  if (!game) return [];
  const data = game.shipsBySeat[seat];
  if (!data) return [];
  return data.ships.map((ship) => ({
    cells: ship.cells.map((c) => ({ x: c.x, y: c.y })),
  }));
}

export function processAttack(roomId, attackerSeat, x, y) {
  const room = roomsById.get(roomId);
  if (!room) {
    throw new Error("Room not found");
  }

  const game = room.game;
  if (!game || game.finished) {
    throw new Error("Game not running");
  }

  const defenderSeat = attackerSeat === 1 ? 2 : 1;
  const shipsData = game.shipsBySeat[defenderSeat];

  if (!shipsData) {
    throw new Error("Defender ships not set");
  }

  const key = `${x},${y}`;
  const defenderShots = game.shotsBySeat[defenderSeat];

  if (defenderShots.has(key)) {
    return {
      room,
      result: "repeat",
      hit: false,
      kill: false,
      gameFinished: game.finished,
      winnerSeat: game.winnerSeat,
      attackerSeat,
      defenderSeat,
      x,
      y,
    };
  }

  defenderShots.add(key);

  let hitShip = null;
  for (const ship of shipsData.ships) {
    if (ship.cells.some((c) => c.x === x && c.y === y)) {
      hitShip = ship;
      break;
    }
  }

  if (!hitShip) {
    game.currentTurnSeat = defenderSeat;
    return {
      room,
      result: "miss",
      hit: false,
      kill: false,
      gameFinished: game.finished,
      winnerSeat: game.winnerSeat,
      attackerSeat,
      defenderSeat,
      x,
      y,
    };
  }

  if (!hitShip.hits) {
    hitShip.hits = new Set();
  }
  hitShip.hits.add(key);

  const allCellsHit = hitShip.cells.every((c) =>
    hitShip.hits.has(`${c.x},${c.y}`)
  );
  const kill = allCellsHit;

  const allShipsDown = shipsData.ships.every((ship) =>
    ship.cells.every((c) => ship.hits && ship.hits.has(`${c.x},${c.y}`))
  );

  if (allShipsDown) {
    game.finished = true;
    game.winnerSeat = attackerSeat;
    room.status = "finished";

    const winnerPlayerId = room.players.find(
      (p) => p.seat === attackerSeat
    )?.playerId;

    if (winnerPlayerId != null) {
      const winner = playersById.get(winnerPlayerId);
      if (winner) {
        winner.wins += 1;
      }
    }
  }

  return {
    room,
    result: kill ? "kill" : "hit",
    hit: true,
    kill,
    gameFinished: game.finished,
    winnerSeat: game.winnerSeat,
    attackerSeat,
    defenderSeat,
    x,
    y,
  };
}

// winners table
export function getWinnersTableForProtocol() {
  return Array.from(playersByLogin.values())
    .map((p) => ({
      name: p.login,
      wins: p.wins,
    }))
    .sort((a, b) => b.wins - a.wins);
}