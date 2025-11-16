import { Player } from '../model/player';
import { findGame } from '../store/games';
import { Id, Ship } from '../types';
import { Game } from '../model/game';
import { InGameState } from './inGameState';

type StartGameResponse = {
  ships: Ship[];
  currentPlayerIndex: Id;
};

export class InRoomState {
  private player: Player;

  constructor(player: Player) {
    this.player = player;
  }

  enter() {
    console.log('Player is in Room.');
  }

  onMessage(msg: string) {
    const request = JSON.parse(msg);
    if (request.type === 'add_ships') {
      const data = JSON.parse(request.data);
      const game = findGame(data.gameId);
      if (!game) {
        return;
      }
      game.on('startGame', (game: Game) => {
        const ships: Ship[] = game.getShips(this.player.getId());
        this.player.sendMessage<StartGameResponse>('start_game', {
          ships,
          currentPlayerIndex: game.getCurrentPlayerIndex(),
        });
        this.player.setState(new InGameState(this.player));
      });
      game.addShipsToPlayer(this.player.getId(), data.ships);
    }
  }
}
