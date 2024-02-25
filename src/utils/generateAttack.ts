import { WebSocket } from "ws";
import { DataBase, IdWebSocket, RequestData } from "../types.js";
import changeTurn from "./changeTurn.js";
import { attack, finish } from "../responses/gameResponses.js";

const generateAttack = (db: DataBase, ws: IdWebSocket, requestData: RequestData, x?: number, y?: number) => {
  const X = x + 1 ? x : requestData.x;
  const Y = y + 1 ? y : requestData.y;
  const currentGameMap = db.gameMaps.filter((gameMap) => gameMap.gameId === requestData.gameId);
  const currentGameRoom = db.gameRooms.filter((room) => room.id === requestData.gameId);
  if (currentGameRoom[0].turn !== ws) {
    return
  }
  const attackedPlayerGameMap = currentGameMap.filter((gameMap) => gameMap.indexPlayer !== requestData.indexPlayer)[0];
  const shot = attackedPlayerGameMap.ships.filter((ship) => {
    return ship.position.x.includes(X) && ship.position.y.includes(Y)
  });
  let status = shot.length > 0 ? 'shot' : 'miss';
  let posX: (string | number)[];
  let posY: (string | number)[];
  if (shot.length > 0) {
    attackedPlayerGameMap.ships.forEach((ship) => {
      if (ship.position.x.includes(X) && ship.position.y.includes(Y)) {
        const indexOfX = ship.position.x.indexOf(X);
        const indexOfY = ship.position.y.indexOf(Y);
        ship.position.x[indexOfX] = String(X);
        ship.position.y[indexOfY] = String(Y);
        const shipX = ship.position.x.filter((x) => typeof x === 'string');
        const shipY = ship.position.y.filter((y) => typeof y === 'string')
        if (shipX.length === ship.length) {
          status = 'killed';
          posX = shipX
        }
        if (shipY.length === ship.length) {
          status = 'killed';
          posY = shipY
        }
      }
    })
  }
  currentGameRoom[0].clients.forEach((client: IdWebSocket) => {
    if (client.readyState === WebSocket.OPEN) {
      if (status === 'miss' || status === 'shot') {
        client.send(attack(X, Y, requestData.indexPlayer, status))
      } else {
        posX.forEach((x, index) => {
          if (!posX.includes(String(+x - 1))) {
            client.send(attack(Number(x) - 1, Number(posY[index]), requestData.indexPlayer, 'miss'));
          }
          if (!posX.includes(String(+x + 1))) {
            client.send(attack(Number(x) + 1, Number(posY[index]), requestData.indexPlayer, 'miss'));
          }
          if (!posY.includes(String(+posY[index] - 1))) {
            client.send(attack(Number(x), Number(posY[index]) - 1, requestData.indexPlayer, 'miss'));
          }
          if (!posY.includes(String(+posY[index] + 1))) {
            client.send(attack(Number(x), Number(posY[index]) + 1, requestData.indexPlayer, 'miss'));
          }
          client.send(attack(Number(x) - 1, Number(posY[index]) - 1, requestData.indexPlayer, 'miss'));
          client.send(attack(Number(x) + 1, Number(posY[index]) - 1, requestData.indexPlayer, 'miss'));
          client.send(attack(Number(x) - 1, Number(posY[index]) + 1, requestData.indexPlayer, 'miss'));
          client.send(attack(Number(x) + 1, Number(posY[index]) + 1, requestData.indexPlayer, 'miss'));
          client.send(attack(Number(x), Number(posY[index]), requestData.indexPlayer, 'killed'));
        });
      }
    }
  })
  if (status === 'miss') {
    const enemy = currentGameRoom[0].clients.find((client) => client.id !== currentGameRoom[0].turn.id);
    changeTurn(currentGameRoom[0], enemy.id);
  }
  if (status === 'killed' || status === 'shot') {
    changeTurn(currentGameRoom[0], currentGameRoom[0].turn.id);
  }
}

const checkWinner = (db: DataBase, requestData: RequestData) => {
  const currentGameRoom = db.gameRooms.filter((room) => room.id === requestData.gameId)[0];
  const currentGameMap = db.gameMaps.filter((gameMap) => gameMap.gameId === requestData.gameId)
  const attackedPlayerGameMap = currentGameMap.filter((gameMap) => gameMap.indexPlayer !== requestData.indexPlayer)[0];
  const positionsX = attackedPlayerGameMap.ships.map((ship) => ship.position.x).flat(1)
  const positionsY = attackedPlayerGameMap.ships.map((ship) => ship.position.y).flat(1);
  const winCheckX = positionsX.filter((x) => typeof x === 'number');
  const winCheckY = positionsY.filter((y) => typeof y === 'number');
  if (winCheckX.length === 0 && winCheckY.length === 0) {
    currentGameRoom.clients.forEach((client: IdWebSocket) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(finish(requestData.indexPlayer))
      }
      if (db.winners.length > 0) {
        db.winners.forEach((winner) => {
          if (winner.name === client.name && client.id === requestData.indexPlayer) {
            winner.wins += 1;
          } else if (client.id === requestData.indexPlayer && db.winners.filter(winner => winner.name === client.name).length === 0) {
            db.winners.push({ name: client.name, wins: 1 })
          }
        })
      } else if (client.id === requestData.indexPlayer) {
        db.winners.push({ name: client.name, wins: 1 })
      }
    })
    return true;
  }
  return false;
}

export { generateAttack, checkWinner }