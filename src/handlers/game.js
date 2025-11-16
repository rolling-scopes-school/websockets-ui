
import {
  getRoom,
  getPlayerSeatInRoom,
  setShipsForSeat,
  initGameIfReady,
  processAttack,
  getWinnersTableForProtocol,
} from "../core/state.js";

import {
  sendToSocket,
  sendError,
  broadcastToAll,
  broadcastToRoom,
} from "../utils/responses.js";

function mapResultToStatus(result) {
  if (result.result === "miss" || !result.hit) return "miss";
  if (result.kill) return "killed";
  return "shot";
}

export function handlePlaceShips(socket, payload, clientState) {
  const client = clientState.get(socket);
  if (!client) {
    return sendError(socket, "You must be logged in", "AUTH_REQUIRED");
  }

  const { gameId, ships } = payload;

  const roomId = gameId
    ? Number(gameId)
    : client.currentRoomId != null
    ? Number(client.currentRoomId)
    : NaN;

  if (!roomId || Number.isNaN(roomId)) {
    return sendError(socket, "gameId must be a number or you must be in room");
  }

  const room = getRoom(roomId);
  if (!room) {
    return sendError(socket, "Room not found", "ROOM_NOT_FOUND");
  }

  const seat = getPlayerSeatInRoom(room, client.playerId);
  if (!seat) {
    return sendError(socket, "You are not in this room", "NOT_IN_ROOM");
  }

  if (!Array.isArray(ships) || ships.length === 0) {
    return sendError(socket, "ships must be a non-empty array");
  }

  const boardSize = room.game?.boardSize ?? 10;

  let shipsAsCells;
  try {
    shipsAsCells = ships.map((ship, idx) => {
      const startX = Number(ship.position?.x);
      const startY = Number(ship.position?.y);
      const length = Number(ship.length);
      const horizontal = !ship.direction; 

      if (
        Number.isNaN(startX) ||
        Number.isNaN(startY) ||
        Number.isNaN(length) ||
        length <= 0
      ) {
        throw new Error(`Invalid ship definition at index ${idx}`);
      }

      const cells = [];
      for (let i = 0; i < length; i++) {
        const x = horizontal ? startX + i : startX;
        const y = horizontal ? startY : startY + i;

        if (x < 0 || x >= boardSize || y < 0 || y >= boardSize) {
          throw new Error(`Ship out of board at index ${idx}`);
        }

        cells.push({ x, y });
      }

      return { cells };
    });
  } catch (err) {
    return sendError(socket, err.message, "SHIPS_ERROR");
  }

  try {
    setShipsForSeat(room.id, seat, shipsAsCells);
  } catch (err) {
    return sendError(socket, err.message, "SHIPS_ERROR");
  }

  sendToSocket(socket, {
    type: "place_ships",
    data: {
      status: "ok",
      gameId: room.id,
    },
  });

  const wasWaiting = room.status === "waiting";
  initGameIfReady(room);

  if (wasWaiting && room.status === "in_progress") {
    for (const [sock, info] of clientState.entries()) {
      if (info.currentRoomId !== room.id) continue;

      const playerSeat = getPlayerSeatInRoom(room, info.playerId);
      if (!playerSeat) continue;

      const seatData = room.game.shipsBySeat[playerSeat];

      const shipsForThisPlayer = seatData?.rawShips ?? [];

      sendToSocket(sock, {
        type: "start_game",
        data: {
          ships: shipsForThisPlayer,                         
          currentPlayerIndex: String(room.game.currentTurnSeat),
          },
      });
    }

    broadcastToRoom(clientState, room.id, {
      type: "turn",
      data: {
        currentPlayer: String(room.game.currentTurnSeat),
      },
    });
  }
}

export function handleAttack(socket, payload, clientState) {
  const client = clientState.get(socket);
  if (!client) {
    return sendError(socket, "You must be logged in", "AUTH_REQUIRED");
  }

  const { gameId, x, y } = payload;
  const roomId = Number(gameId);

  if (!roomId || Number.isNaN(roomId)) {
    return sendError(socket, "gameId must be a number");
  }

  const room = getRoom(roomId);
  if (!room) {
    return sendError(socket, "Room not found", "ROOM_NOT_FOUND");
  }

  if (room.status !== "in_progress") {
    return sendError(socket, "Game is not in progress", "GAME_NOT_IN_PROGRESS");
  }

  const seat = getPlayerSeatInRoom(room, client.playerId);
  if (!seat) {
    return sendError(socket, "You are not in this room", "NOT_IN_ROOM");
  }

  if (room.game.currentTurnSeat !== seat) {
    return sendError(socket, "Not your turn", "NOT_YOUR_TURN");
  }

  const shotX = Number(x);
  const shotY = Number(y);

  if (
    Number.isNaN(shotX) ||
    Number.isNaN(shotY) ||
    shotX < 0 ||
    shotX >= room.game.boardSize ||
    shotY < 0 ||
    shotY >= room.game.boardSize
  ) {
    return sendError(socket, "Invalid coordinates", "BAD_COORDS");
  }

  let result;
  try {
    result = processAttack(room.id, seat, shotX, shotY);
  } catch (err) {
    return sendError(socket, err.message, "ATTACK_ERROR");
  }
  
  const status = mapResultToStatus(result);

 broadcastToRoom(clientState, room.id, {
  type: "attack",
  data: {
    position: { x: result.x, y: result.y },
    currentPlayer: String(room.game.currentTurnSeat), 
    status, // "miss" | "shot" | "killed"
  },
});

  if (result.gameFinished) {
    const roomAfter = getRoom(room.id);
    const winnerEntry = roomAfter.players.find(
    (p) => p.seat === result.winnerSeat
  );

    broadcastToRoom(clientState, room.id, {
      type: "finish",
      data: {
        winPlayer: String(result.winnerSeat), 
        gameId: room.id,
        winnerUserId: winnerEntry ? winnerEntry.playerId : null,
  },
    });

    const winners = getWinnersTableForProtocol();
    broadcastToAll(clientState, {
      type: "update_winners",
      data: winners,
    });
  } else {
    
    broadcastToRoom(clientState, room.id, {
      type: "turn",
      data: {
      currentPlayer: String(room.game.currentTurnSeat),
    },
  });
}
}
