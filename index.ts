import { httpServer } from './src/http_server/index.js';
import ws, { WebSocketServer, WebSocket } from 'ws';
import { registrate } from './src/responses/playerResponse.js';
import { updateRooms } from './src/responses/roomResponse.js';
import { updateWinners } from './src/responses/winnerResponse.js';
import { db } from './src/db.js';
import { IRequest, IdWebSocket, RequestData, Room } from './src/types.js';
import { createGame, startGame } from './src/responses/gameResponses.js';
import { getRandomNumber, getRandomNumberInclusive } from './src/utils/getRandomNumber.js';
import changeTurn from './src/utils/changeTurn.js';
import constructGameMap from './src/utils/constructGameMap.js';
import { generateAttack, checkWinner } from './src/utils/generateAttack.js';

const HTTP_PORT = 8181;

const wss = new WebSocketServer({ port: 3000 });

wss.on('connection', (ws: IdWebSocket) => {
  ws.on('error', console.error);

  ws.on('message', (data) => {
    const request: IRequest = JSON.parse(data.toString());
    let requestData: RequestData;
    if (request.data !== '') {
      requestData = JSON.parse(request.data);
    }
    switch (request.type) {
      case ('reg'):
        const response = registrate(request, ws);
        ws.name = requestData.name;
        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            if (client === ws) {
              client.send(response);
            }
            if (db.rooms.length > 0) {
              client.send(updateRooms(db.rooms));
            }
            if (db.winners.length > 0)
              client.send(updateWinners(db.winners));
          }
        })
        break;
      case ('create_room'):
        if (db.rooms.find((room) => room.users.find(user => user.index === ws.id))) {
          return;
        }
        const randomNum = getRandomNumber();
        db.rooms.push({ id: randomNum, users: [{ name: db.users[ws.id].name, index: ws.id }] })
        db.gameRooms.push({ id: randomNum, clients: [ws], turn: ws })
        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(updateRooms(db.rooms));
          }
        })
        break;
      case ('add_user_to_room'):
        const currentRoom: Room[] = db.rooms.filter((room) => room.id === requestData.indexRoom);
        if (currentRoom[0].users[0].index === ws.id) {
          return;
        }
       db.gameRooms.map((gameRoom) => {
          if (gameRoom.id === requestData.indexRoom) {
            gameRoom.clients.push(ws);
          }
        })
        currentRoom[0].users.push({ name: db.users[ws.id].name, index: ws.id });
        wss.clients.forEach((client: IdWebSocket) => {
          if (client.readyState === WebSocket.OPEN) {
            currentRoom[0].users.forEach((user) => {
              if (client.id === user.index) {
                const res = createGame(requestData.indexRoom, client.id);
                client.send(res);
                db.rooms = db.rooms.filter((room) => !room.users.find((user) => user.index === client.id))
              }
            })
          }
        })
        db.rooms = db.rooms.filter((room) => room.id !== requestData.indexRoom);
        wss.clients.forEach((client: IdWebSocket) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(updateRooms(db.rooms));
          }
        })
        break;
      case ('add_ships'):
        db.ships.push(requestData);
        const currentGame = db.ships.filter((ship) => ship.gameId === requestData.gameId);
        if (currentGame.length === 2) {
          wss.clients.forEach((client: IdWebSocket) => {
            if (client.readyState === WebSocket.OPEN) {
              if (client.id === currentGame[0].indexPlayer) {
                client.send(startGame(currentGame[0]));
                db.gameMaps.push(constructGameMap(currentGame[0].ships, client.id, currentGame[0].gameId))
              }
              if (client.id === currentGame[1].indexPlayer) {
                client.send(startGame(currentGame[1]));
                db.gameMaps.push(constructGameMap(currentGame[1].ships, client.id, currentGame[1].gameId))
              }
            }
          })
          const currentGameRoom = db.gameRooms.filter((room) => room.id === requestData.gameId)[0];
          changeTurn(currentGameRoom, currentGameRoom.clients[0].id);
        }
        break;
      case ('attack'):
        generateAttack(db, ws, requestData);
        if (checkWinner(db, requestData)) {
          wss.clients.forEach((client: IdWebSocket) => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(updateWinners(db.winners))
            }
          })
        };
        break;
      case ('randomAttack'):
        const randomX = getRandomNumberInclusive(0, 9);
        const randomY = getRandomNumberInclusive(0, 9);
        generateAttack(db, ws, requestData, randomX, randomY);
        if (checkWinner(db, requestData)) {
          wss.clients.forEach((client: IdWebSocket) => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(updateWinners(db.winners))
            }
          })
        };
    }
  })
})

console.log(`Start static http server on the ${HTTP_PORT} port!`);
httpServer.listen(HTTP_PORT);
