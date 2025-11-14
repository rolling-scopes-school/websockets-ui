import { createPlayer, getPlayerByLogin, toPublicPlayer } from "../core/state.js";
import { sendToSocket, sendError } from "../utils/responses.js";

export function handleReg(socket, payload, clientState) {
    const { login, password } = payload;

    if (typeof login !== "string" || typeof password !== "string") {
        return sendError(socket, "login and password must be strings");
    }
    if (!login.trim() || !password.trim()) {
        return sendError(socket, "login and password must not be empty")
    }

    const existed = getPlayerByLogin(login);

    if (!existed) {
        const player = createPlayer(login, password);

        clientState.set(socket, {
            playerId: player.id,
            login: player.login,
            currentRoomId: null,
        });

        const response = {
            type: "reg",
            status: "ok",
            mode: "registered",
            player: toPublicPlayer(player),
        }
        return sendToSocket(socket, response);
    }

    if (existed.password !== password) {
        return sendError(socket, "Invalid password", "AUTH_FAILED")
    }

    clientState.set(socket, {
        playerId: existed.id,
        login: existed.login,
        currentRoomId: null,
    });

    const response = {
        type: "reg",
        status: "ok",
        mode: "login",
        player: toPublicPlayer(existed),
    };
    return sendToSocket(socket, response);
}