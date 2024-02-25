import { GameMap, GameMapShipsInfo, ShipsInfo } from "../types.js";

const constructGameMap = (ships: ShipsInfo[], indexPlayer: number, gameId: number) => {
  const shipsArr: GameMapShipsInfo[] = [];
  ships.forEach((ship) => {
    shipsArr.push({
      position: constructShip(ship, ship.direction),
      direction: ship.direction,
      length: ship.length,
      type: ship.type,
      status: '',
    })
  })
  const result: GameMap = {
    gameId,
    ships: shipsArr,
    indexPlayer
  }
  return result;
}

const constructShip = (ship: ShipsInfo, direction: boolean) => {
  const result: { x: number[], y: number[] } = { x: [], y: [] };
  for (let i = 0; i < ship.length; i++) {
    if (direction) {
      result.x.push(ship.position.x)
      result.y.push(ship.position.y + i);
    } else {
      result.x.push(ship.position.x + i)
      result.y.push(ship.position.y);
    }
  }
  return result;
}

export default constructGameMap;