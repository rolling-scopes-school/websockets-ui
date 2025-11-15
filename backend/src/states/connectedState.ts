import { Player } from '../model/player';


export class ConnectedState {
  private player: Player;

  constructor(player: Player) {
    this.player = player;
  }

  enter() {
    console.log('User connected');
  }

  onMessage(msg: string) {


  }


}
