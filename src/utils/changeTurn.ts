import WebSocket from "ws";
import { GameRoom, IdWebSocket } from "../types.js";
import { nextTurn } from "../responses/gameResponses.js"

const changeTurn = (currentGameRoom: GameRoom, id: number) => {
  currentGameRoom.clients.forEach((client: IdWebSocket) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(nextTurn(id));
    }
    if (client.id === id) {
      currentGameRoom.turn = client;
    }
  })
}

export default changeTurn;