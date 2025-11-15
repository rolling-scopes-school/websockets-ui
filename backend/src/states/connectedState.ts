import { Player } from '../model/player';
import { Id, Request } from '../types';
import { getWinners, registerUser } from '../store/users';
import { RegisteredState } from './registeredState';
import { players } from '../store/store';
import { getAvailableRooms } from '../store/rooms';
import { broadcast } from '../messages/broadcast';

type RegData = {
  name: string;
  index: number | string;
  error: boolean;
  errorText: string;
};

export class ConnectedState {
  private player: Player;

  constructor(player: Player) {
    this.player = player;
  }

  enter() {
    console.log('User connected');
  }

  onMessage(msg: string) {
    const request: Request = JSON.parse(msg);

    if (request.type === 'reg') {
      const registeredData = JSON.parse(request.data);
      const index = registerUser(registeredData, this.player.getId());
      const response = this.#buildResponse(registeredData.name, index);
      this.player.sendMessage<RegData>('reg', response);
      if (index) {
        players.set(this.player.getId(), this.player);
        broadcast('update_winners', getWinners());
        this.player.sendMessage('update_room', getAvailableRooms());
        this.player.setState(new RegisteredState(this.player));
      }
    }
  }

  #buildResponse(name: string, index: Id | null) {
    return index
      ? {
          name,
          index,
          error: false,
          errorText: '',
        }
      : {
          name,
          index: '',
          error: false,
          errorText: 'Invalid password',
        };
  }
}
