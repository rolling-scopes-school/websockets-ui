import {
  createPlayer,
  getPlayerByLogin,
} from "../core/state.js";
import { sendToSocket } from "../utils/responses.js";

export function handleReg(socket, rawPayload, clientState) {
  
  let name;
  let password;

  if (typeof rawPayload.data === "string" && rawPayload.data) {
    try {
      const parsed = JSON.parse(rawPayload.data);
      name = parsed.name;
      password = parsed.password;
    } catch {
      return sendToSocket(socket, {
        type: "reg",
        data: {
          name: "",
          index: "",
          error: true,
          errorText: "Invalid data format",
        },
      });
    }
  }

  if (typeof name !== "string" || typeof password !== "string") {
     return sendToSocket(socket, {
      type: "reg",
      data: {
        name: name ?? "",
        index: "",
        error: true,
        errorText: "name and password must be strings",
      },
    });
  }

  const login = name.trim();
  const pass = password.trim();

  if (!login || !pass) {
    return sendToSocket(socket, {
      type: "reg",
      data: {
        name: login,
        index: "",
        error: true,
        errorText: "name and password must not be empty",
      },
    });
  }

  let player = getPlayerByLogin(login);

  if (!player) {
   
    player = createPlayer(login, pass);
  } else if (player.password !== pass) {
    return sendToSocket(socket, {
      type: "reg",
      data: {
        name: login,
        index: String(player.id),
        error: true,
        errorText: "Invalid password",
      },
    });
  }

  clientState.set(socket, {
    playerId: player.id,
    login: player.login,
    currentRoomId: null,
  });

 return sendToSocket(socket, {
    type: "reg",
    data: {
      name: player.login,
      index: String(player.id),
      error: false,
      errorText: "",
    },
  });
}
