import { getPlayerByLogin, createRoomForPlayer, joinRoom, toPublicRoom, getPublicRoomsSnapshot } from "../core/state.js";
import { sendToSocket, sendError, broadcastToAll } from "../utils/responses.js";

function sendUpdateRooms(clientState) {
    const rooms = getPublicRoomsSnapshot();
    broadcastToAll(clientState, {
        type: "update_room",
        rooms,
    })
}

export function handleCreateGame(socket, payload, clientState) {
    const client = clientState.get(socket);
    if (!client) {
        return sendError(socket, "You must be logged in", "AUTH_REQUIRED");
    }

    const player = getPlayerByLogin(client.login);
    if (!player) {
        return sendError(socket, "Player not found", "PLAYER_NOT_FOUND")
    }

    const { room, seat } = createRoomForPlayer(player);

    clientState.set(socket, {
        ...client,
        currentRoomId: room.id,
    });

    const response = {
        type: "create_game",
        status: "ok",
        mode: "created",
        gameId: room.id,
        playerGameId: seat,
        room: toPublicRoom(room),
    };

    sendToSocket(socket, response);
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
        return sendError(socket, "Player not found", "PLAYER_NOT_FOUND")
    }

    let result;
    try {
        result = joinRoom(roomId, player);
    } catch (err) {
        return sendError(socket, err.message, "ROOM_JOIN_FAILED")
    }

    const { room, seat } = result;

    clientState.set(socket, {
        ...client,
        currentRoomId: room.id
    });

    const response = {
        type: "create_game",
        status: "ok",
        mode: "joined",
        gameId: room.id,
        playerGameId: seat,
        room: toPublicRoom(room),
    };

    sendToSocket(socket, response);
    sendUpdateRooms(clientState)
}
