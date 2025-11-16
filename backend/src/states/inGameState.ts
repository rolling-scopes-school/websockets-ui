import { Player } from '../model/player';
import console from 'node:console';
import {
  AttackRequest,
  FinishResponse,
  RandomAttackRequest,
  Request,
} from '../types';
import { findGame } from '../store/games';
import { multicast } from '../messages/broadcast';
import { Game } from '../model/game';
import { RegisteredState } from './registeredState';
import { updateWinner } from '../store/users';

export class InGameState {
  private player: Player;

  constructor(player: Player) {
    this.player = player;
  }

  enter() {
    console.log('Game was started');
  }

  onMessage(msg: string) {
    const request: Request = JSON.parse(msg);
    switch (request.type) {
      case 'attack': {
        const attackRequest: AttackRequest = JSON.parse(request.data);
        const game = findGame(attackRequest.gameId);
        if (!game) {
          return;
        }
        this.#subscribeOnAttacks(game);
        game.attack(
          attackRequest.x,
          attackRequest.y,
          attackRequest.indexPlayer,
        );
        break;
      }
      case 'randomAttack': {
        const attackRequest: RandomAttackRequest = JSON.parse(request.data);
        const game = findGame(attackRequest.gameId);
        if (!game) {
          return;
        }
        this.#subscribeOnAttacks(game);
        game.randomAttack(attackRequest.indexPlayer);
        break;
      }
      default:
        break;
    }
  }

  #subscribeOnAttacks(game: Game) {
    game.on('miss', (game: Game, data) => {
      multicast(game.getIdPlayers(), 'attack', data);
      multicast(game.getIdPlayers(), 'turn', {
        currentPlayer: game.nextPlayer(this.player.getId()),
      });
    });
    game.on('shot', (game, data) => {
      multicast(game.getIdPlayers(), 'attack', data);
      multicast(game.getIdPlayers(), 'turn', {
        currentPlayer: this.player.getId(),
      });
    });
    game.on('surrounding-miss', (game, data) => {
      data.coordinates.forEach((coord: string) => {
        const parts = coord.split(',');
        const x = Number(parts[0]);
        const y = Number(parts[1]);
        multicast(game.getIdPlayers(), 'attack', {
          position: { x, y },
          currentPlayer: data.currentPlayer,
          status: 'miss',
        });
      });
    });
    game.on('killed', (game, data) => {
      multicast(game.getIdPlayers(), 'attack', data);
      multicast(game.getIdPlayers(), 'turn', {
        currentPlayer: this.player.getId(),
      });
    });
    game.on('finish', (game, data: FinishResponse) => {
      multicast(game.getIdPlayers(), 'finish', data);
      updateWinner(data.winPlayer);
      this.player.setState(new RegisteredState(this.player));
    });
  }
}
