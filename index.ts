import { WebSocketServer, createWebSocketStream } from "ws";
import { WebSocket } from "ws";
import "dotenv/config";
import { httpServer } from "./src/http_server";
import { RequestBody } from "./src/models/entities";
import { RequestType } from "./src/models/request";

class MyWebSocket extends WebSocket {
  id = Math.floor(Math.random() * 1000);
}

const HTTP_PORT = Number(process.env.HTTP_PORT) ?? 8181;
const WS_PORT = Number(process.env.WS_PORT) ?? 3000;

console.log(`Start static http server on the ${HTTP_PORT} port!`);
httpServer.listen(HTTP_PORT);

const wsServer = new WebSocketServer(
  { host: "localhost", port: WS_PORT, WebSocket: MyWebSocket },
  () => {
    console.log(`Websocket is connected to ${WS_PORT} port`);
  }
);

wsServer.on("connection", async (ws) => {
  const messageStream = createWebSocketStream(ws, { decodeStrings: false });

  console.log(`New WS client ${ws.id}`);
  messageStream.on("data", async (chunk) => {
    const requestbody: RequestBody = JSON.parse(chunk);
    const { type } = requestbody;
    if (type === RequestType.REGISTRATION) {
    } else {
      console.log(`Invalid request!`);
    }
  });

  ws.on("close", () => {
    console.log(`Client with ID ${ws.id} disconnected from websocket`);
  });

  ws.on("error", (e) => console.error(e));
});
