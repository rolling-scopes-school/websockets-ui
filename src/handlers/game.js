
import {
  getPlayerByLogin,
  getRoom,
  getPlayerSeatInRoom,
  setShipsForSeat,
  initGameIfReady,
  getShipsForSeatPublic,
  processAttack,
  getWinnersTable,
} from "../core/state.js";

import {
  sendToSocket,
  sendError,
  broadcastToAll,
  broadcastToRoom,
} from "../utils/responses.js";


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

  try {
    setShipsForSeat(room.id, seat, ships);
  } catch (err) {
    return sendError(socket, err.message, "SHIPS_ERROR");
  }

  sendToSocket(socket, {
    type: "place_ships",
    status: "ok",
    gameId: room.id,
  });

  const wasWaiting = room.status === "waiting";
  initGameIfReady(room);

  if (wasWaiting && room.status === "in_progress") {
    
    for (const [sock, info] of clientState.entries()) {
      if (info.currentRoomId !== room.id) continue;

      const playerSeat = getPlayerSeatInRoom(room, info.playerId);
      if (!playerSeat) continue;

      const yourShips = getShipsForSeatPublic(room, playerSeat);

      sendToSocket(sock, {
        type: "start_game",
        gameId: room.id,
        boardSize: room.game.boardSize,
        yourSeat: playerSeat,
        yourShips,
        players: room.players.map((p) => ({
          id: p.playerId,
          login: p.login,
          seat: p.seat,
        })),
      });
    }

    broadcastToRoom(clientState, room.id, {
      type: "turn",
      gameId: room.id,
      currentPlayerSeat: room.game.currentTurnSeat,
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

  broadcastToRoom(clientState, room.id, {
    type: "attack",
    gameId: room.id,
    attackerSeat: result.attackerSeat,
    x: result.x,
    y: result.y,
    result: result.result, // miss | hit | kill | repeat
  });

  if (result.gameFinished) {
    const roomAfter = getRoom(room.id);
    const winnerEntry = roomAfter.players.find(
    (p) => p.seat === result.winnerSeat
  );

    broadcastToRoom(clientState, room.id, {
      type: "finish",
      gameId: room.id,
      winnerSeat: result.winnerSeat,
      winnerId: winnerEntry ? winnerEntry.playerId : null,
    });

    const winners = getWinnersTable();
    broadcastToAll(clientState, {
      type: "update_winners",
      winners,
    });
  } else {
    
    broadcastToRoom(clientState, room.id, {
      type: "turn",
      gameId: room.id,
      currentPlayerSeat: room.game.currentTurnSeat,
    });
  }
}
