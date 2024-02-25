import { AddShipsDataRequest, RequestData } from "../types.js";

const createGame = (idGame: number, idPlayer: number) => {
  const response = {
    type: 'create_game',
    data: JSON.stringify({
      idGame,
      idPlayer
    }),
    id: 0
  }
  return JSON.stringify(response);
}

const startGame = (data: AddShipsDataRequest) => {
  const response = {
    type: 'start_game',
    data: JSON.stringify({ ...data, currentPlayerIndex: data.indexPlayer }),
    id: 0
  }
  return JSON.stringify(response);
}

const nextTurn = (id: number) => {
  const response = {
    type: 'turn',
    data: JSON.stringify({ currentPlayer: id }),
    id: 0
  }
  return JSON.stringify(response);
}

const attack = (x: number, y: number, indexPlayer: number, status: string) => {
  const response = {
    type: 'attack',
    data: JSON.stringify({
      position: {
        x,
        y
      },
      currentPlayer: indexPlayer,
      status
    }),
    id: 0
  }
  return JSON.stringify(response);
}

const finish = (indexPlayer: number) => {
  const response = {
    type: 'finish',
    data: JSON.stringify({
      winPlayer: indexPlayer
    }),
    id: 0
  }
  return JSON.stringify(response);
}

export { createGame, startGame, nextTurn, attack, finish };