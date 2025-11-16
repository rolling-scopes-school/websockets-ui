import { httpServer } from "./src/http_server/index.js";
import { WebSocketServer } from 'ws';
import dotenv from 'dotenv';
import { handleMessage } from "./src/ws/router.js";

dotenv.config();

const HTTP_PORT = Number(process.env.HTTP_PORT) || 8181;
const WS_PORT = Number(process.env.WS_PORT) || 3000;

console.log(`Start static http server on the ${HTTP_PORT} port!`);
httpServer.listen(HTTP_PORT);

const clientState = new Map();
const wss = new WebSocketServer({ port: WS_PORT });
console.log(`Websocket server is running at ws://localhost:${WS_PORT}`)

// WebSoket server for game

console.log(`WEbsoket server is running at ws://localhost:${WS_PORT}`);

wss.on('connection', (socket) => {
    console.log('New client connected');

    socket.on('message', (raw) => {
        const text = raw.toString();
        handleMessage(socket, text, clientState);
    });

    socket.on('close', () => {
        console.log('Client disconnected');
        clientState.delete(socket);
        
    });
});

wss.on('error', (err) => {
    console.error('WebSocket server error:', err);
});
