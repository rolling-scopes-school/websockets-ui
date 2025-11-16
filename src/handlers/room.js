
import {
  getPlayerByLogin,
  createRoomForPlayer,
  joinRoom,
  toPublicRoom,
  getRoomsForProtocol,
} from "../core/state.js";

import {
  sendToSocket,
  sendError,
  broadcastToAll,
  broadcastToRoom,
} from "../utils/responses.js";

function sendUpdateRooms(clientState) {
  const rooms = getRoomsForProtocol();
  broadcastToAll(clientState, {
    type: "update_room",
    data: rooms,
  });
}

export function handleCreateGame(socket, payload, clientState) {
  const client = clientState.get(socket);
  if (!client) {
    return sendError(socket, "You must be logged in", "AUTH_REQUIRED");
  }

  const player = getPlayerByLogin(client.login);
  if (!player) {
    return sendError(socket, "Player not found", "PLAYER_NOT_FOUND");
  }

  const { room, seat } = createRoomForPlayer(player);

  clientState.set(socket, {
    ...client,
    currentRoomId: room.id,
  });

  sendToSocket(socket, {
    type: "create_game",
    data: {
      idGame: String(room.id),
      idPlayer: String(seat),
    },
  });

  sendUpdateRooms(clientState);
}

export function handleCreateRoom(socket, payload, clientState) {
  const client = clientState.get(socket);
  if (!client) {
    return sendError(socket, "You must be logged in", "AUTH_REQUIRED");
  }

  const player = getPlayerByLogin(client.login);
  if (!player) {
    return sendError(socket, "Player not found", "PLAYER_NOT_FOUND");
  }

  const { room, seat } = createRoomForPlayer(player);

  clientState.set(socket, {
    ...client,
    currentRoomId: room.id,
  });

  sendToSocket(socket, {
    type: "create_room",
    data: {
      status: "ok",
      gameId: room.id,
      playerGameId: seat,
      room: toPublicRoom(room),
    },
  });

  sendUpdateRooms(clientState);
}

export function handleSinglePlay(socket, payload, clientState) {
  const client = clientState.get(socket);
  if (!client) {
    return sendError(socket, "You must be logged in", "AUTH_REQUIRED");
  }

  const player = getPlayerByLogin(client.login);
  if (!player) {
    return sendError(socket, "Player not found", "PLAYER_NOT_FOUND");
  }

  const { room, seat } = createRoomForPlayer(player);

  clientState.set(socket, {
    ...client,
    currentRoomId: room.id,
  });

  sendToSocket(socket, {
    type: "single_play",
    data: {
      status: "ok",
      gameId: room.id,
      playerGameId: seat,
      room: toPublicRoom(room),
    },
  });

  sendUpdateRooms(clientState);
}

export function handleJoinGame(socket, payload, clientState) {
  const client = clientState.get(socket);
  if (!client) {
    return sendError(socket, "You must be logged in", "AUTH_REQUIRED");
  }

  const { gameId } = payload;
  const roomId = Number(gameId);

  if (!roomId || Number.isNaN(roomId)) {
    return sendError(socket, "gameId must be a number");
  }

  const player = getPlayerByLogin(client.login);
  if (!player) {
    return sendError(socket, "Player not found", "PLAYER_NOT_FOUND");
  }

  let result;
  try {
    result = joinRoom(roomId, player);
  } catch (err) {
    return sendError(socket, err.message, "ROOM_JOIN_FAILED");
  }

  const { room, seat } = result;

  clientState.set(socket, {
    ...client,
    currentRoomId: room.id,
  });

  sendToSocket(socket, {
    type: "create_game",
    data: {
      idGame: String(room.id),
      idPlayer: String(seat),
    },
  });

  sendUpdateRooms(clientState);
}

export function handleAddUserToRoom(socket, payload, clientState) {
  const client = clientState.get(socket);
  if (!client) {
    return sendError(socket, "You must be logged in", "AUTH_REQUIRED");
  }

  let indexRoom;
  if (typeof payload.data === "string" && payload.data) {
    try {
      const parsed = JSON.parse(payload.data);
      indexRoom = parsed.indexRoom;
    } catch {
      return sendError(socket, "Invalid data format", "BAD_DATA");
    }
  }

  if (indexRoom == null) {
    return sendError(socket, "indexRoom is required", "BAD_DATA");
  }

  const roomId = Number(indexRoom);
  if (Number.isNaN(roomId)) {
    return sendError(socket, "indexRoom must be a number", "BAD_DATA");
  }

  const player = getPlayerByLogin(client.login);
  if (!player) {
    return sendError(socket, "Player not found", "PLAYER_NOT_FOUND");
  }

  let joinResult;
  try {
    joinResult = joinRoom(roomId, player);
  } catch (err) {
    return sendError(socket, err.message, "ROOM_JOIN_FAILED");
  }

  const { room, seat } = joinResult;

  clientState.set(socket, {
    ...client,
    currentRoomId: room.id,
  });

  // рассылаем create_game всем игрокам в комнате
  for (const [sock, info] of clientState.entries()) {
    if (info.currentRoomId !== room.id) continue;

    const playerInRoom = room.players.find(
      (p) => p.playerId === info.playerId
    );
    if (!playerInRoom) continue;

    sendToSocket(sock, {
      type: "create_game",
      data: {
        idGame: String(room.id),
        idPlayer: String(playerInRoom.seat),
      },
    });
  }

  sendUpdateRooms(clientState);
}

// export function buildEnvelope(message) {
//   const { type, data } = message;

//   if (typeof type !== "string") {
//     throw new Error("message.type must be a string");
//   }

//   const payload = data === undefined ? null : data;

//   return {
//     type,
//     data: JSON.stringify(payload),
//     id: 0, 
//   };
// }

// export function sendToSocket(socket, message) {
//   const envelope = buildEnvelope(message);
//   const json = JSON.stringify(envelope);
//   console.log("< response:", json);
//   socket.send(json);
// }

// export function sendError(socket, message, code = "BAD_REQUEST", id) {
  
//   sendToSocket(socket, {
//     type: "error",
//     data: {
//       code,
//       message,
//     },
//   });
// }

// export function broadcastToAll(clientState, message) {
//   const envelope = buildEnvelope(message);
//   const json = JSON.stringify(envelope);
//   console.log("< broadcast all:", json);
//   for (const socket of clientState.keys()) {
//     socket.send(json);
//   }
// }

// export function broadcastToRoom(clientState, roomId, message) {
//   const envelope = buildEnvelope(message);
//   const json = JSON.stringify(envelope);
//   console.log(`< broadcast room ${roomId}:`, json);
//   for (const [socket, info] of clientState.entries()) {
//     if (info.currentRoomId === roomId) {
//       socket.send(json);
//     }
//   }
// }
