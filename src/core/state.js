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