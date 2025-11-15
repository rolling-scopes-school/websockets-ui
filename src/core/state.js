export const playersByLogin = new Map();

let nextPlayerId = 1;

export function createPlayer(login, password) {
    const player = {
        id: nextPlayerId++,
        login,
        password,
        wins: 0,
    };
    playersByLogin.set(login, player);
    return player;
}

export function getPlayerByLogin(login) {
    return playersByLogin.get(login) || null;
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
        status: "watching",
        players: [
            {
                playerId: player.id,
                login: player.login,
                seat: 1,
            },
        ],
    };

    roomsById.set(roomId, room);
    return { room, seat: 1};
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

export function getPublicRoomsSnapshot() {
    return Array.from(roomsById.values()).map((room) => toPublicRoom(room));
}