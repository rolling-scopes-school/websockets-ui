import { Player } from '../model/player';
import { players } from '../store/store';

export class DisconnectedState {
  private player: Player;

  constructor(player: Player) {
    this.player = player;
  }

  enter() {
    console.log('Player disconnected.');
    players.delete(this.player.getId());
  }

  onMessage() {
    // userSockets.delete(this.player.getId());
    console.log('Ignoring message — player disconnected');
  }
}
