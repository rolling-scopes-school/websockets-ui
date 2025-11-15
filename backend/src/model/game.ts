import { EventEmitter } from 'node:events';
import uuid from 'node:crypto';
import { GamePlayer, Id, Ship } from '../types';

export class Game extends EventEmitter {
  readonly idGame: Id;
  players: GamePlayer[];
  currentPlayerIndex: Id = '';

  constructor(idPlayer1: Id, idPlayer2: Id) {
    super();
    this.idGame = uuid.randomUUID();
    this.players = [{ id: idPlayer1 }, { id: idPlayer2 }];
  }

  addShipsToPlayer(idPlayer: Id, ships: Ship[]): void {
    const player = this.players.find((p) => p.id === idPlayer);
    if (player) {
      player.ships = ships;
    }
    if (this.#areAllShipsPlaced()) {
      this.currentPlayerIndex = this.players[0]!.id;
      this.emit('startGame', this);
    }
  }

  getPlayersShips(idPlayer: Id): Ship[] | undefined {
    const player = this.players.find((p) => p.id === idPlayer);
    return player?.ships ? player?.ships : undefined;
  }

  getCurrentPlayerIndex() {
    return this.currentPlayerIndex;
  }

  #areAllShipsPlaced() {
    return this.players.every((player) => !!player.ships);
  }

  getShips(id: Id) {
    return this.players.find((player) => player.id === id)?.ships ?? [];
  }
}
