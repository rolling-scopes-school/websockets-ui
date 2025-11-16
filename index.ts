import { WebSocketServer, createWebSocketStream } from "ws";
import { WebSocket } from "ws";
import "dotenv/config";
import { httpServer } from "./src/http_server";
import { RequestBody } from "./src/models/entities";
import { RequestType } from "./src/models/request";
import * as dotenv from "dotenv";
import { createRoom } from "./src/utils/room";
import { registrationUser } from "./src/utils/registration";

dotenv.config();
import db from "./src/database/db";

class MyWebSocket extends WebSocket {
  id = Math.floor(Math.random() * 1000);
}

const HTTP_PORT = process.env.HTTP_PORT ? Number(process.env.HTTP_PORT) : 8181;
const WS_PORT = process.env.WS_PORT ? Number(process.env.WS_PORT) : 3000;

console.log(`Start static http server on the ${HTTP_PORT} port!`);
httpServer.listen(HTTP_PORT);

export const wsServer = new WebSocketServer(
  { host: "localhost", port: WS_PORT, WebSocket: MyWebSocket },
  () => {
    console.log(`Websocket is connected to ${WS_PORT} port`);
  }
);

wsServer.on("connection", async (ws) => {
  const messageStream = createWebSocketStream(ws, { decodeStrings: false });

  console.log(`New WS client ${ws.id}`);
  messageStream.on("data", async (chunk) => {
    const requestBody: RequestBody = JSON.parse(chunk);
    const { type } = requestBody;

    if (type === RequestType.REGISTRATION) {
      const responseBody = await registrationUser(requestBody, ws.id);
      messageStream.write(JSON.stringify(responseBody));
      // messageStream.write(
      //   JSON.stringify({
      //     type: "update_room",
      //     data: JSON.stringify(db.rooms),
      //     id: 0,
      //   })
      // );
      // messageStream.write(
      //   JSON.stringify({
      //     type: "update_room",
      //     data: JSON.stringify(db.winners),
      //     id: 0,
      //   })
      // );
    } else if (type === RequestType.CREATE_ROOM) {
      await createRoom(ws.id);
      // messageStream.write(JSON.stringify(responseBody));
      // messageStream.write(JSON.stringify(responseBody));
      // messageStream.write(
      //   JSON.stringify({
      //     type: "update_room",
      //     data: JSON.stringify(db.rooms),
      //     id: 0,
      //   })
      // );
      // messageStream.write(
      //   JSON.stringify({
      //     type: "update_room",
      //     data: JSON.stringify(db.winners),
      //     id: 0,
      //   })
      // );
    } else {
      console.log(`Invalid request!`);
    }
  });

  ws.on("close", () => {
    console.log(`Client with ID ${ws.id} disconnected from websocket`);
  });

  ws.on("error", (e) => console.error(e));
});
