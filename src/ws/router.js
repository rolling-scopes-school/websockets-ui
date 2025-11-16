import { sendError } from "../utils/responses.js";
import { handleReg } from "../handlers/player.js";
import { 
    handleCreateGame, 
    handleJoinGame, 
    handleSinglePlay, 
    handleCreateRoom,
    handleAddUserToRoom 
} from "../handlers/room.js";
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

    case "single_play":
      return handleSinglePlay(socket, payload, clientState);  

    case "create_room":
      return handleCreateRoom(socket, payload, clientState);
      
    case "add_user_to_room":
      return handleAddUserToRoom(socket, payload, clientState);  
      
    case "join_game":
      return handleJoinGame(socket, payload, clientState);
    
    case "add_ships": {
      let parsedPayload;
        try {
            
            parsedPayload =
            typeof payload.data === "string" && payload.data
                ? JSON.parse(payload.data)
                : {};
        } catch {
            return sendError(socket, "Invalid data for add_ships", "BAD_DATA", payload.id);
        }

        return handlePlaceShips(socket, parsedPayload, clientState);
    
}

    case "attack": {
      let parsedPayload;
        try {
            parsedPayload =
            typeof payload.data === "string" && payload.data
                ? JSON.parse(payload.data)
                : {};
        } catch {
            return sendError(socket, "Invalid data for attack", "BAD_DATA", payload.id);
        }

        return handleAttack(socket, parsedPayload, clientState);
    }

    default:
      return sendError(
        socket,
        `Unknown command type: ${type}`,
        "UNKNOWN_COMMAND"
      );
  }
}
