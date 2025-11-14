import { sendError } from "../utils/responses.js";
import { handleReg } from "../handlers/player.js";

/**
 * Разбор входящих сообщений и маршрутизация по type
 * @param {WebSocket} socket
 * @param {string} text - сырое сообщение от клиента
 * @param {Map} clientState - состояние клиентов (socket -> { playerId, login, currentRoomId })
 */
export function handleMessage(socket, text, clientState) {
  console.log("> command:", text);

  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    return sendError(socket, "Invalid JSON");
  }

  if (!data || typeof data !== "object") {
    return sendError(socket, "Payload must be an object");
  }

  const { type, ...payload } = data;

  if (typeof type !== "string") {
    return sendError(socket, "Field 'type' is required and must be a string");
  }

  switch (type) {
    case "reg":
      return handleReg(socket, payload, clientState);

    // позже добавим:
    // case "create_game":
    // case "join_game":
    // case "place_ships":
    // case "attack":
    // case "get_rooms":
    // и т.д.

    default:
      return sendError(
        socket,
        `Unknown command type: ${type}`,
        "UNKNOWN_COMMAND"
      );
  }
}
