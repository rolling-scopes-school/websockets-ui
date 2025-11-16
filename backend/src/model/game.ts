import { EventEmitter } from 'node:events';
import uuid from 'node:crypto';
import { AttackResponse, AttackStatus, FinishResponse, GamePlayer, Id, Ship } from '../types';

const SHIPS_COUNT = 10;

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
      player.hits = new Set();
      player.killedShips = 0;
    }
    if (this.#areAllShipsPlaced()) {
      this.currentPlayerIndex = this.players[0]!.id;
      this.emit('startGame', this);
    }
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

  attack(x: number, y: number, indexPlayer: Id) {
    if (this.currentPlayerIndex !== indexPlayer) {
      return;
    }
    const hits = this.getPlayersHits(indexPlayer)!;
    hits.add(`${x},${y}`);
    const enemyShips = this.getEnemyShips(indexPlayer)!;
    const status = this.#attackShips(enemyShips, x, y, hits);
    const data: AttackResponse = this.#buildAttackResponse(
      status,
      x,
      y,
      indexPlayer,
    );
    switch (status) {
      case 'miss': {
        this.currentPlayerIndex = this.nextPlayer(this.currentPlayerIndex);
        this.emit('miss', this, data);
        break;
      }
      case 'shot': {
        this.emit('shot', this, data);
        break;
      }
      case 'killed': {
        this.#incrementKilledShips();
        if (this.#getCountKilledShips() === SHIPS_COUNT) {
          const finishResponse: FinishResponse = {
            winPlayer: this.currentPlayerIndex,
          };
          this.emit('finish', this, finishResponse);
        } else {
          this.emit('killed', this, data);
        }
        break;
      }
      default:
        break;
    }
  }

  randomAttack(indexPlayer: Id) {
    const allHits = this.#generateAllCoordinates();
    const playersHits = this.getPlayersHits(indexPlayer);
    if (!playersHits) return;

    const allPossibleHits = new Set<string>(
      [...allHits].filter((coord) => !playersHits.has(coord)),
    );

    if (allPossibleHits.size === 0) return;

    const possibleCoords = Array.from(allPossibleHits);
    const randomIndex = Math.floor(Math.random() * possibleCoords.length);
    const coord = possibleCoords[randomIndex]!;
    const parts = coord.split(',');
    const x = Number(parts[0]);
    const y = Number(parts[1]);

    this.attack(x, y, indexPlayer);
  }

  nextPlayer(currentPlayerId: Id): Id {
    const nextPlayer = this.players.find((p) => p.id !== currentPlayerId)!;
    return nextPlayer.id;
  }

  #attackShips(
    ships: Ship[],
    x: number,
    y: number,
    hits: Set<string>,
  ): AttackStatus {
    const coord = `${x},${y}`;
    for (const ship of ships) {
      const shipCoords = this.#getShipCoordinates(ship);
      if (shipCoords.has(coord)) {
        const isKilled = [...shipCoords].every((c) => hits.has(c));
        if (isKilled) {
          const surroundingCoords = this.#getSurroundingCoords(ship);
          const missCoordsToSend = new Set(
            [...surroundingCoords].filter((c) => !hits.has(c)),
          );
          missCoordsToSend.forEach((c) => hits.add(c));

          this.emit('surrounding-miss', this, {
            currentPlayer: this.currentPlayerIndex,
            coordinates: Array.from(missCoordsToSend),
          });

          return 'killed';
        } else {
          return 'shot';
        }
      }
    }
    return 'miss';
  }

  #getSurroundingCoords(ship: Ship): Set<string> {
    const shipCoords = this.#getShipCoordinates(ship);
    const surrounding = new Set<string>();
    for (const coord of shipCoords) {
      const parts = coord.split(',');
      const x = Number(parts[0]);
      const y = Number(parts[1]);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const nx = x + dx;
          const ny = y + dy;
          const key = `${nx},${ny}`;
          if (shipCoords.has(key)) continue;
          if (nx < 0 || nx > 9 || ny < 0 || ny > 9) continue;
          surrounding.add(key);
        }
      }
    }
    return surrounding;
  }

  #getShipCoordinates(ship: Ship): Set<string> {
    const shipCoords = new Set<string>();
    const { x: startX, y: startY } = ship.position;

    for (let i = 0; i < ship.length; i++) {
      const x = ship.direction ? startX : startX + i;
      const y = ship.direction ? startY + i : startY;
      shipCoords.add(`${x},${y}`);
    }
    return shipCoords;
  }

  getEnemyShips(indexPlayer: Id) {
    return this.players.find((player) => player.id !== indexPlayer)?.ships;
  }

  getPlayersHits(indexPlayer: Id): Set<string> | undefined {
    return this.players.find((player) => player.id === indexPlayer)?.hits;
  }

  #generateAllCoordinates(): Set<string> {
    const coordinates = new Set<string>();
    for (let x = 0; x < 10; x++) {
      for (let y = 0; y < 10; y++) {
        coordinates.add(`${x},${y}`);
      }
    }
    return coordinates;
  }

  #buildAttackResponse(
    attackStatus: AttackStatus,
    x: number,
    y: number,
    id: Id,
  ): AttackResponse {
    return {
      position: {
        x,
        y,
      },
      currentPlayer: id,
      status: attackStatus,
    };
  }

  getIdPlayers() {
    return this.players.map((player) => player.id);
  }

  #incrementKilledShips() {
    const currentPlayer = this.players.find(
      (player) => player.id === this.currentPlayerIndex,
    );
    if (currentPlayer) {
      currentPlayer.killedShips = currentPlayer.killedShips! + 1;
    }
  }

  #getCountKilledShips(): number | undefined {
    const currentPlayer = this.players.find(
      (player) => player.id === this.currentPlayerIndex,
    );
    if (currentPlayer) {
      return currentPlayer.killedShips;
    }
  }
}
