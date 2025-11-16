import { sendError } from "../utils/responses.js";
import { handleReg } from "../handlers/player.js";
import { handleCreateGame, handleJoinGame } from "../handlers/room.js";
import { handlePlaceShips, handleAttack } from "../handlers/game.js";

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
    
    case "create_game": 
      return handleCreateGame(socket, payload, clientState);
      
    case "join_game":
      return handleJoinGame(socket, payload, clientState);
    
    case "place_ships":
      return handlePlaceShips(socket, payload, clientState);

    case "attack":
      return handleAttack(socket, payload, clientState);  
     
    
    default:
      return sendError(
        socket,
        `Unknown command type: ${type}`,
        "UNKNOWN_COMMAND"
      );
  }
}
